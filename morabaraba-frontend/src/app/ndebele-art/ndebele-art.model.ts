/** A single filled triangle of the artwork, in SVG user units. */
export interface ArtTriangle {
  points: string;
  fill: string;
}

/** A fully generated, render-ready Ndebele artwork. */
export interface NdebeleArtwork {
  /** Seed the artwork was generated from — the same seed always gives the same picture. */
  seed: number;
  title: string;
  patternName: string;
  paletteName: string;
  /** Palette colours used (for display). */
  colours: string[];

  /** Width/height of the square SVG viewBox. */
  size: number;
  /** Number of blocks per row/column (8). */
  grid: number;

  triangles: ArtTriangle[];
  /** Black outlines drawn between every pair of differently coloured shapes. */
  outlinePath: string;
  /** Bold black lines separating the 8x8 blocks. */
  gridPath: string;

  ink: string;
  outlineWidth: number;
  gridWidth: number;
  frameWidth: number;
}
