-- Bouquets and deliveries (task 3). Names follow docs/data-model.md.
-- A bouquet is up to 7 of its owner's flowers + a title + an optional note.
-- A delivery is one send of a bouquet to one recipient, now or scheduled.
-- States are derived from timestamps, never stored (see src/domain/bouquets.ts):
--   delivery: canceled_at set → canceled; sent_at set or scheduled_for passed → sent; else scheduled.
--   bouquet: its latest delivery that is not canceled decides; none → draft.

-- A flower in a bouquet must belong to the bouquet's owner (composite key below).
alter table public.flowers add constraint flowers_id_user_id_key unique (id, user_id);

-- Bouquets ----------------------------------------------------------------------

create table public.bouquets (
  -- Made on the device, like flowers.
  id uuid primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  -- personal: the user made it. weekly: Etch made it (the weekly present; later).
  kind text not null default 'personal' check (kind in ('personal', 'weekly')),
  title text not null check (char_length(btrim(title)) between 1 and 60),
  note text check (note is null or char_length(note) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Soft delete: sent copies keep working for their recipients.
  deleted_at timestamptz,
  unique (id, user_id)
);

create index bouquets_user_created_at_idx
  on public.bouquets (user_id, created_at desc)
  where deleted_at is null;

create trigger bouquets_set_updated_at
  before update on public.bouquets
  for each row execute function public.set_updated_at();

-- The flowers in a bouquet, in order. user_id repeats the owner on purpose:
-- simple RLS, and the composite keys keep a bouquet to its owner's flowers.
create table public.bouquet_flowers (
  bouquet_id uuid not null,
  flower_id uuid not null,
  user_id uuid not null default auth.uid(),
  position smallint not null check (position between 0 and 6),
  -- Copied from the flower on insert, so a recipient can draw the bouquet without
  -- reading the flower row (which holds the sender's photos and place).
  species_id text not null references public.flower_species (id),
  primary key (bouquet_id, flower_id),
  unique (bouquet_id, position),
  foreign key (bouquet_id, user_id) references public.bouquets (id, user_id) on delete cascade,
  -- A flower in a bouquet is soft-deleted (deleted_at), never removed. "no action" (not
  -- restrict) is checked at the end of the statement, so deleting a whole account, which
  -- cascades to flowers and bouquets together, still works.
  foreign key (flower_id, user_id) references public.flowers (id, user_id) on delete no action
);

create index bouquet_flowers_flower_id_idx on public.bouquet_flowers (flower_id);

-- At most 7 flowers per bouquet. The lock keeps two inserts from both passing the count.
create function public.check_bouquet_flower_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.bouquet_id::text, 0));

  if (select count(*) from public.bouquet_flowers bf where bf.bouquet_id = new.bouquet_id) >= 7 then
    raise exception 'A bouquet holds at most 7 flowers.' using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger bouquet_flowers_limit
  before insert on public.bouquet_flowers
  for each row execute function public.check_bouquet_flower_limit();

-- Fills species_id from the flower (the composite key already checks the owner).
create function public.set_bouquet_flower_species()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  select f.species_id into new.species_id
  from public.flowers f
  where f.id = new.flower_id and f.user_id = new.user_id;

  return new;
end;
$$;

create trigger bouquet_flowers_species
  before insert on public.bouquet_flowers
  for each row execute function public.set_bouquet_flower_species();

-- Deliveries --------------------------------------------------------------------

create table public.deliveries (
  id uuid primary key default gen_random_uuid(),
  bouquet_id uuid not null,
  -- The sender (the bouquet's owner).
  user_id uuid not null default auth.uid(),
  -- Set when the recipient has an account and opens it (or the sender sends to themself).
  recipient_user_id uuid references public.profiles (id) on delete set null,
  -- Who it is for, as the sender wrote it ("Maya Chen", "Me").
  recipient_label text check (recipient_label is null or char_length(btrim(recipient_label)) between 1 and 60),
  -- The sender's display name when sent, so recipients never read the sender's profile.
  sender_name text check (sender_name is null or char_length(btrim(sender_name)) between 1 and 40),
  channel text not null check (channel in ('self', 'sms', 'whatsapp', 'email', 'link')),
  -- For the link a recipient without the app opens (etch.app/b/<token>, later).
  share_token text not null unique default replace(gen_random_uuid()::text, '-', ''),
  scheduled_for timestamptz,
  sent_at timestamptz,
  opened_at timestamptz,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  check (scheduled_for is not null or sent_at is not null or canceled_at is not null),
  foreign key (bouquet_id, user_id) references public.bouquets (id, user_id) on delete cascade
);

create index deliveries_bouquet_id_idx on public.deliveries (bouquet_id, created_at desc);
create index deliveries_recipient_idx on public.deliveries (recipient_user_id) where recipient_user_id is not null;

-- Recipients -------------------------------------------------------------------
-- A recipient may read a bouquet and its bouquet_flowers rows (species, order) once it
-- is delivered to them (sent, or its scheduled time passed) and not canceled. Never the
-- sender's flower rows or photos. The helper is security definer so the policies below
-- do not query deliveries through RLS (which would recurse). It returns only true or false.

create function public.is_bouquet_delivered_to_me(target_bouquet_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.deliveries d
    where d.bouquet_id = target_bouquet_id
      and d.recipient_user_id = (select auth.uid())
      and d.canceled_at is null
      and (d.sent_at is not null or d.scheduled_for <= now())
  );
$$;


revoke execute on function public.is_bouquet_delivered_to_me(uuid) from public, anon;
grant execute on function public.is_bouquet_delivered_to_me(uuid) to authenticated;

-- Row-level security ------------------------------------------------------------

alter table public.bouquets enable row level security;
alter table public.bouquet_flowers enable row level security;
alter table public.deliveries enable row level security;

revoke all on public.bouquets, public.bouquet_flowers, public.deliveries from anon, authenticated;
grant select, insert, update on public.bouquets to authenticated;
grant select, insert, delete on public.bouquet_flowers to authenticated;
grant select, insert, update on public.deliveries to authenticated;

create policy "Users read their own bouquets" on public.bouquets
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Recipients read bouquets delivered to them" on public.bouquets
  for select to authenticated using (public.is_bouquet_delivered_to_me(id));
create policy "Users make their own bouquets" on public.bouquets
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users update their own bouquets" on public.bouquets
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "Users read their own bouquet flowers" on public.bouquet_flowers
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Recipients read flowers of bouquets delivered to them" on public.bouquet_flowers
  for select to authenticated using (public.is_bouquet_delivered_to_me(bouquet_id));
create policy "Users add flowers to their own bouquets" on public.bouquet_flowers
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users remove flowers from their own bouquets" on public.bouquet_flowers
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "Senders read their deliveries" on public.deliveries
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Recipients read deliveries to them" on public.deliveries
  for select to authenticated using (recipient_user_id = (select auth.uid()));
create policy "Senders make deliveries" on public.deliveries
  for insert to authenticated with check (user_id = (select auth.uid()));
-- Cancel, reschedule. Recipients do not update (opening comes with the share link).
create policy "Senders update their deliveries" on public.deliveries
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
