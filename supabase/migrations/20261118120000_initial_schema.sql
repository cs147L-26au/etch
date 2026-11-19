-- Etch: first schema. Profiles, catalogs, seeds and flowers.
-- Names follow docs/data-model.md. Bouquets and deliveries come in a later migration.

-- Shared helpers ------------------------------------------------------------

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Profiles ------------------------------------------------------------------

-- One row per user, guests included. The row exists once the user has a name.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  -- Null: the app shows the onboarding tour. Set when the user finishes or skips it.
  tour_finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Catalogs (global, read-only for clients) ----------------------------------

create table public.flower_species (
  id text primary key,
  display_name text not null,
  created_at timestamptz not null default now()
);

create table public.prompt_categories (
  id text primary key,
  display_name text not null,
  default_species_id text not null references public.flower_species (id),
  created_at timestamptz not null default now()
);

create table public.prompts (
  id uuid primary key,
  category_id text not null references public.prompt_categories (id),
  body text not null,
  example_image_path text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Seeds -----------------------------------------------------------------------

create table public.seed_packets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  -- The user's local calendar date.
  issued_on date not null,
  opened_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, issued_on),
  -- Target for the composite foreign key on seeds.
  unique (id, user_id)
);

create table public.seeds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  packet_id uuid not null,
  prompt_id uuid not null references public.prompts (id),
  -- Per-user running number, shown as "Nº 014".
  number integer not null check (number > 0),
  position smallint not null check (position between 0 and 2),
  created_at timestamptz not null default now(),
  unique (user_id, number),
  unique (packet_id, position),
  unique (id, user_id),
  -- A seed belongs to a packet of the same user.
  foreign key (packet_id, user_id) references public.seed_packets (id, user_id) on delete cascade
);

-- Flowers -----------------------------------------------------------------------

create table public.flowers (
  -- Made on the device, so a flower keeps its ID (and photo paths) before upload.
  id uuid primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  seed_id uuid,
  -- Snapshot taken at planting.
  species_id text not null references public.flower_species (id),
  artwork_path text not null,
  artwork_width integer not null check (artwork_width > 0),
  artwork_height integer not null check (artwork_height > 0),
  inspo_path text not null,
  inspo_width integer not null check (inspo_width > 0),
  inspo_height integer not null check (inspo_height > 0),
  place_name text,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  planted_at timestamptz not null default now(),
  -- Null while growing. Set when its weekly present opens.
  bloomed_at timestamptz,
  -- Soft delete: hidden from the map and list, kept for sent bouquets.
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null)),
  -- A flower can only use a seed of the same user. Deleting the seed keeps the flower.
  foreign key (seed_id, user_id) references public.seeds (id, user_id) on delete set null (seed_id)
);

create index flowers_user_planted_at_idx
  on public.flowers (user_id, planted_at desc)
  where deleted_at is null;

create trigger flowers_set_updated_at
  before update on public.flowers
  for each row execute function public.set_updated_at();

-- Row-level security -----------------------------------------------------------
-- Guests (Supabase anonymous users) have the "authenticated" role too.

alter table public.profiles enable row level security;
alter table public.flower_species enable row level security;
alter table public.prompt_categories enable row level security;
alter table public.prompts enable row level security;
alter table public.seed_packets enable row level security;
alter table public.seeds enable row level security;
alter table public.flowers enable row level security;

revoke all on public.profiles, public.flower_species, public.prompt_categories, public.prompts,
  public.seed_packets, public.seeds, public.flowers from anon, authenticated;

grant select on public.flower_species, public.prompt_categories, public.prompts to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.seed_packets to authenticated;
grant select, insert on public.seeds to authenticated;
grant select, insert, update on public.flowers to authenticated;

create policy "Signed-in users read flower species" on public.flower_species
  for select to authenticated using (true);
create policy "Signed-in users read prompt categories" on public.prompt_categories
  for select to authenticated using (true);
create policy "Signed-in users read prompts" on public.prompts
  for select to authenticated using (true);

create policy "Users read their own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Users create their own profile" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "Users update their own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Users read their own seed packets" on public.seed_packets
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Users create their own seed packets" on public.seed_packets
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users update their own seed packets" on public.seed_packets
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "Users read their own seeds" on public.seeds
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Users create their own seeds" on public.seeds
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "Users read their own flowers" on public.flowers
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Users plant their own flowers" on public.flowers
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users update their own flowers" on public.flowers
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Functions -------------------------------------------------------------------

