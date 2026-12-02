// gifenc ships no types. Only the parts Etch uses: https://github.com/mattdesl/gifenc
declare module "gifenc" {
  export type Palette = number[][];

  export function quantize(rgba: Uint8Array | Uint8ClampedArray, maxColors: number, options?: object): Palette;
  export function applyPalette(rgba: Uint8Array | Uint8ClampedArray, palette: Palette, format?: string): Uint8Array;

  export type FrameOptions = { palette?: Palette; delay?: number; repeat?: number };
  export type Encoder = {
    writeFrame: (index: Uint8Array, width: number, height: number, options?: FrameOptions) => void;
    finish: () => void;
    bytes: () => Uint8Array;
  };

  export function GIFEncoder(): Encoder;
}
