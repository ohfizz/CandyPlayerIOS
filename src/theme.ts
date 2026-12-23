export const colors = {
  background: '#07060A',
  backgroundRaised: '#0D0B12',
  surface: '#14121A',
  surfaceRaised: '#1B1824',
  border: 'rgba(255,255,255,0.08)',
  candy: '#FFFFFF',
  player: '#FF4FA3',
  playerSoft: 'rgba(255, 79, 163, 0.16)',
  playerGlow: 'rgba(255, 79, 163, 0.38)',
  playerBright: '#FF6FB5',
  plum: '#8B5CFF',
  plumSoft: 'rgba(139, 92, 255, 0.22)',
  text: '#FFFFFF',
  muted: '#B4AFC0',
  faint: '#7A7488',
  danger: '#FF6B8A',
  overlay: 'rgba(5, 4, 8, 0.62)',
  glassTint: 'rgba(16, 12, 22, 0.42)',
  glassTintStrong: 'rgba(12, 10, 18, 0.62)',
  hairline: 'rgba(255,255,255,0.28)',
  rim: 'rgba(255, 111, 181, 0.22)',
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
  tabBarHeight: 68,
  miniPlayerHeight: 68,
  dockGap: 10,
} as const;
