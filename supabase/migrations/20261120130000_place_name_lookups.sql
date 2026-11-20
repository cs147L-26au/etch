-- Cache for the place-name Edge Function (supabase/functions/place-name).
-- One row per ~11 m square (latitude and longitude rounded to 4 decimals):
-- the most specific OpenStreetMap name there, or null when OSM has none.
-- Keeps the app inside the public Overpass API's fair-use limits.
--
-- No user data: no user_id, and RLS is on with no policies, so only the
-- Edge Function (secret key) can read or write it. Clients never see it.

create table public.place_name_lookups (
  cell text primary key check (cell ~ '^-?\d{1,2}\.\d{4},-?\d{1,3}\.\d{4}$'),
  place_name text null check (place_name is null or char_length(place_name) between 1 and 200),
  looked_up_at timestamptz not null default now()
);

alter table public.place_name_lookups enable row level security;

revoke all on public.place_name_lookups from anon, authenticated;
