import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { SheetModal } from '../components/SheetModal';
import { TrackArtwork } from '../components/TrackArtwork';
import { GlassButton } from '../glass/LiquidGlass';
import { useLibrary } from '../library/LibraryContext';
import { colors, spacing } from '../theme';
import type { Track } from '../types';

export function PlaylistsScreen({
  bottomInset,
  onOpenPlaylist,
  onOpenSmart,
}: {
  bottomInset: number;
  onOpenPlaylist: (id: string) => void;
  onOpenSmart: (kind: 'recent' | 'most') => void;
}) {
  const { playlists, tracks, recentlyPlayed, playCounts, createPlaylist } = useLibrary();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');

  const recentTracks = useMemo(() => {
    const lookup = new Map(tracks.map((track) => [track.id, track]));
    return recentlyPlayed
      .map((id) => lookup.get(id))
      .filter((track): track is Track => Boolean(track));
  }, [recentlyPlayed, tracks]);

  const mostPlayed = useMemo(() => {
    return [...tracks]
      .filter((track) => (playCounts[track.id] ?? 0) > 0)
      .sort((a, b) => (playCounts[b.id] ?? 0) - (playCounts[a.id] ?? 0));
  }, [playCounts, tracks]);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Playlists</Text>
          <Text style={styles.subtitle}>Custom mixes and smart collections.</Text>
        </View>
        <GlassButton onPress={() => setCreating(true)}>
          <Text style={styles.newLabel}>New</Text>
        </GlassButton>
      </View>

      <FlatList
        data={playlists}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: bottomInset, gap: 12 }}
        ListHeaderComponent={
          <View style={styles.smartRow}>
            <SmartCard
              title="Recently Played"
              count={recentTracks.length}
              seed="smart-recent"
              paletteIndex={2}
              onPress={() => onOpenSmart('recent')}
            />
            <SmartCard
              title="Most Played"
              count={mostPlayed.length}
              seed="smart-most"
              paletteIndex={4}
              onPress={() => onOpenSmart('most')}
            />
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>Create a playlist to gather your favorite offline songs.</Text>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => onOpenPlaylist(item.id)}>
            <TrackArtwork seed={item.id} size={62} radius={16} paletteIndex={item.paletteIndex} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{item.name}</Text>
              <Text style={styles.rowMeta}>
                {item.trackIds.length} {item.trackIds.length === 1 ? 'song' : 'songs'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.faint} />
          </Pressable>
        )}
      />

      <SheetModal
        visible={creating}
        title="New playlist"
        onClose={() => setCreating(false)}
        actions={[
          {
            label: 'Create',
            onPress: () => {
              createPlaylist(name);
              setName('');
              setCreating(false);
            },
          },
          { label: 'Cancel', tone: 'secondary', onPress: () => setCreating(false) },
        ]}
      >
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Night Drive"
          placeholderTextColor={colors.faint}
          style={styles.input}
        />
      </SheetModal>
    </View>
  );
}

function SmartCard({
  title,
  count,
  seed,
  paletteIndex,
  onPress,
}: {
  title: string;
  count: number;
  seed: string;
  paletteIndex: number;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.smartCard}>
      <TrackArtwork seed={seed} size={72} radius={18} paletteIndex={paletteIndex} />
      <Text style={styles.smartTitle}>{title}</Text>
      <Text style={styles.smartMeta}>
        {count} {count === 1 ? 'song' : 'songs'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: spacing.md },
  header: {
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.muted,
    marginTop: 4,
  },
  newLabel: {
    color: colors.text,
    fontWeight: '800',
  },
  smartRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  smartCard: {
    flex: 1,
    gap: 8,
  },
  smartTitle: {
    color: colors.text,
    fontWeight: '800',
    fontSize: 15,
  },
  smartMeta: {
    color: colors.muted,
    fontSize: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  rowMeta: {
    color: colors.muted,
    marginTop: 3,
  },
  empty: {
    color: colors.muted,
    marginTop: 8,
  },
  input: {
    minHeight: 46,
    borderRadius: 14,
    paddingHorizontal: 12,
    color: colors.text,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
  },
});
