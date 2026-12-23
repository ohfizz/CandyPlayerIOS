import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

import { colors } from '../theme';

const BAR_COUNT = 28;
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export function Visualizer({ playing }: { playing: boolean }) {
  const [bars] = useState(() =>
    Array.from({ length: BAR_COUNT }, (_, index) => new Animated.Value(0.18 + (index % 5) * 0.04)),
  );

  useEffect(() => {
    if (!playing) {
      bars.forEach((bar) => {
        Animated.timing(bar, {
          toValue: 0.16,
          duration: 220,
          useNativeDriver: USE_NATIVE_DRIVER,
        }).start();
      });
      return;
    }

    const loops = bars.map((bar, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(bar, {
            toValue: 0.35 + ((index * 17) % 65) / 100,
            duration: 180 + (index % 7) * 40,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(bar, {
            toValue: 0.18 + ((index * 11) % 30) / 100,
            duration: 200 + (index % 5) * 36,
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
    <View style={styles.row}>
      {bars.map((bar, index) => (
        <Animated.View
          key={index}
          style={[
            styles.bar,
            {
              opacity: playing ? 0.9 : 0.35,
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
    height: 36,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 3,
  },
  bar: {
    flex: 1,
    height: 36,
    borderRadius: 2,
    backgroundColor: colors.silver,
  },
});
