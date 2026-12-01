import { Injectable } from '@angular/core';
import { ArtTriangle, NdebeleArtwork } from './ndebele-art.model';
import { NDEBELE_INK, NDEBELE_PALETTES, NDEBELE_WHITE, NdebelePalette } from './ndebele-palettes';
import { NDEBELE_BLOCK_MASKS, NDEBELE_PATTERNS, NdebelePattern } from './ndebele-patterns';
import { SeededRandom } from './seeded-random';

const GRID = 8;          // 8 x 8 blocks
const BLOCK_PX = 100;    // SVG units per block
const SIZE = GRID * BLOCK_PX;

type Band =
  | { kind: 'colour'; width: number; colourIndex: number }
  | { kind: 'black' | 'white'; width: number };

/**
 * Generates Ndebele-style artwork.
 *
 * How it works:
 *  - Each of the 64 blocks is split into small triangles (each block or
 *    sub-block is cut along both diagonals).
 *  - Each triangle's colour comes from one symmetric field over the whole
 *    board (diamonds, chevrons, frames...), cut into colour bands. Because
 *    every block samples the same field, shapes run across the blocks.
 *  - Bands walk through the palette in small steps, so neighbouring areas
 *    always share related colours. Thin black bands become rows of black
 *    triangles and sawtooth lines.
 *  - Bold black outlines are drawn wherever two colours meet, then the
 *    8x8 block grid and a frame go on top.
 */
@Injectable({ providedIn: 'root' })
export class NdebeleArtGeneratorService {

  /** Generates a new artwork that differs in pattern or palette from `previous`. */
  generate(previous?: NdebeleArtwork | null): NdebeleArtwork {
    let art = this.fromSeed(SeededRandom.randomSeed());
    for (let attempt = 0; previous && attempt < 10 && this.isSimilar(art, previous); attempt++) {
      art = this.fromSeed(SeededRandom.randomSeed());
    }
    return art;
  }

  /** Deterministically builds the artwork for a seed. */
  fromSeed(seed: number): NdebeleArtwork {
    const rng = new SeededRandom(seed);

    const definition = rng.pick(NDEBELE_PATTERNS);
    // Lattice squares per block edge; each lattice square is cut into 4 triangles.
    const subdivisions = definition.fineOnly || rng.chance(0.5) ? 2 : 1;
    const lattice = GRID * subdivisions;
    const half = lattice / 2;

    const pattern: NdebelePattern = { name: definition.name, ...definition.create(half, rng) };
    const palette = rng.pick(NDEBELE_PALETTES);
    // Thin separators: on the coarse grid a full lattice step would be a whole block of black.
    const separatorWidth = subdivisions === 2 ? 1 : 0.5;
    const bands = this.buildBands(rng, palette, pattern, separatorWidth);
    const thresholds = this.cumulative(bands);
    // A half-step offset gives sawtooth "teeth" on edges; only on the fine grid, where it stays triangular.
    const teeth = definition.teeth === 'always' || (definition.teeth === 'sometimes' && subdivisions === 2 && rng.chance(0.5));
    const phase = teeth ? 0.5 : 0;
    const mask = rng.pick(NDEBELE_BLOCK_MASKS);
    const shift = rng.pick([1, 1, 2]);

    const colourAt = (x: number, y: number): string => {
      const u = x - half;
      const v = y - half;
      const f = pattern.field(Math.abs(u), Math.abs(v), v) + phase;
      const band = bands[this.bandIndex(thresholds, f)];
      if (band.kind !== 'colour') return band.kind === 'black' ? NDEBELE_INK : NDEBELE_WHITE;

      const row = Math.floor(y / subdivisions);
      const col = Math.floor(x / subdivisions);
      const shifted = mask(Math.min(row, GRID - 1 - row), Math.min(col, GRID - 1 - col));
      const n = palette.colours.length;
      return palette.colours[(band.colourIndex + (shifted ? shift : 0)) % n];
    };

    // Triangles per lattice square, in order: top, right, bottom, left.
    const unit = BLOCK_PX / subdivisions;
    const third = 1 / 3;
    const colours: string[][][] = [];
    const triangles: ArtTriangle[] = [];

    for (let gy = 0; gy < lattice; gy++) {
      colours[gy] = [];
      for (let gx = 0; gx < lattice; gx++) {
        const cx = gx + 0.5;
        const cy = gy + 0.5;
        const cell = [
          colourAt(cx, cy - third),
          colourAt(cx + third, cy),
          colourAt(cx, cy + third),
          colourAt(cx - third, cy),
        ];
        colours[gy][gx] = cell;

        const tl = this.pt(gx, gy, unit);
        const tr = this.pt(gx + 1, gy, unit);
        const br = this.pt(gx + 1, gy + 1, unit);
        const bl = this.pt(gx, gy + 1, unit);
        const c = this.pt(cx, cy, unit);
        if (cell[0] === cell[1] && cell[1] === cell[2] && cell[2] === cell[3]) {
          // One flat square instead of 4 triangles: fewer elements, no anti-aliasing seams.
          triangles.push({ points: `${tl} ${tr} ${br} ${bl}`, fill: cell[0] });
          continue;
        }
        triangles.push(
          { points: `${tl} ${tr} ${c}`, fill: cell[0] },
          { points: `${tr} ${br} ${c}`, fill: cell[1] },
          { points: `${br} ${bl} ${c}`, fill: cell[2] },
          { points: `${bl} ${tl} ${c}`, fill: cell[3] },
        );
      }
    }

    const outline: string[] = [];
    const edge = (x1: number, y1: number, x2: number, y2: number) =>
      outline.push(`M${this.pt(x1, y1, unit)}L${this.pt(x2, y2, unit)}`);

    for (let gy = 0; gy < lattice; gy++) {
      for (let gx = 0; gx < lattice; gx++) {
        const [t, r, b, l] = colours[gy][gx];
        const cx = gx + 0.5;
        const cy = gy + 0.5;
        // Diagonals inside the lattice square
        if (t !== r) edge(gx + 1, gy, cx, cy);
        if (r !== b) edge(gx + 1, gy + 1, cx, cy);
        if (b !== l) edge(gx, gy + 1, cx, cy);
        if (l !== t) edge(gx, gy, cx, cy);
        // Shared edges with the square above and to the left
        if (gy > 0 && t !== colours[gy - 1][gx][2]) edge(gx, gy, gx + 1, gy);
        if (gx > 0 && l !== colours[gy][gx - 1][1]) edge(gx, gy, gx, gy + 1);
      }
    }

    const grid: string[] = [];
    for (let k = 1; k < GRID; k++) {
      const p = k * BLOCK_PX;
      grid.push(`M${p} 0V${SIZE}`, `M0 ${p}H${SIZE}`);
    }

    return {
      seed,
      title: `${pattern.name} in ${palette.name}`,
      patternName: pattern.name,
      paletteName: palette.name,
      colours: palette.colours,
      size: SIZE,
      grid: GRID,
      triangles,
      outlinePath: outline.join(''),
      gridPath: grid.join(''),
      ink: NDEBELE_INK,
      outlineWidth: subdivisions === 1 ? 6 : 4.5,
      gridWidth: 8,
      frameWidth: 18,
    };
  }

