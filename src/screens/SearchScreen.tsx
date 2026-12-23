import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { TrackOptionsSheet } from '../components/TrackOptionsSheet';
import { TrackRow } from '../components/TrackRow';
import { GlassSurface } from '../glass/LiquidGlass';
import { useLibrary } from '../library/LibraryContext';
import { colors, spacing } from '../theme';
import type { Track } from '../types';

export function SearchScreen({
  bottomInset,
  onOpenPlaylist,
}: {
  bottomInset: number;
  onOpenPlaylist: (id: string) => void;
}) {
  const { tracks, playlists } = useLibrary();
  const [query, setQuery] = useState('');
  const [optionsTrack, setOptionsTrack] = useState<Track | null>(null);
  const needle = query.trim().toLowerCase();

  const songHits = useMemo(() => {
    if (!needle) return tracks;
    return tracks.filter((track) =>
      [track.title, track.artist, track.album, track.fileName].some((value) =>
        value.toLowerCase().includes(needle),
      ),
    );
  }, [needle, tracks]);

  const playlistHits = useMemo(() => {
    if (!needle) return playlists;
    return playlists.filter((playlist) => playlist.name.toLowerCase().includes(needle));
  }, [needle, playlists]);

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Search</Text>
      <GlassSurface style={styles.searchBar}>
        <View style={styles.searchInner}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Songs, artists, albums, playlists"
            placeholderTextColor={colors.faint}
            style={styles.input}
            autoCorrect={false}
          />
        </View>
      </GlassSurface>

      <FlatList
        data={songHits}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: bottomInset }}
        ListHeaderComponent={
          <View style={{ gap: 10, marginBottom: 8 }}>
            {playlistHits.length > 0 ? (
              <View style={{ gap: 8 }}>
                <Text style={styles.section}>Playlists</Text>
                {playlistHits.map((playlist) => (
                  <Pressable
                    key={playlist.id}
                    onPress={() => onOpenPlaylist(playlist.id)}
                    style={styles.playlistHit}
                  >
                    <Ionicons name="albums" size={16} color={colors.playerBright} />
                    <Text style={styles.playlistName}>{playlist.name}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <Text style={styles.section}>Songs</Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            {needle ? 'No matches in your offline library.' : 'Your library is empty.'}
          </Text>
        }
        renderItem={({ item }) => (
          <TrackRow track={item} collection={songHits} onMore={setOptionsTrack} />
        )}
      />
      <TrackOptionsSheet track={optionsTrack} onClose={() => setOptionsTrack(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: spacing.md },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    paddingHorizontal: spacing.lg,
    marginBottom: 12,
  },
  searchBar: {
    marginHorizontal: spacing.lg,
    marginBottom: 14,
    borderRadius: 18,
  },
  searchInner: {
    minHeight: 48,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
  },
  section: {
    color: colors.faint,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  playlistHit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  playlistName: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 16,
  },
  empty: {
    color: colors.muted,
    marginTop: 12,
  },
});
