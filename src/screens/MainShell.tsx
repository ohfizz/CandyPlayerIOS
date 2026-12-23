import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MiniPlayer } from '../components/MiniPlayer';
import { NowPlayingSheet } from '../components/NowPlayingSheet';
import { TabBar } from '../components/TabBar';
import { AmbientBackground } from '../glass/AmbientBackground';
import { usePlayer } from '../player/PlayerContext';
import { colors, layout } from '../theme';
import type { TabKey } from '../types';
import { FavoritesScreen } from './FavoritesScreen';
import { LibraryScreen } from './LibraryScreen';
import { PlaylistDetailScreen } from './PlaylistDetailScreen';
import { PlaylistsScreen } from './PlaylistsScreen';
import { SearchScreen } from './SearchScreen';

export function MainShell({ onImport }: { onImport: () => void }) {
  const insets = useSafeAreaInsets();
  const { currentTrack } = usePlayer();
  const [tab, setTab] = useState<TabKey>('library');
  const [nowPlaying, setNowPlaying] = useState(false);
  const [playlistId, setPlaylistId] = useState<string | null>(null);
  const [smart, setSmart] = useState<'recent' | 'most' | null>(null);

  const dockHeight =
    layout.tabBarHeight +
    (currentTrack ? layout.miniPlayerHeight + layout.dockGap : 0) +
    Math.max(insets.bottom, 10) +
    16;

  const detailOpen = playlistId != null || smart != null;

  const screen = useMemo(() => {
    if (detailOpen) {
      return (
        <PlaylistDetailScreen
          playlistId={playlistId ?? undefined}
          smart={smart ?? undefined}
          bottomInset={dockHeight}
          onBack={() => {
            setPlaylistId(null);
            setSmart(null);
          }}
        />
      );
    }
    if (tab === 'playlists') {
      return (
        <PlaylistsScreen
          bottomInset={dockHeight}
          onOpenPlaylist={setPlaylistId}
          onOpenSmart={setSmart}
        />
      );
    }
    if (tab === 'favorites') {
      return <FavoritesScreen bottomInset={dockHeight} />;
    }
    if (tab === 'search') {
      return (
        <SearchScreen
          bottomInset={dockHeight}
          onOpenPlaylist={(id) => {
            setTab('playlists');
            setPlaylistId(id);
          }}
        />
      );
    }
    return <LibraryScreen onImport={onImport} bottomInset={dockHeight} />;
  }, [detailOpen, dockHeight, onImport, playlistId, smart, tab]);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <AmbientBackground />
      <View style={styles.body}>{screen}</View>
      <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <MiniPlayer onOpen={() => setNowPlaying(true)} />
        <TabBar
          active={tab}
          onChange={(next) => {
            setPlaylistId(null);
            setSmart(null);
            setTab(next);
          }}
        />
      </View>
      <NowPlayingSheet visible={nowPlaying} onClose={() => setNowPlaying(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
  },
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    gap: layout.dockGap,
  },
});
