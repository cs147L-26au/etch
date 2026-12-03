// Storage interfaces. Screens and hooks depend on these, never on a storage
// technology. The Supabase implementations live in ./supabase.
import type {
  Account,
  Bouquet,
  BouquetId,
  Delivery,
  DeliveryChannel,
  DeliveryId,
  Coordinates,
  Flower,
  FlowerId,
  IsoDateTime,
  LocalDate,
  Photo,
  Profile,
  Seed,
  SeedId,
  SeedPacket,
  SeedPacketId,
  SpeciesId,
} from "@/domain/types";

/** A photo that was just taken or picked, before the app stores it. */
export type CapturedPhoto = {
  uri: string;
  width: number;
  height: number;
};

export type PlantFlowerInput = {
  seedId: SeedId | null;
  speciesId: SpeciesId;
  artwork: CapturedPhoto;
  inspo: CapturedPhoto;
  placeName: string | null;
  coordinates: Coordinates | null;
};

export interface FlowerRepository {
  /** Visible flowers (not deleted), newest first. */
  list(): Promise<Flower[]>;
  get(id: FlowerId): Promise<Flower | null>;
  plant(input: PlantFlowerInput): Promise<Flower>;
  /** Soft delete. */
  remove(id: FlowerId): Promise<void>;
  /** Unlocks flowers when their weekly present opens. Already bloomed flowers keep their time. */
  bloom(ids: FlowerId[], bloomedAt: IsoDateTime): Promise<Flower[]>;
  /** Locks flowers again (growing). For testing the weekly present in dev builds. */
  unbloom(ids: FlowerId[]): Promise<Flower[]>;
}

export type IssuedSeedPacket = {
  packet: SeedPacket;
  /** Ordered by position. */
  seeds: Seed[];
};

export interface SeedPacketRepository {
  /** The packet for `issuedOn`. Issues it (with new seed numbers) if it does not exist. */
  getOrIssue(issuedOn: LocalDate): Promise<IssuedSeedPacket>;
  open(packetId: SeedPacketId): Promise<SeedPacket>;
  /** Closes the packet again (not opened). For testing the tear in dev builds. */
  close(packetId: SeedPacketId): Promise<SeedPacket>;
  /** Seeds by ID, from any day. Unknown IDs are skipped. */
  getSeeds(ids: SeedId[]): Promise<Seed[]>;
}

export interface PlaceRepository {
  /**
   * The most specific known name for a point ("Lake Lagunita"), from map data.
   * Null when there is none or the lookup is too slow; callers keep their own name then.
   */
  nameAt(coordinates: Coordinates): Promise<string | null>;
}

/** What the composer saves: the flowers in order (up to 7), a title and an optional note. */
export type BouquetInput = {
  title: string;
  note: string | null;
  flowerIds: FlowerId[];
};

export type SendBouquetInput = {
  /** Who it is for, as the user typed it ("Maya Chen"). "Me" for yourself. */
  recipientLabel: string;
  channel: DeliveryChannel;
  /** Null: send now. */
  scheduledFor: Date | null;
};

export interface BouquetRepository {
  /** Bouquets the user made (not deleted), with flowers and deliveries. */
  listCreated(): Promise<Bouquet[]>;
  /** Other people's bouquets delivered to the user (sent and not canceled). */
  listReceived(): Promise<Bouquet[]>;
  get(id: BouquetId): Promise<Bouquet | null>;
  /** Sets canceled_at, so the bouquet becomes a draft again (3.9b). */
  cancelDelivery(id: DeliveryId): Promise<void>;
  /** Sets opened_at the first time the recipient opens it (a gift to yourself, on Home). */
  markOpened(id: DeliveryId): Promise<void>;
  /** A new draft bouquet (no delivery yet). */
  create(input: BouquetInput): Promise<Bouquet>;
  /** Replaces the title, note and flowers of a bouquet the user made. */
  update(id: BouquetId, input: BouquetInput): Promise<Bouquet>;
  /** Sends now or schedules a delivery. Returns it, with its share token. */
  send(bouquetId: BouquetId, input: SendBouquetInput): Promise<Delivery>;
  /** Changes who a delivery is for, as the sender wrote it ("Maya Chen"). */
  rename(deliveryId: DeliveryId, recipientLabel: string): Promise<void>;
  /** Moves a scheduled delivery to a new time. */
  reschedule(deliveryId: DeliveryId, scheduledFor: Date): Promise<void>;
}

export interface PhotoRepository {
  /** Display URLs for stored photos, keyed by path. Unknown paths are left out. */
  displayUrls(paths: string[]): Promise<Map<string, string>>;
  /** The URL for one photo, if the app already has it. */
  cachedDisplayUrl(photo: Photo): string | null;
}

export type EmailCredentials = {
  email: string;
  password: string;
};

export type PasswordChange = {
  currentPassword: string;
  newPassword: string;
};

export interface AuthRepository {
  getAccount(): Promise<Account | null>;
  /** Calls `listener` on sign-in, sign-out and account changes. Returns an unsubscribe function. */
  onAccountChange(listener: (account: Account | null) => void): () => void;
  createAccount(credentials: EmailCredentials): Promise<Account>;
  logIn(credentials: EmailCredentials): Promise<Account>;
  /** Signed in: checks the current password, then sets the new one. */
  changePassword(input: PasswordChange): Promise<void>;
  /** Creates a new guest (anonymous) account. */
  continueAsGuest(): Promise<Account>;
  logOut(): Promise<void>;
  /** Deletes the account, its data and its photos, then signs out. */
  deleteAccount(): Promise<void>;
}

export interface ProfileRepository {
  /** The signed-in user's profile, or null before they pick a name. */
  get(): Promise<Profile | null>;
  create(displayName: string): Promise<Profile>;
  finishTour(): Promise<Profile>;
  /** Clears `tourFinishedAt`, so the app shows the tour again. */
  replayTour(): Promise<Profile>;
}

/**
 * Settings that belong to this device, not to the account (see data-model.md,
 * "Device-only settings"). They stay when the user logs out or switches accounts.
 */
export interface DevicePreferencesRepository {
  /** Whether new flowers save where they were planted. Default: true. */
  getSavePlaces(): Promise<boolean>;
  setSavePlaces(savePlaces: boolean): Promise<void>;
}
