import { promptsForDay } from "@/domain/seedPackets";
import type { LocalDate, SeedId, SeedPacketId } from "@/domain/types";

import type { IssuedSeedPacket, SeedPacketRepository } from "../repositories";

import { supabase } from "./client";
import { toSeed, toSeedPacket, type SeedPacketRow, type SeedRow } from "./rows";

export const createSupabaseSeedPacketRepository = (): SeedPacketRepository => ({
  getOrIssue: async (issuedOn: LocalDate): Promise<IssuedSeedPacket> => {
    // The database gives the seed numbers, so two devices never reuse a number.
    const { data: packet, error } = await supabase
      .rpc("issue_seed_packet", {
        issued_on: issuedOn,
        prompt_ids: promptsForDay(issuedOn).map((prompt) => prompt.id),
      })
      .single<SeedPacketRow>();

    if (error) {
      throw error;
    }

    const { data: seeds, error: seedsError } = await supabase
      .from("seeds")
      .select("*")
      .eq("packet_id", packet.id)
      .order("position")
      .returns<SeedRow[]>();

    if (seedsError) {
      throw seedsError;
    }

    return { packet: toSeedPacket(packet), seeds: seeds.map(toSeed) };
  },

  close: async (packetId: SeedPacketId) => {
    const { data, error } = await supabase
      .from("seed_packets")
      .update({ opened_at: null })
      .eq("id", packetId)
      .select("*")
      .single<SeedPacketRow>();

    if (error) {
      throw error;
    }

    return toSeedPacket(data);
  },

  open: async (packetId: SeedPacketId) => {
    // Only the first open sets the time.
    const { error } = await supabase
      .from("seed_packets")
      .update({ opened_at: new Date().toISOString() })
      .eq("id", packetId)
      .is("opened_at", null);

    if (error) {
      throw error;
    }

    const { data, error: readError } = await supabase
      .from("seed_packets")
      .select("*")
      .eq("id", packetId)
      .single<SeedPacketRow>();

    if (readError) {
      throw readError;
    }

    return toSeedPacket(data);
  },

  getSeeds: async (ids: SeedId[]) => {
    if (ids.length === 0) {
      return [];
    }

    const { data, error } = await supabase
      .from("seeds")
      .select("*")
      .in("id", ids)
      .returns<SeedRow[]>();

    if (error) {
      throw error;
    }

    return data.map(toSeed);
  },
});
