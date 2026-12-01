// The one place that picks the storage implementation (Supabase).
// Screens and hooks import from "@/data", never from "./supabase" directly.
import { createAsyncStorageDevicePreferences } from "./device/asyncStorageDevicePreferences";
import type {
  AuthRepository,
  BouquetRepository,
  DevicePreferencesRepository,
  FlowerRepository,
  PhotoRepository,
  PlaceRepository,
  ProfileRepository,
  SeedPacketRepository,
} from "./repositories";
import {
  createSupabaseAuthRepository,
  createSupabaseProfileRepository,
} from "./supabase/supabaseAccountRepositories";
import { createSupabaseBouquetRepository } from "./supabase/supabaseBouquetRepository";
import { createSupabaseFlowerRepository } from "./supabase/supabaseFlowerRepository";
import { createSupabaseSeedPacketRepository } from "./supabase/supabaseSeedPacketRepository";
import { createPhotoRepository } from "./supabase/photoStorage";
import { createSupabasePlaceRepository } from "./supabase/supabasePlaceRepository";

export { supabaseConfigError as backendConfigError } from "./supabase/client";

export const authRepository: AuthRepository = createSupabaseAuthRepository();
export const profileRepository: ProfileRepository = createSupabaseProfileRepository();
export const flowerRepository: FlowerRepository = createSupabaseFlowerRepository();
export const bouquetRepository: BouquetRepository = createSupabaseBouquetRepository();
export const seedPacketRepository: SeedPacketRepository = createSupabaseSeedPacketRepository();
export const photoRepository: PhotoRepository = createPhotoRepository();
export const placeRepository: PlaceRepository = createSupabasePlaceRepository();
export const devicePreferences: DevicePreferencesRepository = createAsyncStorageDevicePreferences();

export type {
  AuthRepository,
  BouquetInput,
  BouquetRepository,
  CapturedPhoto,
  DevicePreferencesRepository,
  EmailCredentials,
  PasswordChange,
  FlowerRepository,
  IssuedSeedPacket,
  PhotoRepository,
  PlaceRepository,
  PlantFlowerInput,
  ProfileRepository,
  SeedPacketRepository,
  SendBouquetInput,
} from "./repositories";
