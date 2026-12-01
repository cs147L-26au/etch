-- Fix: deleting an account with bouquets failed.
--
-- Deleting a profile cascades to its flowers and its bouquets. The bouquet_flowers
-- link to flowers was "no action", and Postgres checks it when the cascaded flower
-- delete ends, before the bouquet cascade has removed the bouquet_flowers rows.
-- So "Start over", logging out a guest, and the demo reset failed for anyone with
-- a bouquet.
--
-- The app never hard-deletes a flower (it sets deleted_at), so a flower row is only
-- removed with its whole account. Cascading is right then: the bouquet goes too.

alter table public.bouquet_flowers
  drop constraint bouquet_flowers_flower_id_user_id_fkey;

alter table public.bouquet_flowers
  add constraint bouquet_flowers_flower_id_user_id_fkey
  foreign key (flower_id, user_id) references public.flowers (id, user_id) on delete cascade;
