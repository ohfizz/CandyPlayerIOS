import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GlassSurface } from '../glass/LiquidGlass';
import { usePlayer } from '../player/PlayerContext';
import { colors, layout } from '../theme';
import { Equalizer } from './Equalizer';
import { TrackArtwork } from './TrackArtwork';

export function MiniPlayer({ onOpen }: { onOpen: () => void }) {
  const { currentTrack, isPlaying, position, duration, toggle, next } = usePlayer();

  if (!currentTrack) {
    return null;
  }

  const progress = duration > 0 ? Math.max(0, Math.min(1, position / duration)) : 0;

  return (
    <GlassSurface interactive style={styles.shell}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open now playing"
          onPress={() => {
            void Haptics.selectionAsync();
            onOpen();
          }}
          style={styles.openTarget}
        >
          <TrackArtwork seed={currentTrack.artworkSeed} size={46} radius={13} />
          <View style={styles.copy}>
            <Text style={styles.title} numberOfLines={1}>
              {currentTrack.title}
            </Text>
            <Text style={styles.artist} numberOfLines={1}>
              {currentTrack.artist}
            </Text>
          </View>
          <Equalizer playing={isPlaying} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
          hitSlop={8}
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            toggle();
          }}
          style={styles.iconBtn}
        >
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={20} color={colors.text} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next track"
          hitSlop={8}
          onPress={() => {
            void Haptics.selectionAsync();
            next();
          }}
          style={styles.iconBtn}
        >
          <Ionicons name="play-skip-forward" size={18} color={colors.text} />
        </Pressable>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  shell: {
    height: layout.miniPlayerHeight,
    borderRadius: 24,
    marginHorizontal: 14,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingBottom: 4,
  },
  openTarget: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  artist: {
    color: colors.muted,
    fontSize: 12,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  progressTrack: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 7,
    height: 3,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.player,
  },
});
