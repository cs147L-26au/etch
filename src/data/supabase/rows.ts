// Database rows (snake_case) and their mapping to domain types (camelCase).
// This is the only file that knows the column names. Keep it in step with
// supabase/migrations.
import {
  toFlowerId,
  toPromptId,
  toSeedId,
  toSeedPacketId,
  toUserId,
  type Flower,
  type Profile,
  type Seed,
  type SeedPacket,
  type SpeciesId,
} from "@/domain/types";

export type ProfileRow = {
  id: string;
  display_name: string;
  tour_finished_at: string | null;
  created_at: string;
  updated_at: string;
};

export type SeedPacketRow = {
  id: string;
  user_id: string;
  issued_on: string;
  opened_at: string | null;
  created_at: string;
};

export type SeedRow = {
  id: string;
  user_id: string;
  packet_id: string;
  prompt_id: string;
  number: number;
  position: number;
  created_at: string;
};

export type FlowerRow = {
  id: string;
  user_id: string;
  seed_id: string | null;
  species_id: string;
  artwork_path: string;
  artwork_width: number;
  artwork_height: number;
  inspo_path: string;
  inspo_width: number;
  inspo_height: number;
  place_name: string | null;
  latitude: number | null;
  longitude: number | null;
  planted_at: string;
  bloomed_at: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
};

export const toProfile = (row: ProfileRow): Profile => ({
  id: toUserId(row.id),
  displayName: row.display_name,
  tourFinishedAt: row.tour_finished_at,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const toSeedPacket = (row: SeedPacketRow): SeedPacket => ({
  id: toSeedPacketId(row.id),
  issuedOn: row.issued_on,
  openedAt: row.opened_at,
  createdAt: row.created_at,
});

export const toSeed = (row: SeedRow): Seed => ({
  id: toSeedId(row.id),
  packetId: toSeedPacketId(row.packet_id),
  promptId: toPromptId(row.prompt_id),
  number: row.number,
  position: row.position,
  createdAt: row.created_at,
});

export const toFlower = (row: FlowerRow): Flower => ({
  id: toFlowerId(row.id),
  seedId: row.seed_id === null ? null : toSeedId(row.seed_id),
  // The database only accepts catalog slugs (foreign key to flower_species).
  speciesId: row.species_id as SpeciesId,
  artwork: { path: row.artwork_path, width: row.artwork_width, height: row.artwork_height },
  inspo: { path: row.inspo_path, width: row.inspo_width, height: row.inspo_height },
  placeName: row.place_name,
  coordinates:
    row.latitude === null || row.longitude === null
      ? null
      : { latitude: row.latitude, longitude: row.longitude },
  plantedAt: row.planted_at,
  bloomedAt: row.bloomed_at,
  deletedAt: row.deleted_at,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});
