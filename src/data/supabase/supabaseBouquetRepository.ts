import type { BouquetId, DeliveryId } from "@/domain/types";

import type { BouquetRepository } from "../repositories";

import { requireUserId, supabase } from "./client";
import { bouquetSelect, toBouquet, type BouquetRow } from "./rows";

export const createSupabaseBouquetRepository = (): BouquetRepository => ({
  listCreated: async () => {
    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("bouquets")
      .select(bouquetSelect)
      .eq("user_id", userId)
      .eq("kind", "personal")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .returns<BouquetRow[]>();

    if (error) {
      throw error;
    }

    return data.map(toBouquet);
  },

  // RLS returns only bouquets delivered to the user, and only their own deliveries.
  listReceived: async () => {
    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("bouquets")
      .select(bouquetSelect)
      .neq("user_id", userId)
      .order("created_at", { ascending: false })
      .returns<BouquetRow[]>();

    if (error) {
      throw error;
    }

    return data.map(toBouquet);
  },

  get: async (id: BouquetId) => {
    const { data, error } = await supabase
      .from("bouquets")
      .select(bouquetSelect)
      .eq("id", id)
      .maybeSingle<BouquetRow>();

    if (error) {
      throw error;
    }

    return data ? toBouquet(data) : null;
  },

  cancelDelivery: async (id: DeliveryId) => {
    const { error } = await supabase
      .from("deliveries")
      .update({ canceled_at: new Date().toISOString() })
      .eq("id", id)
      .is("canceled_at", null);

    if (error) {
      throw error;
    }
  },
});
