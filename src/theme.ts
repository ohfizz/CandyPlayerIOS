export const colors = {
  background: '#08080A',
  backgroundRaised: '#0E0E11',
  surface: '#141418',
  surfaceRaised: '#1B1B21',
  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.12)',
  candy: '#FFFFFF',
  player: '#FF4FA3',
  accent: '#E8EAEE',
  accentMuted: '#A1A6B3',
  silver: '#D1D5DB',
  highlight: 'rgba(255,255,255,0.07)',
  text: '#FFFFFF',
  muted: '#A1A6B3',
  faint: '#7A7E89',
  danger: '#FF6B8A',
  overlay: 'rgba(5, 5, 8, 0.72)',
} as const;

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radii = {
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const layout = {
  tabBarHeight: 56,
  miniPlayerHeight: 68,
  dockGap: 12,
  iosTabClearance: 74,
} as const;
