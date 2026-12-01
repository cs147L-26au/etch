// Database rows (snake_case) and their mapping to domain types (camelCase).
// This is the only file that knows the column names. Keep it in step with
// supabase/migrations.
import {
  toBouquetId,
  toDeliveryId,
  toFlowerId,
  toPromptId,
  toSeedId,
  toSeedPacketId,
  toUserId,
  type Bouquet,
  type BouquetKind,
  type Delivery,
  type DeliveryChannel,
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

export type DeliveryRow = {
  id: string;
  bouquet_id: string;
  user_id: string;
  recipient_user_id: string | null;
  recipient_label: string | null;
  sender_name: string | null;
  channel: string;
  share_token: string;
  scheduled_for: string | null;
  sent_at: string | null;
  opened_at: string | null;
  canceled_at: string | null;
  created_at: string;
};

export type BouquetFlowerRow = {
  flower_id: string;
  species_id: string;
  position: number;
};

/** A bouquet with its flowers and deliveries embedded (see bouquetSelect). */
export type BouquetRow = {
  id: string;
  user_id: string;
  kind: string;
  title: string;
  note: string | null;
  created_at: string;
  updated_at: string;
  bouquet_flowers: BouquetFlowerRow[];
  deliveries: DeliveryRow[];
};

/** The PostgREST select that fills a BouquetRow. */
export const bouquetSelect = "*, bouquet_flowers(flower_id, species_id, position), deliveries(*)";

export const toDelivery = (row: DeliveryRow): Delivery => ({
  id: toDeliveryId(row.id),
  bouquetId: toBouquetId(row.bouquet_id),
  senderId: toUserId(row.user_id),
  recipientUserId: row.recipient_user_id === null ? null : toUserId(row.recipient_user_id),
  recipientLabel: row.recipient_label,
  senderName: row.sender_name,
  // The database only accepts these values (check constraints).
  channel: row.channel as DeliveryChannel,
  shareToken: row.share_token,
  scheduledFor: row.scheduled_for,
  sentAt: row.sent_at,
  openedAt: row.opened_at,
  canceledAt: row.canceled_at,
  createdAt: row.created_at,
});

export const toBouquet = (row: BouquetRow): Bouquet => ({
  id: toBouquetId(row.id),
  ownerId: toUserId(row.user_id),
  kind: row.kind as BouquetKind,
  title: row.title,
  note: row.note,
  flowers: [...row.bouquet_flowers]
    .sort((a, b) => a.position - b.position)
    .map((flower) => ({
      flowerId: toFlowerId(flower.flower_id),
      speciesId: flower.species_id as SpeciesId,
      position: flower.position,
    })),
  deliveries: [...row.deliveries]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map(toDelivery),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});
