import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AppState } from "react-native";

import { seedPacketRepository } from "@/data";
import { toLocalDate } from "@/domain/dates";
import type { LocalDate, Seed, SeedPacket, UserId } from "@/domain/types";

import { errorMessage } from "./errors";

type SeedPacketContextValue = {
  today: LocalDate;
  packet: SeedPacket | null;
  /** Today's seeds, ordered by position. */
  seeds: Seed[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  openPacket: () => Promise<void>;
  /** Dev builds: closes today's packet again, to test the tear. */
  closePacket: () => Promise<void>;
};

const SeedPacketContext = createContext<SeedPacketContextValue | null>(null);

type SeedPacketProviderProps = {
  /** The signed-in user with a profile. Null: no data to load. */
  userId: UserId | null;
  children: ReactNode;
};

const SeedPacketProvider = ({ userId, children }: SeedPacketProviderProps) => {
  const [today, setToday] = useState<LocalDate>(() => toLocalDate(new Date()));
  const [packet, setPacket] = useState<SeedPacket | null>(null);
  const [seeds, setSeeds] = useState<Seed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // A new day can start while the app is in the background.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setToday(toLocalDate(new Date()));
      }
    });

    return () => subscription.remove();
  }, []);

  const reload = useCallback(async () => {
    if (userId === null) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const issued = await seedPacketRepository.getOrIssue(today);

      setPacket(issued.packet);
      setSeeds(issued.seeds);
    } catch (caught) {
      setError(errorMessage(caught, "Could not load today's seeds."));
    } finally {
      setLoading(false);
    }
  }, [today, userId]);

  useEffect(() => {
    setPacket(null);
    setSeeds([]);
    setLoading(userId !== null);
    setError(null);
    void reload();
  }, [userId, reload]);

  const openPacket = useCallback(async () => {
    if (!packet) {
      return;
    }

    setPacket(await seedPacketRepository.open(packet.id));
  }, [packet]);

  const closePacket = useCallback(async () => {
    if (!packet) {
      return;
    }

    setPacket(await seedPacketRepository.close(packet.id));
  }, [packet]);

  const value = useMemo(
    () => ({ today, packet, seeds, loading, error, reload, openPacket, closePacket }),
    [today, packet, seeds, loading, error, reload, openPacket, closePacket],
  );

  return <SeedPacketContext.Provider value={value}>{children}</SeedPacketContext.Provider>;
};

export const useTodaySeedPacket = (): SeedPacketContextValue => {
  const value = useContext(SeedPacketContext);

  if (!value) {
    throw new Error("useTodaySeedPacket must be used inside SeedPacketProvider.");
  }

  return value;
};

export default SeedPacketProvider;
