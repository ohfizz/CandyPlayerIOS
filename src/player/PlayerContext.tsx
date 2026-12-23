import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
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

import { useLibrary } from '../library/LibraryContext';
import type { PlaybackSpeed, RepeatMode, Track } from '../types';

type PlayerContextValue = {
  currentTrack: Track | null;
  queue: Track[];
  queueIndex: number;
  isPlaying: boolean;
  position: number;
  duration: number;
  shuffle: boolean;
  repeat: RepeatMode;
  speed: PlaybackSpeed;
  playTracks: (tracks: Track[], startId?: string, shuffle?: boolean) => void;
  playTrack: (track: Track, collection?: Track[]) => void;
  toggle: () => void;
  pause: () => void;
  resume: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  playNext: (track: Track) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  moveInQueue: (from: number, to: number) => void;
  clearQueue: () => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

const SPEEDS: PlaybackSpeed[] = [0.75, 1, 1.25, 1.5, 2];

function shuffleTracks(tracks: Track[], keepFirstId?: string): Track[] {
  const copy = [...tracks];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (keepFirstId) {
    const index = copy.findIndex((track) => track.id === keepFirstId);
    if (index > 0) {
      const [picked] = copy.splice(index, 1);
      copy.unshift(picked);
    }
  }
  return copy;
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { trackById, recordPlay, updateTrack } = useLibrary();
  const playerRef = useRef<AudioPlayer | null>(null);
  const finishingRef = useRef(false);
  const [queue, setQueue] = useState<Track[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('off');
  const [speed, setSpeedState] = useState<PlaybackSpeed>(1);
  const queueRef = useRef(queue);
  const indexRef = useRef(queueIndex);
  const repeatRef = useRef(repeat);
  const speedRef = useRef(speed);
  const finishHandlerRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    queueRef.current = queue;
    indexRef.current = queueIndex;
    repeatRef.current = repeat;
    speedRef.current = speed;
  }, [queue, queueIndex, repeat, speed]);

  const resolvedQueue = queue.map((track) => trackById(track.id) ?? track);
  const currentTrack = resolvedQueue[queueIndex] ?? null;

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    });

    const player = createAudioPlayer(null, { updateInterval: 120 });
    player.shouldCorrectPitch = true;
    playerRef.current = player;

    const subscription = player.addListener('playbackStatusUpdate', (status) => {
      setIsPlaying(status.playing);
      setPosition(status.currentTime || 0);
      if (status.duration > 0) {
        setDuration(status.duration);
        const track = queueRef.current[indexRef.current];
        if (track && Math.abs((track.duration || 0) - status.duration) > 0.4) {
          updateTrack(track.id, { duration: status.duration });
        }
      }
      if (status.didJustFinish && !finishingRef.current) {
        finishingRef.current = true;
        finishHandlerRef.current();
        setTimeout(() => {
          finishingRef.current = false;
        }, 250);
      }
    });

    return () => {
      subscription.remove();
      player.remove();
      playerRef.current = null;
    };
  }, [updateTrack]);

  const loadAndPlay = useCallback(
    (track: Track, startAt = 0) => {
      const player = playerRef.current;
      if (!player) {
        return;
      }
      player.replace({ uri: track.uri, name: track.title });
      player.setPlaybackRate(speedRef.current, 'high');
      player.shouldCorrectPitch = true;
      if (startAt > 0) {
        void player.seekTo(startAt);
      }
      player.play();
      player.setActiveForLockScreen(true, {
        title: track.title,
        artist: track.artist,
        albumTitle: track.album,
      });
      setDuration(track.duration || 0);
      setPosition(startAt);
      recordPlay(track.id);
    },
    [recordPlay],
  );

  const playAt = useCallback(
    (nextQueue: Track[], index: number) => {
      const track = nextQueue[index];
      if (!track) {
        return;
      }
      setQueue(nextQueue);
      setQueueIndex(index);
      loadAndPlay(track);
    },
    [loadAndPlay],
  );

  const handleTrackFinished = useCallback(() => {
    const currentQueue = queueRef.current;
    const index = indexRef.current;
    const mode = repeatRef.current;
    const player = playerRef.current;

    if (mode === 'one') {
      const track = currentQueue[index];
      if (track && player) {
        void player.seekTo(0).then(() => player.play());
      }
      return;
    }

    const nextIndex = index + 1;
    if (nextIndex < currentQueue.length) {
      playAt(currentQueue, nextIndex);
      return;
    }

    if (mode === 'all' && currentQueue.length > 0) {
      playAt(currentQueue, 0);
      return;
    }

    player?.pause();
    setIsPlaying(false);
  }, [playAt]);

  useEffect(() => {
    finishHandlerRef.current = handleTrackFinished;
  }, [handleTrackFinished]);

  const playTracks = useCallback(
    (tracks: Track[], startId?: string, shouldShuffle = false) => {
      if (tracks.length === 0) {
        return;
      }
      const start = startId ?? tracks[0].id;
      const ordered = shouldShuffle ? shuffleTracks(tracks, start) : tracks;
      const index = Math.max(
        0,
        ordered.findIndex((track) => track.id === start),
      );
      if (shouldShuffle) {
        setShuffle(true);
      }
      playAt(ordered, index);
    },
    [playAt],
  );

  const playTrack = useCallback(
    (track: Track, collection?: Track[]) => {
      const source = collection && collection.length > 0 ? collection : [track];
      playTracks(source, track.id, shuffle);
    },
    [playTracks, shuffle],
  );

  const toggle = useCallback(() => {
    const player = playerRef.current;
    if (!player || !currentTrack) {
      return;
    }
    if (player.playing) {
      player.pause();
    } else {
      player.play();
    }
  }, [currentTrack]);

  const pause = useCallback(() => {
    playerRef.current?.pause();
  }, []);

  const resume = useCallback(() => {
    if (currentTrack) {
      playerRef.current?.play();
    }
  }, [currentTrack]);

  const next = useCallback(() => {
    const currentQueue = queueRef.current;
    if (currentQueue.length === 0) {
      return;
    }
    const nextIndex = indexRef.current + 1;
    if (nextIndex < currentQueue.length) {
      playAt(currentQueue, nextIndex);
      return;
    }
    if (repeatRef.current === 'all') {
      playAt(currentQueue, 0);
    }
  }, [playAt]);

  const previous = useCallback(() => {
    const player = playerRef.current;
    if (!player) {
      return;
    }
    if ((player.currentTime || 0) > 3) {
      void player.seekTo(0);
      setPosition(0);
      return;
    }
    const currentQueue = queueRef.current;
    const prevIndex = indexRef.current - 1;
    if (prevIndex >= 0) {
      playAt(currentQueue, prevIndex);
      return;
    }
    if (repeatRef.current === 'all' && currentQueue.length > 0) {
      playAt(currentQueue, currentQueue.length - 1);
      return;
    }
    void player.seekTo(0);
  }, [playAt]);

  const seek = useCallback((seconds: number) => {
    const player = playerRef.current;
    if (!player) {
      return;
    }
    const clamped = Math.max(0, Math.min(seconds, player.duration || seconds));
    void player.seekTo(clamped);
    setPosition(clamped);
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((current) => {
      const nextValue = !current;
      const active = queueRef.current[indexRef.current];
      if (nextValue && queueRef.current.length > 1 && active) {
        const shuffled = shuffleTracks(queueRef.current, active.id);
        setQueue(shuffled);
        setQueueIndex(0);
      }
      return nextValue;
    });
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeat((current) => (current === 'off' ? 'all' : current === 'all' ? 'one' : 'off'));
  }, []);

  const setSpeed = useCallback((nextSpeed: PlaybackSpeed) => {
    if (!SPEEDS.includes(nextSpeed)) {
      return;
    }
    setSpeedState(nextSpeed);
    playerRef.current?.setPlaybackRate(nextSpeed, 'high');
  }, []);

  const playNext = useCallback((track: Track) => {
    setQueue((current) => {
      if (current.length === 0) {
        return [track];
      }
      const nextQueue = [...current];
      nextQueue.splice(indexRef.current + 1, 0, track);
      return nextQueue;
    });
    if (queueRef.current.length === 0) {
      setQueueIndex(0);
      loadAndPlay(track);
    }
  }, [loadAndPlay]);

  const addToQueue = useCallback((track: Track) => {
    setQueue((current) => {
      if (current.length === 0) {
        return [track];
      }
      return [...current, track];
    });
    if (queueRef.current.length === 0) {
      setQueueIndex(0);
      loadAndPlay(track);
    }
  }, [loadAndPlay]);

  const removeFromQueue = useCallback(
    (index: number) => {
      setQueue((current) => {
        if (index < 0 || index >= current.length) {
          return current;
        }
        const nextQueue = current.filter((_, itemIndex) => itemIndex !== index);
        if (nextQueue.length === 0) {
          playerRef.current?.pause();
          setQueueIndex(0);
          setIsPlaying(false);
          return [];
        }
        if (index < indexRef.current) {
          setQueueIndex(indexRef.current - 1);
        } else if (index === indexRef.current) {
          const nextIndex = Math.min(index, nextQueue.length - 1);
          setQueueIndex(nextIndex);
          loadAndPlay(nextQueue[nextIndex]);
        }
        return nextQueue;
      });
    },
    [loadAndPlay],
  );

  const moveInQueue = useCallback((from: number, to: number) => {
    setQueue((current) => {
      if (
        from < 0 ||
        to < 0 ||
        from >= current.length ||
        to >= current.length ||
        from === to
      ) {
        return current;
      }
      const nextQueue = [...current];
      const [moved] = nextQueue.splice(from, 1);
      nextQueue.splice(to, 0, moved);
      const activeId = current[indexRef.current]?.id;
      const nextIndex = nextQueue.findIndex((track) => track.id === activeId);
      if (nextIndex >= 0) {
        setQueueIndex(nextIndex);
      }
      return nextQueue;
    });
  }, []);

  const clearQueue = useCallback(() => {
    const active = queueRef.current[indexRef.current];
    if (!active) {
      setQueue([]);
      return;
    }
    setQueue([active]);
    setQueueIndex(0);
  }, []);

  const value = useMemo(
    () => ({
      currentTrack,
      queue: resolvedQueue,
      queueIndex,
      isPlaying,
      position,
      duration: duration || currentTrack?.duration || 0,
      shuffle,
      repeat,
      speed,
      playTracks,
      playTrack,
      toggle,
      pause,
      resume,
      next,
      previous,
      seek,
      toggleShuffle,
      cycleRepeat,
      setSpeed,
      playNext,
      addToQueue,
      removeFromQueue,
      moveInQueue,
      clearQueue,
    }),
    [
      addToQueue,
      clearQueue,
      currentTrack,
      cycleRepeat,
      duration,
      isPlaying,
      moveInQueue,
      next,
      pause,
      playNext,
      playTrack,
      playTracks,
      position,
      previous,
      resolvedQueue,
      queueIndex,
      removeFromQueue,
      repeat,
      resume,
      seek,
      setSpeed,
      shuffle,
      speed,
      toggle,
      toggleShuffle,
    ],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const value = useContext(PlayerContext);
  if (!value) {
    throw new Error('usePlayer must be used within PlayerProvider');
  }
  return value;
}
