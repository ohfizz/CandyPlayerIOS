import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { createDemoTracks } from '../audio/demoTracks';
import { createId } from '../audio/formats';
import { deletePersistedAudio } from '../storage/files';
import { EMPTY_SNAPSHOT, loadSnapshot, saveSnapshot } from '../storage/persist';
import type { LibrarySnapshot, Playlist, Track } from '../types';

type LibraryContextValue = {
  hydrated: boolean;
  tracks: Track[];
  playlists: Playlist[];
  favoriteIds: string[];
  playCounts: Record<string, number>;
  recentlyPlayed: string[];
  onboardingComplete: boolean;
  addTracks: (incoming: Track[]) => number;
  updateTrack: (id: string, patch: Partial<Pick<Track, 'title' | 'artist' | 'album' | 'duration'>>) => void;
  removeTrack: (id: string) => void;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  recordPlay: (id: string) => void;
  createPlaylist: (name: string) => Playlist;
  renamePlaylist: (id: string, name: string) => void;
  deletePlaylist: (id: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  loadDemoLibrary: () => Promise<number>;
  completeOnboarding: () => void;
  trackById: (id: string) => Track | undefined;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

function trackKey(track: Track): string {
  return `${track.fileName}:${track.size ?? 'na'}:${track.title}`;
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<LibrarySnapshot>(EMPTY_SNAPSHOT);
  const [hydrated, setHydrated] = useState(false);
  const snapshotRef = useRef(snapshot);

  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

  useEffect(() => {
    let cancelled = false;
    void loadSnapshot().then((loaded) => {
      if (!cancelled) {
        setSnapshot(loaded);
        setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    void saveSnapshot(snapshot);
  }, [hydrated, snapshot]);

  const addTracks = useCallback((incoming: Track[]) => {
    if (incoming.length === 0) {
      return 0;
    }

    const current = snapshotRef.current.tracks;
    const seen = new Set(current.map(trackKey));
    const unique: Track[] = [];

    for (const track of incoming) {
      const key = trackKey(track);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      unique.push(track);
    }

    if (unique.length > 0) {
      setSnapshot((prev) => ({
        ...prev,
        tracks: [...prev.tracks, ...unique],
        onboardingComplete: true,
      }));
    }

    return unique.length;
  }, []);

  const updateTrack = useCallback(
    (id: string, patch: Partial<Pick<Track, 'title' | 'artist' | 'album' | 'duration'>>) => {
      setSnapshot((prev) => ({
        ...prev,
        tracks: prev.tracks.map((track) => (track.id === id ? { ...track, ...patch } : track)),
      }));
    },
    [],
  );

  const removeTrack = useCallback((id: string) => {
    const track = snapshotRef.current.tracks.find((item) => item.id === id);
    if (track) {
      void deletePersistedAudio(track.id, track.uri);
    }
    setSnapshot((prev) => ({
      ...prev,
      tracks: prev.tracks.filter((item) => item.id !== id),
      favoriteIds: prev.favoriteIds.filter((item) => item !== id),
      recentlyPlayed: prev.recentlyPlayed.filter((item) => item !== id),
      playlists: prev.playlists.map((playlist) => ({
        ...playlist,
        trackIds: playlist.trackIds.filter((trackId) => trackId !== id),
      })),
    }));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setSnapshot((prev) => {
      const exists = prev.favoriteIds.includes(id);
      return {
        ...prev,
        favoriteIds: exists
          ? prev.favoriteIds.filter((item) => item !== id)
          : [id, ...prev.favoriteIds],
      };
    });
  }, []);

  const isFavorite = useCallback(
    (id: string) => snapshot.favoriteIds.includes(id),
    [snapshot.favoriteIds],
  );

  const recordPlay = useCallback((id: string) => {
    setSnapshot((prev) => ({
      ...prev,
      playCounts: {
        ...prev.playCounts,
        [id]: (prev.playCounts[id] ?? 0) + 1,
      },
      recentlyPlayed: [id, ...prev.recentlyPlayed.filter((item) => item !== id)].slice(0, 40),
    }));
  }, []);

  const createPlaylist = useCallback((name: string) => {
    const playlist: Playlist = {
      id: createId('pl'),
      name: name.trim() || 'New Playlist',
      trackIds: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      paletteIndex: snapshotRef.current.playlists.length,
    };
    setSnapshot((prev) => ({
      ...prev,
      playlists: [playlist, ...prev.playlists],
    }));
    return playlist;
  }, []);

  const renamePlaylist = useCallback((id: string, name: string) => {
    setSnapshot((prev) => ({
      ...prev,
      playlists: prev.playlists.map((playlist) =>
        playlist.id === id
          ? { ...playlist, name: name.trim() || playlist.name, updatedAt: Date.now() }
          : playlist,
      ),
    }));
  }, []);

  const deletePlaylist = useCallback((id: string) => {
    setSnapshot((prev) => ({
      ...prev,
      playlists: prev.playlists.filter((playlist) => playlist.id !== id),
    }));
  }, []);

  const addTrackToPlaylist = useCallback((playlistId: string, trackId: string) => {
    setSnapshot((prev) => ({
      ...prev,
      playlists: prev.playlists.map((playlist) => {
        if (playlist.id !== playlistId || playlist.trackIds.includes(trackId)) {
          return playlist;
        }
        return {
          ...playlist,
          trackIds: [...playlist.trackIds, trackId],
          updatedAt: Date.now(),
        };
      }),
    }));
  }, []);

  const removeTrackFromPlaylist = useCallback((playlistId: string, trackId: string) => {
    setSnapshot((prev) => ({
      ...prev,
      playlists: prev.playlists.map((playlist) =>
        playlist.id === playlistId
          ? {
              ...playlist,
              trackIds: playlist.trackIds.filter((id) => id !== trackId),
              updatedAt: Date.now(),
            }
          : playlist,
      ),
    }));
  }, []);

  const loadDemoLibrary = useCallback(async () => {
    const existing = snapshotRef.current.tracks.filter((track) => track.isDemo);
    if (existing.length >= 3) {
      return 0;
    }
    const demos = await createDemoTracks();
    return addTracks(demos);
  }, [addTracks]);

  const completeOnboarding = useCallback(() => {
    setSnapshot((prev) => ({ ...prev, onboardingComplete: true }));
  }, []);

  const trackById = useCallback(
    (id: string) => snapshot.tracks.find((track) => track.id === id),
    [snapshot.tracks],
  );

  const value = useMemo(
    () => ({
      hydrated,
      tracks: snapshot.tracks,
      playlists: snapshot.playlists,
      favoriteIds: snapshot.favoriteIds,
      playCounts: snapshot.playCounts,
      recentlyPlayed: snapshot.recentlyPlayed,
      onboardingComplete: snapshot.onboardingComplete,
      addTracks,
      updateTrack,
      removeTrack,
      toggleFavorite,
      isFavorite,
      recordPlay,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      loadDemoLibrary,
      completeOnboarding,
      trackById,
    }),
    [
      addTracks,
      addTrackToPlaylist,
      completeOnboarding,
      createPlaylist,
      deletePlaylist,
      hydrated,
      isFavorite,
      loadDemoLibrary,
      recordPlay,
      removeTrack,
      removeTrackFromPlaylist,
      renamePlaylist,
      snapshot,
      toggleFavorite,
      trackById,
      updateTrack,
    ],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary(): LibraryContextValue {
  const value = useContext(LibraryContext);
  if (!value) {
    throw new Error('useLibrary must be used within LibraryProvider');
  }
  return value;
}
