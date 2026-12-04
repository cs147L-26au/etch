import type { GifFrame } from "./BouquetGifStage";

export type GifStep = GifFrame & { delayMs: number };

const ramp = (count: number, make: (t: number) => GifStep) =>
  Array.from({ length: count }, (_, index) => make((index + 1) / count));

/** The GIF's frames: about 1.8 seconds of motion. GifMaker encodes them, GifPreview plays them. */
export const steps: GifStep[] = [
  { reveal: 0, note: 0, delayMs: 500 },
  ...ramp(12, (t) => ({ reveal: t, note: 0, delayMs: 90 })),
  ...ramp(5, (t) => ({ reveal: 1, note: 1 - (1 - t) ** 2, delayMs: 70 })),
];

/** Then the finished bouquet holds before the GIF loops. */
export const holdMs = 3000;

/** Then each flower's photos (artwork above inspo) hold this long, before the GIF loops. */
export const photoHoldMs = 2500;
