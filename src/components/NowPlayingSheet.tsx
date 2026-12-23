import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLibrary } from '../library/LibraryContext';
import { usePlayer } from '../player/PlayerContext';
import { colors, spacing } from '../theme';
import type { PlaybackSpeed } from '../types';
import { Scrubber } from './Scrubber';
import { TrackArtwork } from './TrackArtwork';

const SPEEDS: PlaybackSpeed[] = [0.75, 1, 1.25, 1.5, 2];

export function NowPlayingSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { isFavorite, toggleFavorite } = useLibrary();
  const {
    currentTrack,
    isPlaying,
    position,
    duration,
    shuffle,
    repeat,
    speed,
    queue,
    queueIndex,
    toggle,
    next,
    previous,
    seek,
    toggleShuffle,
    cycleRepeat,
    setSpeed,
    removeFromQueue,
    moveInQueue,
    clearQueue,
  } = usePlayer();

  if (!currentTrack) {
    return null;
  }

  const favorite = isFavorite(currentTrack.id);
  const repeatIcon = repeat === 'one' ? 'repeat' : 'repeat';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle={Platform.OS === 'ios' ? 'pageSheet' : 'fullScreen'}
      onRequestClose={onClose}
    >
      <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.topBar}>
          <Pressable onPress={onClose} style={styles.iconBtn} accessibilityLabel="Close now playing">
            <Ionicons name="chevron-down" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.kicker}>Now Playing</Text>
          <Pressable
            onPress={() => toggleFavorite(currentTrack.id)}
            style={styles.iconBtn}
            accessibilityLabel="Favorite"
          >
            <Ionicons
              name={favorite ? 'heart' : 'heart-outline'}
              size={22}
              color={favorite ? colors.player : colors.text}
            />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.artWrap}>
            <TrackArtwork seed={currentTrack.artworkSeed} size={280} radius={32} />
          </View>
          <Text style={styles.title}>{currentTrack.title}</Text>
          <Text style={styles.artist}>
            {currentTrack.artist} · {currentTrack.album}
          </Text>

          <Scrubber position={position} duration={duration} onSeek={seek} />

          <View style={styles.controls}>
            <Pressable
              onPress={() => {
                void Haptics.selectionAsync();
                toggleShuffle();
              }}
            >
              <Ionicons name="shuffle" size={22} color={shuffle ? colors.player : colors.muted} />
            </Pressable>
            <Pressable onPress={previous} style={styles.skip}>
              <Ionicons name="play-skip-back" size={26} color={colors.text} />
            </Pressable>
            <Pressable
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                toggle();
              }}
              style={styles.play}
            >
              <Ionicons name={isPlaying ? 'pause' : 'play'} size={30} color={colors.background} />
            </Pressable>
            <Pressable onPress={next} style={styles.skip}>
              <Ionicons name="play-skip-forward" size={26} color={colors.text} />
            </Pressable>
            <Pressable
              onPress={() => {
                void Haptics.selectionAsync();
                cycleRepeat();
              }}
            >
              <View>
                <Ionicons
                  name={repeatIcon}
                  size={22}
                  color={repeat === 'off' ? colors.muted : colors.player}
                />
                {repeat === 'one' ? <Text style={styles.repeatOne}>1</Text> : null}
              </View>
            </Pressable>
          </View>

          <View style={styles.speeds}>
            {SPEEDS.map((value) => (
              <Pressable
                key={value}
                onPress={() => setSpeed(value)}
                style={[styles.speedBtn, speed === value && styles.speedActive]}
              >
                <Text style={[styles.speedLabel, speed === value && styles.speedLabelActive]}>
                  {value}x
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.queueCard}>
            <View style={styles.queueHeader}>
              <Text style={styles.queueTitle}>Up Next</Text>
              <Pressable onPress={clearQueue}>
                <Text style={styles.clear}>Clear</Text>
              </Pressable>
            </View>
            {queue.map((track, index) => (
              <View key={`${track.id}-${index}`} style={styles.queueRow}>
                <Text style={[styles.queueIndex, index === queueIndex && styles.queueActive]}>
                  {index + 1}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.queueTrack, index === queueIndex && styles.queueActive]}
                    numberOfLines={1}
                  >
                    {track.title}
                  </Text>
                  <Text style={styles.queueArtist} numberOfLines={1}>
                    {track.artist}
                  </Text>
                </View>
                <Pressable
                  onPress={() => moveInQueue(index, Math.max(0, index - 1))}
                  hitSlop={6}
                >
                  <Ionicons name="chevron-up" size={16} color={colors.faint} />
                </Pressable>
                <Pressable
                  onPress={() => moveInQueue(index, Math.min(queue.length - 1, index + 1))}
                  hitSlop={6}
                >
                  <Ionicons name="chevron-down" size={16} color={colors.faint} />
                </Pressable>
                <Pressable onPress={() => removeFromQueue(index)} hitSlop={6}>
                  <Ionicons name="close" size={16} color={colors.muted} />
                </Pressable>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {
    color: colors.muted,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontSize: 12,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 32,
    gap: 14,
  },
  artWrap: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  artist: {
    color: colors.muted,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 6,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginTop: 4,
  },
  skip: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  play: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.player,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatOne: {
    position: 'absolute',
    right: -6,
    top: -4,
    color: colors.player,
    fontSize: 10,
    fontWeight: '800',
  },
  speeds: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  speedBtn: {
    minHeight: 36,
    paddingHorizontal: 10,
    flex: 1,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedActive: {
    backgroundColor: colors.player,
    borderColor: colors.player,
  },
  speedLabel: {
    color: colors.muted,
    fontWeight: '700',
    fontSize: 12,
  },
  speedLabelActive: {
    color: colors.background,
  },
  queueCard: {
    marginTop: 8,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  queueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  queueTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  clear: {
    color: colors.player,
    fontWeight: '700',
  },
  queueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  queueIndex: {
    width: 18,
    color: colors.faint,
    fontWeight: '700',
  },
  queueTrack: {
    color: colors.text,
    fontWeight: '700',
  },
  queueArtist: {
    color: colors.muted,
    fontSize: 12,
  },
  queueActive: {
    color: colors.player,
  },
});
