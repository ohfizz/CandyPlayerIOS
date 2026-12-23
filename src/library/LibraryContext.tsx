import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type { Track } from '../types';

type LibraryContextValue = {
  tracks: Track[];
  addTracks: (incoming: Track[]) => number;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

function trackKey(track: Track): string {
  return `${track.fileName}:${track.size ?? 'na'}`;
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [tracks, setTracks] = useState<Track[]>([]);

  const addTracks = useCallback((incoming: Track[]) => {
    if (incoming.length === 0) {
      return 0;
    }

    const seen = new Set(tracks.map(trackKey));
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
      setTracks((current) => [...current, ...unique]);
    }

    return unique.length;
  }, [tracks]);

  const value = useMemo(
    () => ({
      tracks,
      addTracks,
    }),
    [addTracks, tracks],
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
