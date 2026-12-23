import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatDuration } from '../audio/formats';
import { useLibrary } from '../library/LibraryContext';
import { usePlayer } from '../player/PlayerContext';
import { colors, spacing } from '../theme';
import type { Track } from '../types';
import { Equalizer } from './Equalizer';
import { TrackArtwork } from './TrackArtwork';

type TrackRowProps = {
  track: Track;
  collection?: Track[];
  onMore?: (track: Track) => void;
};

export function TrackRow({ track, collection, onMore }: TrackRowProps) {
  const { isFavorite, toggleFavorite } = useLibrary();
  const { currentTrack, isPlaying, playTrack } = usePlayer();
  const active = currentTrack?.id === track.id;
  const favorite = isFavorite(track.id);

  return (
    <View style={[styles.row, active && styles.rowActive]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Play ${track.title}`}
        onPress={() => playTrack(track, collection)}
        style={styles.playTarget}
      >
        <View>
          <TrackArtwork seed={track.artworkSeed} size={50} radius={14} />
          {active ? (
            <View style={styles.eqBadge}>
              <Equalizer playing={isPlaying} size={12} color="#FFFFFF" />
            </View>
          ) : null}
        </View>
        <View style={styles.copy}>
          <Text style={[styles.title, active && styles.titleActive]} numberOfLines={1}>
            {track.title}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {track.artist} · {track.album}
          </Text>
        </View>
      </Pressable>
      <Text style={styles.duration}>{formatDuration(track.duration)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={favorite ? 'Remove favorite' : 'Add favorite'}
        hitSlop={8}
        onPress={() => toggleFavorite(track.id)}
        style={styles.iconHit}
      >
        <Ionicons
          name={favorite ? 'heart' : 'heart-outline'}
          size={18}
          color={favorite ? colors.player : colors.faint}
        />
      </Pressable>
      {onMore ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Track options"
          hitSlop={8}
          onPress={() => onMore(track)}
          style={styles.iconHit}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  rowActive: {
    backgroundColor: 'rgba(255,79,163,0.08)',
    borderRadius: 16,
  },
  playTarget: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  copy: {
    flex: 1,
    gap: 3,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  titleActive: {
    color: colors.playerBright,
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
  },
  eqBadge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    paddingHorizontal: 4,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(7,6,10,0.55)',
  },
  iconHit: {
    flexShrink: 0,
    width: 22,
    alignItems: 'center',
  },
  duration: {
    color: colors.faint,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    width: 36,
    flexShrink: 0,
    textAlign: 'right',
  },
});
