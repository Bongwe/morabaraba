export interface NdebelePalette {
  name: string;
  /**
   * Ordered so that colours next to each other in the list sit well together.
   * The generator walks this list in small steps, so neighbouring bands of the
   * artwork always share a related colour.
   */
  colours: string[];
}

export const NDEBELE_INK = '#141414';
export const NDEBELE_WHITE = '#F6F1E3';

export const NDEBELE_PALETTES: NdebelePalette[] = [
  { name: 'Classic',     colours: ['#F4C20D', '#E0301E', '#1B4FA0', '#2E9E4F', '#F28C28'] },
  { name: 'Sunrise',     colours: ['#FFD23F', '#F28C28', '#E4572E', '#C2185B', '#6A1B9A'] },
  { name: 'Sky & Earth', colours: ['#2E86DE', '#48C9B0', '#F4D03F', '#E67E22', '#C0392B'] },
  { name: 'Rose',        colours: ['#E85D9A', '#F7B32B', '#2A9DF4', '#6C3FB5', '#F25F5C'] },
  { name: 'Garden',      colours: ['#2D9F4E', '#9ACD32', '#F6C21C', '#1C6EB4', '#E94F37'] },
  { name: 'Ochre',       colours: ['#E9A23B', '#B5452E', '#2C5D8F', '#5AA9A0', '#F2D16B'] },
  { name: 'Lagoon',      colours: ['#0E7C86', '#3FB6D9', '#F5D547', '#F07C2A', '#D7263D'] },
];
