export type RepeatMode = 'off' | 'all' | 'one';

export type PlaybackSpeed = 0.75 | 1 | 1.25 | 1.5 | 2;

export type LibraryFilter = 'all' | 'recent' | 'artists' | 'albums';

export type LibrarySort = 'title' | 'artist' | 'album' | 'recent' | 'duration';

export type ArtworkPalette = {
  from: string;
  via: string;
  to: string;
  accent: string;
  glow: string;
};

export type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  fileName: string;
  uri: string;
  format: string;
  size: number | null;
  duration: number;
  importedAt: number;
  artworkSeed: string;
  isDemo?: boolean;
};

export type Playlist = {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
  paletteIndex: number;
};

export type LibrarySnapshot = {
  tracks: Track[];
  playlists: Playlist[];
  favoriteIds: string[];
  playCounts: Record<string, number>;
  recentlyPlayed: string[];
  onboardingComplete: boolean;
};

export type ImportOutcome =
  | { status: 'cancelled' }
  | { status: 'empty'; message: string }
  | { status: 'imported'; tracks: Track[] }
  | { status: 'error'; message: string };

export type TabKey = 'library' | 'playlists' | 'favorites' | 'search';
