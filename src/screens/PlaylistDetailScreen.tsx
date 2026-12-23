import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { SheetModal } from '../components/SheetModal';
import { TrackArtwork } from '../components/TrackArtwork';
import { TrackOptionsSheet } from '../components/TrackOptionsSheet';
import { TrackRow } from '../components/TrackRow';
import { GlassButton } from '../glass/LiquidGlass';
import { useLibrary } from '../library/LibraryContext';
import { usePlayer } from '../player/PlayerContext';
import { colors, spacing } from '../theme';
import type { Track } from '../types';

export function PlaylistDetailScreen({
  playlistId,
  smart,
  bottomInset,
  onBack,
}: {
  playlistId?: string;
  smart?: 'recent' | 'most';
  bottomInset: number;
  onBack: () => void;
}) {
  const {
    tracks,
    playlists,
    recentlyPlayed,
    playCounts,
    renamePlaylist,
    deletePlaylist,
    removeTrackFromPlaylist,
  } = useLibrary();
  const { playTracks } = usePlayer();
  const [optionsTrack, setOptionsTrack] = useState<Track | null>(null);
  const [renaming, setRenaming] = useState(false);
  const playlist = playlists.find((item) => item.id === playlistId);
  const [name, setName] = useState(playlist?.name ?? '');

  const collection = useMemo(() => {
    const lookup = new Map(tracks.map((track) => [track.id, track]));
    if (smart === 'recent') {
      return recentlyPlayed
        .map((id) => lookup.get(id))
        .filter((track): track is Track => Boolean(track));
    }
    if (smart === 'most') {
      return [...tracks]
        .filter((track) => (playCounts[track.id] ?? 0) > 0)
        .sort((a, b) => (playCounts[b.id] ?? 0) - (playCounts[a.id] ?? 0));
    }
    return (playlist?.trackIds ?? [])
      .map((id) => lookup.get(id))
      .filter((track): track is Track => Boolean(track));
  }, [playCounts, playlist?.trackIds, recentlyPlayed, smart, tracks]);

  const title =
    smart === 'recent' ? 'Recently Played' : smart === 'most' ? 'Most Played' : playlist?.name ?? 'Playlist';

  return (
    <View style={styles.root}>
      <Pressable onPress={onBack} style={styles.back}>
        <Ionicons name="chevron-back" size={20} color={colors.text} />
        <Text style={styles.backLabel}>Playlists</Text>
      </Pressable>

      <View style={styles.hero}>
        <TrackArtwork
          seed={playlist?.id ?? smart ?? 'playlist'}
          size={148}
          radius={28}
          paletteIndex={playlist?.paletteIndex ?? (smart === 'most' ? 4 : 2)}
        />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.meta}>
          {collection.length} {collection.length === 1 ? 'song' : 'songs'}
        </Text>
        <View style={styles.actions}>
          <GlassButton onPress={() => playTracks(collection, collection[0]?.id, false)}>
            <Text style={styles.actionLabel}>Play</Text>
          </GlassButton>
          <GlassButton onPress={() => playTracks(collection, undefined, true)}>
            <Text style={styles.actionLabel}>Shuffle</Text>
          </GlassButton>
        </View>
        {playlist ? (
          <View style={styles.manage}>
            <Pressable onPress={() => { setName(playlist.name); setRenaming(true); }}>
              <Text style={styles.manageLabel}>Rename</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                deletePlaylist(playlist.id);
                onBack();
              }}
            >
              <Text style={[styles.manageLabel, { color: colors.danger }]}>Delete</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <FlatList
        data={collection}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: bottomInset }}
        ListEmptyComponent={<Text style={styles.empty}>This collection is empty.</Text>}
        renderItem={({ item }) => (
          <View>
            <TrackRow track={item} collection={collection} onMore={setOptionsTrack} />
            {playlist ? (
              <Pressable
                onPress={() => removeTrackFromPlaylist(playlist.id, item.id)}
                style={styles.remove}
              >
                <Text style={styles.removeLabel}>Remove from playlist</Text>
              </Pressable>
            ) : null}
          </View>
        )}
      />

      <TrackOptionsSheet track={optionsTrack} onClose={() => setOptionsTrack(null)} />
      <SheetModal
        visible={renaming}
        title="Rename playlist"
        onClose={() => setRenaming(false)}
        actions={[
          {
            label: 'Save',
            onPress: () => {
              if (playlist) renamePlaylist(playlist.id, name);
              setRenaming(false);
            },
          },
          { label: 'Cancel', tone: 'secondary', onPress: () => setRenaming(false) },
        ]}
      >
        <TextInput
          value={name}
          onChangeText={setName}
          placeholderTextColor={colors.faint}
          style={styles.input}
        />
      </SheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: spacing.sm },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.lg,
    marginBottom: 8,
  },
  backLabel: {
    color: colors.text,
    fontWeight: '700',
  },
  hero: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: 12,
    gap: 8,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
  },
  meta: {
    color: colors.muted,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  actionLabel: {
    color: colors.text,
    fontWeight: '800',
  },
  manage: {
    flexDirection: 'row',
    gap: 18,
  },
  manageLabel: {
    color: colors.playerBright,
    fontWeight: '700',
  },
  empty: {
    color: colors.muted,
    textAlign: 'center',
    marginTop: 20,
  },
  remove: {
    alignSelf: 'flex-end',
    marginBottom: 4,
  },
  removeLabel: {
    color: colors.faint,
    fontSize: 12,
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
