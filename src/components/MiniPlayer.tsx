import { Ionicons } from '@expo/vector-icons';
import { GlassView } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { canUseLiquidGlass } from '../glass/canUseLiquidGlass';
import { useNowPlayingUi } from '../player/NowPlayingUi';
import { usePlayer } from '../player/PlayerContext';
import { colors, layout } from '../theme';
import { Equalizer } from './Equalizer';
import { TrackArtwork } from './TrackArtwork';

export function MiniPlayer() {
  const { open } = useNowPlayingUi();
  const { currentTrack, isPlaying, position, duration, toggle, next } = usePlayer();
  const nativeGlass = canUseLiquidGlass();

  if (!currentTrack) {
    return null;
  }

  const progress = duration > 0 ? Math.max(0, Math.min(1, position / duration)) : 0;

  const body = (
    <>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open now playing"
          onPress={() => {
            void Haptics.selectionAsync();
            open();
          }}
          style={styles.openTarget}
        >
          <TrackArtwork seed={currentTrack.artworkSeed} size={44} radius={12} />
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
    </>
  );

  if (nativeGlass) {
    return (
      <GlassView style={styles.shell} glassEffectStyle="regular" colorScheme="dark" isInteractive>
        {body}
      </GlassView>
    );
  }

  return <View style={[styles.shell, styles.solid]}>{body}</View>;
}

const styles = StyleSheet.create({
  shell: {
    height: layout.miniPlayerHeight,
    borderRadius: 20,
    marginHorizontal: 14,
    overflow: 'hidden',
  },
  solid: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 12,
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
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.player,
  },
});
