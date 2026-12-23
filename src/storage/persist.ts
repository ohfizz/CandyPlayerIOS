import AsyncStorage from '@react-native-async-storage/async-storage';

import type { LibrarySnapshot, Track } from '../types';
import { restorePlayableUri } from './files';

const STORAGE_KEY = 'candyplayer.library.v1';

export const EMPTY_SNAPSHOT: LibrarySnapshot = {
  tracks: [],
  playlists: [],
  favoriteIds: [],
  playCounts: {},
  recentlyPlayed: [],
  onboardingComplete: false,
};

export async function loadSnapshot(): Promise<LibrarySnapshot> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return EMPTY_SNAPSHOT;
    }
    const parsed = JSON.parse(raw) as Partial<LibrarySnapshot>;
    const tracks = Array.isArray(parsed.tracks) ? parsed.tracks : [];
    const restored: Track[] = [];

    for (const track of tracks) {
      const uri = await restorePlayableUri(track.id, track.fileName, track.uri);
      if (!uri) {
        continue;
      }
      restored.push({
        ...track,
        artist: track.artist || 'Unknown Artist',
        album: track.album || 'Unknown Album',
        duration: track.duration ?? 0,
        artworkSeed: track.artworkSeed || track.id,
        uri,
      });
    }

    return {
      tracks: restored,
      playlists: Array.isArray(parsed.playlists) ? parsed.playlists : [],
      favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : [],
      playCounts: parsed.playCounts ?? {},
      recentlyPlayed: Array.isArray(parsed.recentlyPlayed) ? parsed.recentlyPlayed : [],
      onboardingComplete: Boolean(parsed.onboardingComplete),
    };
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

export async function saveSnapshot(snapshot: LibrarySnapshot): Promise<void> {
  const serializable: LibrarySnapshot = {
    ...snapshot,
    tracks: snapshot.tracks.map((track) => ({
      ...track,
      uri: track.uri.startsWith('blob:') ? '' : track.uri,
    })),
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
}
