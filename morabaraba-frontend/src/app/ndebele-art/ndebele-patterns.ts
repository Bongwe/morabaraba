import { SeededRandom } from './seeded-random';

/**
 * A pattern is a continuous "field" over the whole board. Colour bands are
 * cut from this field, so shapes flow across block boundaries instead of
 * each block being drawn on its own.
 *
 * Coordinates are in lattice units measured from the centre of the board:
 *   U = |horizontal distance|, V = |vertical distance|, sv = signed vertical distance (down is +).
 * Using |u| and |v| gives the mirror symmetry typical of Ndebele murals.
 */
export interface NdebelePattern {
  name: string;
  /** Approximate maximum field value over the board. */
  range: number;
  field: (U: number, V: number, sv: number) => number;
}

export interface PatternDefinition {
  name: string;
  /** Needs the finer triangle lattice to read well. */
  fineOnly?: boolean;
  /**
   * Whether edges are cut with sawtooth "teeth" (a half-step offset). Only suits fields whose
   * edges are not at 45 degrees; on 45-degree edges teeth break up into squares.
   * "always" is for patterns with right-angled edges, which would otherwise have no triangles.
   */
  teeth?: 'always' | 'sometimes';
  create: (half: number, rng: SeededRandom) => Omit<NdebelePattern, 'name'>;
}

/** Triangle wave: 0 at multiples of 2p, p at odd multiples of p. */
const tri = (x: number, p: number): number => p - Math.abs((x % (2 * p)) - p);

export const NDEBELE_PATTERNS: PatternDefinition[] = [
  { name: 'Diamonds',   create: half => ({ range: 2 * half, field: (U, V) => U + V }) },
  { name: 'Hourglass',  create: half => ({ range: half,     field: (U, V) => Math.abs(U - V) }) },
  { name: 'Chevrons',   create: half => ({ range: 3 * half, field: (U, _V, sv) => U - sv + half }) },
  { name: 'Star',       teeth: 'sometimes', create: half => ({ range: 2 * half, field: (U, V) => 2 * Math.max(U, V) - Math.min(U, V) }) },
  { name: 'Gateway',    teeth: 'sometimes', create: half => ({ range: 3 * half, field: (U, V) => U + V + Math.max(U, V) }) },
  {
    name: 'Diamond Lattice',
    create: (half, rng) => {
      const p = half <= 4 ? half / 2 : rng.pick([half / 2, half / 4]);
      return { range: 2 * p, field: (U, V) => tri(U, p) + tri(V, p) };
    },
  },
  { name: 'Frames',     fineOnly: true, teeth: 'always', create: half => ({ range: half, field: (U, V) => Math.max(U, V) }) },
  { name: 'Crossroads', fineOnly: true, teeth: 'always', create: half => ({ range: half, field: (U, V) => Math.min(U, V) }) },
  {
    name: 'Zigzag',
    fineOnly: true,
    create: (half, rng) => {
      const p = rng.pick([1, 2]) * (half / 4);
      return { range: half + p, field: (U, V) => V + tri(U, p) };
    },
  },
];

/**
 * Block masks pick out groups of the 8x8 blocks whose colours are shifted
 * one step along the palette — the same lines, a related colour — giving the
 * "compartment" feel of painted Ndebele walls. All masks are mirror symmetric.
 * i and j are the block's distance (0..3) from the nearest horizontal/vertical edge.
 */
export const NDEBELE_BLOCK_MASKS: ((i: number, j: number) => boolean)[] = [
  () => false,
  () => false,
  (i, j) => (Math.floor(i / 2) + Math.floor(j / 2)) % 2 === 1,
  (i, j) => Math.min(i, j) % 2 === 1,
  (i, j) => i === 3 || j === 3,
  (i, j) => i >= 2 && j >= 2,
];
