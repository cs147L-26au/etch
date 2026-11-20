import type { Coordinates } from "@/domain/types";

import type { PlaceRepository } from "../repositories";

import { supabase } from "./client";

/** How long "Snap both" waits for a map name before it keeps the phone's own name. */
const lookupTimeoutMs = 5000;

type PlaceNameResponse = { placeName: string | null };

// The place-name Edge Function asks OpenStreetMap and caches the answer
// (supabase/functions/place-name). Any failure means "no better name".
export const createSupabasePlaceRepository = (): PlaceRepository => ({
  nameAt: async ({ latitude, longitude }: Coordinates) => {
    try {
      const { data, error } = await supabase.functions.invoke<PlaceNameResponse>("place-name", {
        body: { latitude, longitude },
        timeout: lookupTimeoutMs,
      });

      if (error || !data) {
        return null;
      }

      return data.placeName?.trim() || null;
    } catch {
      return null;
    }
  },
});
