import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { TrackOptionsSheet } from '../components/TrackOptionsSheet';
import { TrackRow } from '../components/TrackRow';
import { GlassButton } from '../glass/LiquidGlass';
import { useLibrary } from '../library/LibraryContext';
import { usePlayer } from '../player/PlayerContext';
import { colors, spacing } from '../theme';
import type { Track } from '../types';

export function FavoritesScreen({ bottomInset }: { bottomInset: number }) {
  const { tracks, favoriteIds } = useLibrary();
  const { playTracks } = usePlayer();
  const [optionsTrack, setOptionsTrack] = useState<Track | null>(null);

  const favorites = useMemo(() => {
    const lookup = new Map(tracks.map((track) => [track.id, track]));
    return favoriteIds
      .map((id) => lookup.get(id))
      .filter((track): track is Track => Boolean(track));
  }, [favoriteIds, tracks]);

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Favorites</Text>
      <Text style={styles.subtitle}>Songs you heart stay collected here.</Text>
      {favorites.length > 0 ? (
        <GlassButton
          onPress={() => playTracks(favorites, undefined, true)}
          style={styles.shuffle}
        >
          <Text style={styles.shuffleLabel}>Shuffle All</Text>
        </GlassButton>
      ) : null}

      {favorites.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="heart-outline" size={36} color={colors.player} />
          <Text style={styles.emptyTitle}>No favorites yet</Text>
          <Text style={styles.emptyBody}>Tap the heart on any song to keep it close.</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: bottomInset }}
          renderItem={({ item }) => (
            <TrackRow track={item} collection={favorites} onMore={setOptionsTrack} />
          )}
        />
      )}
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
  },
  subtitle: {
    color: colors.muted,
    paddingHorizontal: spacing.lg,
    marginTop: 4,
    marginBottom: 12,
  },
  shuffle: {
    alignSelf: 'flex-start',
    marginLeft: spacing.lg,
    marginBottom: 8,
  },
  shuffleLabel: {
    color: colors.text,
    fontWeight: '800',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  emptyBody: {
    color: colors.muted,
    textAlign: 'center',
  },
});
