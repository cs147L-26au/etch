import { applyPalette, GIFEncoder, type Palette, quantize } from "gifenc";
import { decode } from "jpeg-js";

/** Pixels of one frame, RGBA. */
export type Pixels = { rgba: Uint8Array; width: number; height: number };

/** Reads a JPEG snapshot, resized to `width` x `height` if it came out another size. */
export const decodeFrame = (jpeg: Uint8Array, width: number, height: number): Pixels => {
  const image = decode(jpeg, { useTArray: true, formatAsRGBA: true });

  if (image.width === width && image.height === height) {
    return { rgba: image.data, width, height };
  }

  // Nearest neighbor: snapshots can come out at the screen's pixel density instead.
  const rgba = new Uint8Array(width * height * 4);

  for (let y = 0; y < height; y += 1) {
    const sourceRow = Math.floor((y * image.height) / height) * image.width;

    for (let x = 0; x < width; x += 1) {
      const from = (sourceRow + Math.floor((x * image.width) / width)) * 4;
      const to = (y * width + x) * 4;

      rgba[to] = image.data[from];
      rgba[to + 1] = image.data[from + 1];
      rgba[to + 2] = image.data[from + 2];
      rgba[to + 3] = 255;
    }
  }

  return { rgba, width, height };
};

/**
 * Builds a looping GIF one frame at a time. Every frame shares one palette, made
 * from `reference` (the last frame, which has every color), so the GIF stays small
 * and the colors don't flicker between frames.
 */
export const createGifWriter = (reference: Pixels) => {
  const palette: Palette = quantize(reference.rgba, 256);
  const encoder = GIFEncoder();
  let first = true;

  return {
    /**
     * `ownPalette`: a photo frame gets 256 colors of its own (a local color table),
     * since the bouquet's flat palette would turn a photo into blotches.
     */
    add: (frame: Pixels, delayMs: number, { ownPalette = false }: { ownPalette?: boolean } = {}) => {
      // The first frame carries the palette for the whole GIF, and loops it forever.
      if (first) {
        encoder.writeFrame(applyPalette(frame.rgba, palette), frame.width, frame.height, { palette, delay: delayMs, repeat: 0 });
        first = false;

        return;
      }

      if (ownPalette) {
        const local = quantize(frame.rgba, 256);

        encoder.writeFrame(applyPalette(frame.rgba, local), frame.width, frame.height, { palette: local, delay: delayMs });

        return;
      }

      encoder.writeFrame(applyPalette(frame.rgba, palette), frame.width, frame.height, { delay: delayMs });
    },
    finish: (): Uint8Array => {
      encoder.finish();

      return encoder.bytes();
    },
  };
};
