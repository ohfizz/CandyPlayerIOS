import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { formatDuration } from '../audio/formats';
import { colors } from '../theme';

type ScrubberProps = {
  position: number;
  duration: number;
  onSeek: (seconds: number) => void;
  compact?: boolean;
};

export function Scrubber({ position, duration, onSeek, compact = false }: ScrubberProps) {
  const widthRef = useRef(1);
  const [dragging, setDragging] = useState<number | null>(null);
  const shown = dragging ?? position;
  const progress = duration > 0 ? Math.max(0, Math.min(1, shown / duration)) : 0;

  const ratioFromX = (locationX: number) =>
    Math.max(0, Math.min(1, locationX / Math.max(widthRef.current, 1)));

  return (
    <View style={styles.wrap}>
      <View
        onLayout={(event) => {
          widthRef.current = event.nativeEvent.layout.width;
        }}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={(event) => {
          setDragging(ratioFromX(event.nativeEvent.locationX) * duration);
        }}
        onResponderMove={(event) => {
          setDragging(ratioFromX(event.nativeEvent.locationX) * duration);
        }}
        onResponderRelease={(event) => {
          const next = ratioFromX(event.nativeEvent.locationX) * duration;
          setDragging(null);
          onSeek(next);
        }}
        style={[styles.track, compact && styles.trackCompact]}
      >
        <View style={styles.rail} />
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
        {!compact ? <View style={[styles.thumb, { left: `${progress * 100}%` }]} /> : null}
      </View>
      {!compact ? (
        <View style={styles.times}>
          <Text style={styles.time}>{formatDuration(shown)}</Text>
          <Text style={styles.time}>{formatDuration(duration)}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    gap: 8,
  },
  track: {
    height: 18,
    justifyContent: 'center',
  },
  trackCompact: {
    height: 3,
  },
  rail: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  fill: {
    position: 'absolute',
    left: 0,
    height: 4,
    borderRadius: 99,
    backgroundColor: colors.player,
    shadowColor: colors.player,
    shadowOpacity: 0.45,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  thumb: {
    position: 'absolute',
    marginLeft: -7,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: colors.player,
  },
  times: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  time: {
    color: colors.muted,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
});
