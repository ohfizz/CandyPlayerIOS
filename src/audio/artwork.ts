import type { ArtworkPalette } from '../types';

export const CANDY_PALETTES: ArtworkPalette[] = [
  { from: '#FF4FA3', via: '#8B5CFF', to: '#1A0B24', accent: '#FFD1EA', glow: '#FF6FB5' },
  { from: '#FF8A5B', via: '#FF4FA3', to: '#2A1020', accent: '#FFE0C8', glow: '#FF9A6B' },
  { from: '#7AF0D2', via: '#4F7CFF', to: '#101428', accent: '#D9FFF4', glow: '#7AF0D2' },
  { from: '#FFD36A', via: '#FF5FA2', to: '#241018', accent: '#FFF1C9', glow: '#FFD36A' },
  { from: '#C084FC', via: '#FF4FA3', to: '#160E28', accent: '#F3E0FF', glow: '#C084FC' },
  { from: '#5EEAD4', via: '#818CF8', to: '#0E1424', accent: '#D1FAF4', glow: '#5EEAD4' },
  { from: '#FB7185', via: '#F472B6', to: '#1C0C16', accent: '#FFE4EA', glow: '#FB7185' },
  { from: '#F0ABFC', via: '#67E8F9', to: '#12101F', accent: '#FCE7FF', glow: '#F0ABFC' },
];

export function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function paletteFromSeed(seed: string): ArtworkPalette {
  return CANDY_PALETTES[hashString(seed) % CANDY_PALETTES.length];
}

export function paletteFromIndex(index: number): ArtworkPalette {
  const safe = Math.abs(index) % CANDY_PALETTES.length;
  return CANDY_PALETTES[safe];
}

export function meshOffsets(seed: string): { x: number; y: number; size: number }[] {
  const hash = hashString(seed);
  return [0, 1, 2].map((index) => {
    const mixed = hashString(`${seed}:${index}:${hash}`);
    return {
      x: 8 + (mixed % 62),
      y: 6 + ((mixed >> 5) % 64),
      size: 38 + ((mixed >> 11) % 36),
    };
  });
}
