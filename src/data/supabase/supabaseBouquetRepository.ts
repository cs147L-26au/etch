import { randomUUID } from "expo-crypto";

import { maxBouquetFlowers } from "@/domain/bouquets";
import { toBouquetId, type BouquetId, type DeliveryId, type FlowerId } from "@/domain/types";

import type { BouquetInput, BouquetRepository, SendBouquetInput } from "../repositories";

import { requireUserId, supabase } from "./client";
import { bouquetSelect, toBouquet, toDelivery, type BouquetRow, type DeliveryRow } from "./rows";

const cleanTitle = (title: string) => title.trim().replace(/\s+/g, " ").slice(0, 60);
const cleanNote = (note: string | null) => {
  const text = note?.trim() ?? "";

  return text === "" ? null : text.slice(0, 300);
};

/** Writes the flowers of a bouquet in order. species_id is filled by a trigger. */
const insertFlowers = async (bouquetId: BouquetId, userId: string, flowerIds: FlowerId[]) => {
  const rows = [...new Set(flowerIds)]
    .slice(0, maxBouquetFlowers)
    .map((flowerId, position) => ({ bouquet_id: bouquetId, flower_id: flowerId, user_id: userId, position }));

  if (rows.length === 0) {
    return;
  }

  const { error } = await supabase.from("bouquet_flowers").insert(rows);

  if (error) {
    throw error;
  }
};

const getOrThrow = async (id: BouquetId) => {
  const { data, error } = await supabase
    .from("bouquets")
    .select(bouquetSelect)
    .eq("id", id)
    .single<BouquetRow>();

  if (error) {
    throw error;
  }

  return toBouquet(data);
};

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

  markOpened: async (id: DeliveryId) => {
    const { error } = await supabase
      .from("deliveries")
      .update({ opened_at: new Date().toISOString() })
      .eq("id", id)
      .is("opened_at", null);

    if (error) {
      throw error;
    }
  },

  create: async (input: BouquetInput) => {
    const userId = await requireUserId();
    const id = toBouquetId(randomUUID());
    const { error } = await supabase
      .from("bouquets")
      .insert({ id, user_id: userId, kind: "personal", title: cleanTitle(input.title), note: cleanNote(input.note) });

    if (error) {
      throw error;
    }

    try {
      await insertFlowers(id, userId, input.flowerIds);
    } catch (caught) {
      // Without flowers the bouquet is empty, so take it back out of the list.
      await supabase.from("bouquets").update({ deleted_at: new Date().toISOString() }).eq("id", id);
      throw caught;
    }

    return getOrThrow(id);
  },

  update: async (id: BouquetId, input: BouquetInput) => {
    const userId = await requireUserId();
    const { error } = await supabase
      .from("bouquets")
      .update({ title: cleanTitle(input.title), note: cleanNote(input.note) })
      .eq("id", id);

    if (error) {
      throw error;
    }

    // Replace the flowers: remove the old rows, then write the new order.
    const { error: removeError } = await supabase.from("bouquet_flowers").delete().eq("bouquet_id", id);

    if (removeError) {
      throw removeError;
    }

    await insertFlowers(id, userId, input.flowerIds);

    return getOrThrow(id);
  },

  send: async (bouquetId: BouquetId, input: SendBouquetInput) => {
    const userId = await requireUserId();
    const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", userId).maybeSingle();
    const now = new Date().toISOString();
    const toSelf = input.channel === "self";
    const { data, error } = await supabase
      .from("deliveries")
      .insert({
        bouquet_id: bouquetId,
        user_id: userId,
        recipient_user_id: toSelf ? userId : null,
        recipient_label: input.recipientLabel.trim().slice(0, 60) || null,
        sender_name: (profile?.display_name as string | undefined) ?? null,
        channel: input.channel,
        scheduled_for: input.scheduledFor ? input.scheduledFor.toISOString() : now,
        sent_at: input.scheduledFor ? null : now,
      })
      .select("*")
      .single<DeliveryRow>();

    if (error) {
      throw error;
    }

    return toDelivery(data);
  },

  rename: async (deliveryId: DeliveryId, recipientLabel: string) => {
    const { error } = await supabase
      .from("deliveries")
      .update({ recipient_label: recipientLabel.trim().slice(0, 60) })
      .eq("id", deliveryId);

    if (error) {
      throw error;
    }
  },

  reschedule: async (deliveryId: DeliveryId, scheduledFor: Date) => {
    const { error } = await supabase
      .from("deliveries")
      .update({ scheduled_for: scheduledFor.toISOString() })
      .eq("id", deliveryId)
      .is("sent_at", null)
      .is("canceled_at", null);

    if (error) {
      throw error;
    }
  },
});