-- Returns the caller's packet for one day. If it does not exist, it creates it
-- with the given prompts and the next seed numbers, in one transaction.
-- The app picks the prompts (promptsForDay in src/domain/seedPackets.ts).
create function public.issue_seed_packet(issued_on date, prompt_ids uuid[])
returns public.seed_packets
language plpgsql
security invoker
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  packet public.seed_packets;
  first_number integer;
begin
  if caller is null then
    raise exception 'Sign in to get seeds.' using errcode = '28000';
  end if;

  if coalesce(cardinality(prompt_ids), 0) not between 1 and 3 then
    raise exception 'A seed packet has 1 to 3 seeds.' using errcode = '22023';
  end if;

  -- Two devices of one user can ask at the same time. Only one gives numbers.
  perform pg_advisory_xact_lock(hashtextextended(caller::text, 0));

  select p.* into packet
  from public.seed_packets p
  where p.user_id = caller and p.issued_on = issue_seed_packet.issued_on;

  if found then
    return packet;
  end if;

  insert into public.seed_packets (user_id, issued_on)
  values (caller, issue_seed_packet.issued_on)
  returning * into packet;

  select coalesce(max(s.number), 0) + 1 into first_number
  from public.seeds s
  where s.user_id = caller;

  insert into public.seeds (user_id, packet_id, prompt_id, number, position)
  select caller, packet.id, t.prompt_id, first_number + t.ord::integer - 1, t.ord::smallint - 1
  from unnest(prompt_ids) with ordinality as t (prompt_id, ord);

  return packet;
end;
$$;

revoke execute on function public.issue_seed_packet(date, uuid[]) from public, anon;
grant execute on function public.issue_seed_packet(date, uuid[]) to authenticated;

-- Deletes the caller's account. Cascades remove their profile, seeds and flowers.
-- The app removes the caller's photos from storage first.
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in to delete your account.' using errcode = '28000';
  end if;

  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Storage -----------------------------------------------------------------------
-- Private bucket. Paths: {user_id}/{flower_id}/{artwork|inspo}.{ext}

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('flower-photos', 'flower-photos', false, 10485760, array['image/jpeg', 'image/png', 'image/heic'])
on conflict (id) do nothing;

create policy "Users read their own flower photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'flower-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users upload their own flower photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'flower-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users replace their own flower photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'flower-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'flower-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users delete their own flower photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'flower-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Catalog rows ------------------------------------------------------------------
-- Same slugs and UUIDs as src/domain/catalog.ts. Change both together.

insert into public.flower_species (id, display_name) values
  ('pressed-larkspur', 'Pressed larkspur'),
  ('geranium', 'Geranium'),
  ('cherry-blossom', 'Cherry blossom'),
  ('orchid', 'Orchid'),
  ('lotus', 'Lotus'),
  ('watercolor-sprig', 'Watercolor sprig');

insert into public.prompt_categories (id, display_name, default_species_id) values
  ('texture', 'Texture', 'pressed-larkspur'),
  ('pattern', 'Pattern', 'geranium'),
  ('color', 'Color', 'cherry-blossom');

insert into public.prompts (id, category_id, body) values
  ('9f26fde4-5dca-412d-a7db-10848adf8bf9', 'texture', 'Find a texture outdoors that catches your eye.'),
  ('339f0bb7-1ab4-4c7f-8710-51e6040a0430', 'texture', 'Find the roughest surface you can touch.'),
  ('d6d9142a-8747-4685-ad77-a1c43b1de856', 'texture', 'Find something soft growing in a hard place.'),
  ('9d3f66ae-a554-47e4-907b-78583436f4e8', 'pattern', 'Find something that repeats.'),
  ('c68f9527-9f48-435c-a3bf-b44a374c489b', 'pattern', 'Find lines that lead somewhere.'),
  ('5a43b3e1-20ed-4213-a469-5ed8b0245a36', 'pattern', 'Find a shape that shows up three times.'),
  ('70e829fb-7d9f-4c39-bdbf-49f0ac995029', 'color', 'Find the brightest color on your walk.'),
  ('12a849b6-21df-4e00-bd2b-213e6518aefc', 'color', 'Find two colors that should not match, but do.'),
  ('251ad549-0203-4f54-9ab7-8d1df4fa7fe2', 'color', 'Find a color you would never wear.');
