// Domain types. Each type mirrors one table of the target Supabase schema
// (see docs/data-model.md). Fields are camelCase here; snake_case only exists
// in the Supabase mappers. `userId` is left out of user data: row-level
// security already limits every query to the signed-in user.

declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

// IDs of user data are UUIDs made on the device, so offline records keep them.
export type FlowerId = Brand<string, "FlowerId">;
export type SeedId = Brand<string, "SeedId">;
export type SeedPacketId = Brand<string, "SeedPacketId">;
export type PromptId = Brand<string, "PromptId">;
/** The Supabase Auth user ID. Also the profile ID. */
export type UserId = Brand<string, "UserId">;
export type BouquetId = Brand<string, "BouquetId">;
export type DeliveryId = Brand<string, "DeliveryId">;

export const toFlowerId = (value: string) => value as FlowerId;
export const toSeedId = (value: string) => value as SeedId;
export const toSeedPacketId = (value: string) => value as SeedPacketId;
export const toPromptId = (value: string) => value as PromptId;
export const toUserId = (value: string) => value as UserId;
export const toBouquetId = (value: string) => value as BouquetId;
export const toDeliveryId = (value: string) => value as DeliveryId;

// Catalog IDs are readable slugs. The app also uses them as art asset keys.
export type SpeciesId =
  | "pressed-larkspur"
  | "geranium"
  | "cherry-blossom"
  | "orchid"
  | "lotus"
  | "watercolor-sprig";

export type PromptCategoryId = "texture" | "pattern" | "color";

/** ISO 8601 timestamp in UTC, for example "2026-11-14T23:26:00.000Z". */
export type IsoDateTime = string;
/** The user's local calendar date, "YYYY-MM-DD". */
export type LocalDate = string;

export type FlowerSpecies = {
  id: SpeciesId;
  displayName: string;
};

export type PromptCategory = {
  id: PromptCategoryId;
  displayName: string;
  defaultSpeciesId: SpeciesId;
};

/** A reusable idea in the global catalog. */
export type Prompt = {
  id: PromptId;
  categoryId: PromptCategoryId;
  body: string;
  isActive: boolean;
};

/** A user's daily set of seeds. It opens (tears) once. */
export type SeedPacket = {
  id: SeedPacketId;
  issuedOn: LocalDate;
  openedAt: IsoDateTime | null;
  createdAt: IsoDateTime;
};

/** One prompt issued to one user, with a per-user running number (Nº). */
export type Seed = {
  id: SeedId;
  packetId: SeedPacketId;
  promptId: PromptId;
  number: number;
  position: number;
  createdAt: IsoDateTime;
};

/**
 * A stored photo. `path` is a storage path, never a URL.
 * Resolve it for display with `usePhotoSource()` from "@/state/usePhotoSource".
 */
export type Photo = {
  path: string;
  width: number;
  height: number;
};

export type Coordinates = {
  latitude: number;
  longitude: number;
};

/**
 * What a user plants: the artwork (photo of the drawing), the inspo photo
 * (what inspired it, usually the place), and where it was planted.
 * UI copy calls it a "sketch" or a "flower"; code always says flower.
 */
export type Flower = {
  id: FlowerId;
  seedId: SeedId | null;
  /** Snapshot taken at planting; a later catalog change does not change it. */
  speciesId: SpeciesId;
  artwork: Photo;
  inspo: Photo;
  placeName: string | null;
  coordinates: Coordinates | null;
  plantedAt: IsoDateTime;
  /** Null while the flower is growing. Set when its weekly present opens. */
  bloomedAt: IsoDateTime | null;
  /** Soft delete: hidden from the map and list, kept for sent bouquets. */
  deletedAt: IsoDateTime | null;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
};

/** Who is signed in. A guest is a Supabase anonymous user: no email, no password. */
export type Account = {
  userId: UserId;
  email: string | null;
  isGuest: boolean;
};

/** The user's app identity. Exists once the user has picked a name. */
export type Profile = {
  id: UserId;
  displayName: string;
  /** Null: show the onboarding tour. Set when the user finishes or skips it. */
  tourFinishedAt: IsoDateTime | null;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
};

/** `personal`: the user made it. `weekly`: Etch made it (the weekly present). */
export type BouquetKind = "personal" | "weekly";

/** One flower in a bouquet. `speciesId` is a copy, so recipients can draw the bouquet. */
export type BouquetFlower = {
  flowerId: FlowerId;
  speciesId: SpeciesId;
  position: number;
};

export type DeliveryChannel = "self" | "sms" | "whatsapp" | "email" | "link";

/** One send of a bouquet to one recipient. States are derived in domain/bouquets.ts. */
export type Delivery = {
  id: DeliveryId;
  bouquetId: BouquetId;
  senderId: UserId;
  recipientUserId: UserId | null;
  /** Who it is for, as the sender wrote it ("Maya Chen", "Me"). */
  recipientLabel: string | null;
  /** The sender's name when sent ("Leo"). */
  senderName: string | null;
  channel: DeliveryChannel;
  /** For the link a recipient without the app opens. */
  shareToken: string;
  scheduledFor: IsoDateTime | null;
  sentAt: IsoDateTime | null;
  openedAt: IsoDateTime | null;
  canceledAt: IsoDateTime | null;
  createdAt: IsoDateTime;
};

/** Up to 7 flowers + a title + an optional note, with its deliveries (newest first). */
export type Bouquet = {
  id: BouquetId;
  ownerId: UserId;
  kind: BouquetKind;
  title: string;
  note: string | null;
  /** Ordered by position. */
  flowers: BouquetFlower[];
  deliveries: Delivery[];
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
};
