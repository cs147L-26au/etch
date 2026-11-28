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

type ClockContextValue = {
  /**
   * Dev builds only: how far the app clock runs ahead of the real clock, so the
   * team can test Sunday 9:00 am without waiting. Kept in memory: a reload resets it.
   */
  offsetMs: number;
  setOffsetMs: (offsetMs: number) => void;
};

const ClockContext = createContext<ClockContextValue>({
  offsetMs: 0,
  setOffsetMs: () => undefined,
});

const ClockProvider = ({ children }: { children: ReactNode }) => {
  const [offsetMs, setOffset] = useState(0);
  const setOffsetMs = useCallback((next: number) => {
    if (__DEV__) {
      setOffset(next);
    }
  }, []);
  const value = useMemo(() => ({ offsetMs, setOffsetMs }), [offsetMs, setOffsetMs]);

  return <ClockContext.Provider value={value}>{children}</ClockContext.Provider>;
};

export const useClock = (): ClockContextValue => useContext(ClockContext);

export const second = 1000;
export const minute = 60 * second;

/**
 * The current time, re-read on every `resolutionMs` boundary (each minute by
 * default) and when the app comes back to the foreground. Minute boundaries
 * line up with 9:00:00, so locks open on time without a per-second timer.
 */
export const useNow = (resolutionMs: number = minute): Date => {
  const { offsetMs } = useClock();
  const read = useCallback(() => Date.now() + offsetMs, [offsetMs]);
  const [now, setNow] = useState(read);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = () => {
      const current = read();

      setNow(current);
      // A few ms past the boundary, so the new value is on the right side of it.
      timer = setTimeout(tick, resolutionMs - (current % resolutionMs) + 5);
    };

    tick();

    // Timers pause in the background; read the clock again on return.
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        clearTimeout(timer);
        tick();
      }
    });

    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [read, resolutionMs]);

  return useMemo(() => new Date(now), [now]);
};

export default ClockProvider;