  /**
   * Builds the sequence of colour bands. Colours step through the palette
   * (adjacent palette entries go well together), with thin black or white
   * bands in between, like the outlined stripes of Ndebele murals.
   */
  private buildBands(rng: SeededRandom, palette: NdebelePalette, pattern: NdebelePattern, separatorWidth: number): Band[] {
    const n = palette.colours.length;
    const maxWidth = Math.min(3, Math.max(1, Math.round(pattern.range / 7)));
    const step = rng.pick([1, 1, n - 1, 2]);
    let colourIndex = rng.int(0, n - 1);

    const bands: Band[] = [];
    let total = 0;
    while (total < pattern.range + 2) {
      const width = rng.int(1, maxWidth);
      bands.push({ kind: 'colour', width, colourIndex });
      total += width;
      colourIndex = (colourIndex + step) % n;

      const roll = rng.next();
      if (roll < 0.36) {
        bands.push({ kind: 'black', width: separatorWidth });
        total += separatorWidth;
      } else if (roll < 0.52) {
        bands.push({ kind: 'white', width: separatorWidth });
        total += separatorWidth;
      }
    }

    // Every artwork gets at least one band of black triangles.
    if (!bands.some(b => b.kind === 'black')) {
      bands.splice(1, 0, { kind: 'black', width: separatorWidth });
    }
    return bands;
  }

  private cumulative(bands: Band[]): number[] {
    let sum = 0;
    return bands.map(b => (sum += b.width));
  }

  private bandIndex(thresholds: number[], f: number): number {
    for (let i = 0; i < thresholds.length; i++) {
      if (f < thresholds[i]) return i;
    }
    return thresholds.length - 1;
  }

  private pt(x: number, y: number, unit: number): string {
    return `${+(x * unit).toFixed(2)} ${+(y * unit).toFixed(2)}`;
  }

  private isSimilar(a: NdebeleArtwork, b: NdebeleArtwork): boolean {
    return a.patternName === b.patternName || a.paletteName === b.paletteName;
  }
}
