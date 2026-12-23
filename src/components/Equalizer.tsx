import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

import { colors } from '../theme';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export function Equalizer({
  playing,
  color = colors.playerBright,
  size = 14,
}: {
  playing: boolean;
  color?: string;
  size?: number;
}) {
  const [bars] = useState(() => [0, 1, 2].map(() => new Animated.Value(0.35)));

  useEffect(() => {
    if (!playing) {
      bars.forEach((bar) => bar.setValue(0.28));
      return;
    }

    const loops = bars.map((bar, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(bar, {
            toValue: 1,
            duration: 280 + index * 70,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(bar, {
            toValue: 0.3,
            duration: 260 + index * 50,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
      ),
    );
    loops.forEach((loop) => loop.start());
    return () => {
      loops.forEach((loop) => loop.stop());
    };
  }, [bars, playing]);

  return (
    <View style={[styles.row, { height: size }]}>
      {bars.map((bar, index) => (
        <Animated.View
          key={index}
          style={[
            styles.bar,
            {
              height: size,
              backgroundColor: color,
              transform: [{ scaleY: bar }],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  bar: {
    width: 2.5,
    borderRadius: 2,
  },
});
