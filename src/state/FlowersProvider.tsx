import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { flowerRepository, type PlantFlowerInput } from "@/data";
import type { Flower, FlowerId, UserId } from "@/domain/types";

import { errorMessage } from "./errors";

type FlowersContextValue = {
  /** Visible flowers, newest first. */
  flowers: Flower[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  plant: (input: PlantFlowerInput) => Promise<Flower>;
  remove: (id: FlowerId) => Promise<void>;
};

const FlowersContext = createContext<FlowersContextValue | null>(null);

type FlowersProviderProps = {
  /** The signed-in user with a profile. Null: no data to load. */
  userId: UserId | null;
  children: ReactNode;
};

const FlowersProvider = ({ userId, children }: FlowersProviderProps) => {
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (userId === null) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      setFlowers(await flowerRepository.list());
    } catch (caught) {
      setError(errorMessage(caught, "Could not load your flowers."));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // A different user must never see the last user's flowers, not even briefly.
  useEffect(() => {
    setFlowers([]);
    setLoading(userId !== null);
    setError(null);
    void reload();
  }, [userId, reload]);

  const plant = useCallback(async (input: PlantFlowerInput) => {
    const flower = await flowerRepository.plant(input);

    setFlowers((current) => [flower, ...current]);

    return flower;
  }, []);

  const remove = useCallback(async (id: FlowerId) => {
    await flowerRepository.remove(id);
    setFlowers((current) => current.filter((flower) => flower.id !== id));
  }, []);

  const value = useMemo(
    () => ({ flowers, loading, error, reload, plant, remove }),
    [flowers, loading, error, reload, plant, remove],
  );

  return <FlowersContext.Provider value={value}>{children}</FlowersContext.Provider>;
};

export const useFlowers = (): FlowersContextValue => {
  const value = useContext(FlowersContext);

  if (!value) {
    throw new Error("useFlowers must be used inside FlowersProvider.");
  }

  return value;
};

export const useFlower = (id: FlowerId) => {
  const { flowers, loading, error } = useFlowers();

  return {
    flower: flowers.find((flower) => flower.id === id) ?? null,
    loading,
    error,
  };
};

export default FlowersProvider;
