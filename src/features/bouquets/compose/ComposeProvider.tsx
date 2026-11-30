import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { bouquetRepository, type SendBouquetInput } from "@/data";
import { maxBouquetFlowers } from "@/domain/bouquets";
import type { Bouquet, BouquetId, Delivery, DeliveryId, FlowerId } from "@/domain/types";
import { errorMessage } from "@/state/errors";

type ComposeContextValue = {
  /** The bouquet being edited or sent. Null until a new one is first saved. */
  bouquet: Bouquet | null;
  /** Loading an existing bouquet (edit, send, reschedule). */
  loading: boolean;
  loadError: string | null;
  /** Picked flowers, in the order they were tapped (up to 7). */
  flowerIds: FlowerId[];
  title: string;
  note: string;
  setTitle: (title: string) => void;
  setNote: (note: string) => void;
  toggleFlower: (id: FlowerId) => void;
  /** Saves the draft (creates it the first time). Returns the saved bouquet. Throws on failure. */
  save: () => Promise<Bouquet>;
  /** Saves, then sends now or schedules. Returns the new delivery. Throws on failure. */
  send: (input: SendBouquetInput) => Promise<Delivery>;
  reschedule: (deliveryId: DeliveryId, at: Date) => Promise<void>;
  /** The last delivery made in this composer, for the confirmation (3.7). */
  lastDelivery: Delivery | null;
  /** Who this bouquet has gone to in this composer ("Me", "Maya"), for 3.7b. */
  sentTo: string[];
  saving: boolean;
  error: string | null;
};

const ComposeContext = createContext<ComposeContextValue | null>(null);

type ComposeProviderProps = {
  /** Set to edit, send or reschedule a bouquet you made. */
  bouquetId: BouquetId | null;
  children: ReactNode;
};

/** The bouquet being made or changed, shared by the compose steps (3.2 to 3.7). */
const ComposeProvider = ({ bouquetId, children }: ComposeProviderProps) => {
  const [bouquet, setBouquet] = useState<Bouquet | null>(null);
  const [loading, setLoading] = useState(bouquetId !== null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [flowerIds, setFlowerIds] = useState<FlowerId[]>([]);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [lastDelivery, setLastDelivery] = useState<Delivery | null>(null);
  const [sentTo, setSentTo] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (bouquetId === null) {
      return;
    }

    let cancelled = false;

    bouquetRepository
      .get(bouquetId)
      .then((found) => {
        if (cancelled) {
          return;
        }

        if (!found) {
          setLoadError("This bouquet is gone.");

          return;
        }

        setBouquet(found);
        setFlowerIds(found.flowers.map((flower) => flower.flowerId));
        setTitle(found.title);
        setNote(found.note ?? "");
      })
      .catch((caught) => !cancelled && setLoadError(errorMessage(caught, "Could not load this bouquet.")))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [bouquetId]);

  const toggleFlower = useCallback((id: FlowerId) => {
    setFlowerIds((current) => {
      if (current.includes(id)) {
        return current.filter((picked) => picked !== id);
      }

      return current.length >= maxBouquetFlowers ? current : [...current, id];
    });
  }, []);

  const save = useCallback(async () => {
    setSaving(true);
    setError(null);

    try {
      const input = { title: title.trim() || "Untitled bouquet", note: note.trim() || null, flowerIds };
      const saved = bouquet ? await bouquetRepository.update(bouquet.id, input) : await bouquetRepository.create(input);

      setBouquet(saved);

      return saved;
    } catch (caught) {
      setError(errorMessage(caught, "Could not save the bouquet. Try again."));
      throw caught;
    } finally {
      setSaving(false);
    }
  }, [bouquet, flowerIds, note, title]);

  const send = useCallback(
    async (input: SendBouquetInput) => {
      const saved = await save();

      setSaving(true);

      try {
        const delivery = await bouquetRepository.send(saved.id, input);

        setLastDelivery(delivery);
        setSentTo((current) => [...current, input.recipientLabel]);

        return delivery;
      } catch (caught) {
        setError(errorMessage(caught, "Could not send the bouquet. Try again."));
        throw caught;
      } finally {
        setSaving(false);
      }
    },
    [save],
  );

  const reschedule = useCallback(async (deliveryId: DeliveryId, at: Date) => {
    setSaving(true);
    setError(null);

    try {
      await bouquetRepository.reschedule(deliveryId, at);
    } catch (caught) {
      setError(errorMessage(caught, "Could not change the time. Try again."));
      throw caught;
    } finally {
      setSaving(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      bouquet, loading, loadError, flowerIds, title, note, setTitle, setNote, toggleFlower,
      save, send, reschedule, lastDelivery, sentTo, saving, error,
    }),
    [bouquet, loading, loadError, flowerIds, title, note, toggleFlower, save, send, reschedule, lastDelivery, sentTo, saving, error],
  );

  return <ComposeContext.Provider value={value}>{children}</ComposeContext.Provider>;
};

export const useCompose = (): ComposeContextValue => {
  const value = useContext(ComposeContext);

  if (!value) {
    throw new Error("useCompose must be used inside ComposeProvider.");
  }

  return value;
};

export default ComposeProvider;
