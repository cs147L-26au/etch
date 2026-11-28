import { randomUUID } from "expo-crypto";

import { toFlowerId, type FlowerId, type IsoDateTime } from "@/domain/types";

import type { FlowerRepository, PlantFlowerInput } from "../repositories";

import { requireUserId, supabase } from "./client";
import { removePhotos, uploadPhoto } from "./photoStorage";
import { toFlower, type FlowerRow } from "./rows";

export const createSupabaseFlowerRepository = (): FlowerRepository => ({
  list: async () => {
    const { data, error } = await supabase
      .from("flowers")
      .select("*")
      .is("deleted_at", null)
      .order("planted_at", { ascending: false })
      .returns<FlowerRow[]>();

    if (error) {
      throw error;
    }

    return data.map(toFlower);
  },

  get: async (id: FlowerId) => {
    const { data, error } = await supabase
      .from("flowers")
      .select("*")
      .eq("id", id)
      .maybeSingle<FlowerRow>();

    if (error) {
      throw error;
    }

    return data ? toFlower(data) : null;
  },

  plant: async (input: PlantFlowerInput) => {
    const userId = await requireUserId();
    const id = toFlowerId(randomUUID());
    const [artwork, inspo] = await Promise.all([
      uploadPhoto(input.artwork, userId, id, "artwork"),
      uploadPhoto(input.inspo, userId, id, "inspo"),
    ]);

    const { data, error } = await supabase
      .from("flowers")
      .insert({
        id,
        seed_id: input.seedId,
        species_id: input.speciesId,
        artwork_path: artwork.path,
        artwork_width: artwork.width,
        artwork_height: artwork.height,
        inspo_path: inspo.path,
        inspo_width: inspo.width,
        inspo_height: inspo.height,
        place_name: input.placeName,
        latitude: input.coordinates?.latitude ?? null,
        longitude: input.coordinates?.longitude ?? null,
      })
      .select("*")
      .single<FlowerRow>();

    if (error) {
      // No row points at the photos, so remove them. A failure here only leaves unused files.
      await removePhotos([artwork.path, inspo.path]).catch(() => undefined);
      throw error;
    }

    return toFlower(data);
  },

  // Soft delete. The photos stay, because sent bouquets will still show them.
  remove: async (id: FlowerId) => {
    const { error } = await supabase
      .from("flowers")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      throw error;
    }
  },

  bloom: async (ids: FlowerId[], bloomedAt: IsoDateTime) => {
    if (ids.length === 0) {
      return [];
    }

    const { data, error } = await supabase
      .from("flowers")
      .update({ bloomed_at: bloomedAt })
      .in("id", ids)
      .is("bloomed_at", null)
      .select("*")
      .returns<FlowerRow[]>();

    if (error) {
      throw error;
    }

    return data.map(toFlower);
  },

  unbloom: async (ids: FlowerId[]) => {
    if (ids.length === 0) {
      return [];
    }

    const { data, error } = await supabase
      .from("flowers")
      .update({ bloomed_at: null })
      .in("id", ids)
      .select("*")
      .returns<FlowerRow[]>();

    if (error) {
      throw error;
    }

    return data.map(toFlower);
  },
});
