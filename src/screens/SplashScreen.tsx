import { useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import * as SplashScreenNative from 'expo-splash-screen';

import { Wordmark } from '../components/Wordmark';
import { colors } from '../theme';

type SplashScreenProps = {
  onRevealStart: () => void;
  onFinished: () => void;
};

type BubbleSpec = {
  x: number;
  y: number;
  size: number;
  color: string;
};

const BUBBLES: BubbleSpec[] = [
  { x: -132, y: -96, size: 28, color: colors.player },
  { x: 136, y: -84, size: 18, color: '#FFFFFF' },
  { x: -118, y: 92, size: 16, color: '#FF8AC4' },
  { x: 124, y: 98, size: 30, color: colors.player },
  { x: -22, y: -128, size: 14, color: '#FFFFFF' },
  { x: 28, y: 132, size: 22, color: '#FF8AC4' },
  { x: -156, y: 6, size: 13, color: colors.player },
  { x: 158, y: 10, size: 16, color: '#FFFFFF' },
];

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export function SplashScreen({ onRevealStart, onFinished }: SplashScreenProps) {
  const { width, height } = useWindowDimensions();
  const coverSize = 64;
  const coverScale = useMemo(
    () => Math.ceil(Math.hypot(width, height) / coverSize) + 1,
    [height, width],
  );

  const [logoScaleX] = useState(() => new Animated.Value(0.92));
  const [logoScaleY] = useState(() => new Animated.Value(0.92));
  const [logoOpacity] = useState(() => new Animated.Value(0));
  const [logoFloat] = useState(() => new Animated.Value(10));
  const [overlayOpacity] = useState(() => new Animated.Value(1));
  const [coverScaleValue] = useState(() => new Animated.Value(0.2));
  const [coverOpacity] = useState(() => new Animated.Value(0));
  const [bubbleAnims] = useState(() =>
    BUBBLES.map(() => ({
      progress: new Animated.Value(0),
      pop: new Animated.Value(0),
    })),
  );

  useEffect(() => {
    void SplashScreenNative.hideAsync();
  }, []);

  useEffect(() => {
    const idle = Animated.loop(
      Animated.sequence([
        Animated.timing(logoFloat, {
          toValue: -6,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(logoFloat, {
          toValue: 6,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
    );

    const intro = Animated.parallel([
      Animated.spring(logoScaleX, {
        toValue: 1,
        friction: 6,
        tension: 80,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.spring(logoScaleY, {
        toValue: 1,
        friction: 6,
        tension: 80,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.spring(logoFloat, {
        toValue: 0,
        friction: 7,
        tension: 70,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]);

    const squash = Animated.sequence([
      Animated.parallel([
        Animated.timing(logoScaleX, {
          toValue: 1.16,
          duration: 140,
          easing: Easing.out(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(logoScaleY, {
          toValue: 0.82,
          duration: 140,
          easing: Easing.out(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
      Animated.parallel([
        Animated.spring(logoScaleX, {
          toValue: 0.9,
          friction: 4,
          tension: 140,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(logoScaleY, {
          toValue: 1.18,
          friction: 4,
          tension: 140,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
      Animated.parallel([
        Animated.spring(logoScaleX, {
          toValue: 1,
          friction: 5,
          tension: 120,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(logoScaleY, {
          toValue: 1,
          friction: 5,
          tension: 120,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
    ]);

    const bubbles = Animated.stagger(
      35,
      bubbleAnims.map((bubble) =>
        Animated.sequence([
          Animated.timing(bubble.progress, {
            toValue: 1,
            duration: 320,
            easing: Easing.out(Easing.back(1.8)),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(bubble.pop, {
            toValue: 1,
            duration: 240,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
      ),
    );

    const logoPop = Animated.parallel([
      Animated.timing(logoScaleX, {
        toValue: 1.28,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(logoScaleY, {
        toValue: 1.28,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(logoOpacity, {
        toValue: 0,
        duration: 180,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]);

    const reveal = Animated.sequence([
      Animated.timing(coverOpacity, {
        toValue: 1,
        duration: 60,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.spring(coverScaleValue, {
        toValue: coverScale,
        friction: 7,
        tension: 52,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]);

    const finish = Animated.parallel([
      Animated.timing(coverOpacity, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]);

    intro.start(() => {
      idle.start();
    });

    let bubbleTimer: ReturnType<typeof setTimeout> | undefined;
    const holdTimer = setTimeout(() => {
      idle.stop();
      logoFloat.setValue(0);
      squash.start(() => {
        bubbles.start();
        bubbleTimer = setTimeout(() => {
          logoPop.start(() => {
            onRevealStart();
            reveal.start(() => {
              finish.start(({ finished }) => {
                if (finished) {
                  onFinished();
                }
              });
            });
          });
        }, 520);
      });
    }, 1450);

    return () => {
      clearTimeout(holdTimer);
      if (bubbleTimer) {
        clearTimeout(bubbleTimer);
      }
      idle.stop();
    };
  }, [
    bubbleAnims,
    coverOpacity,
    coverScale,
    coverScaleValue,
    logoFloat,
    logoOpacity,
    logoScaleX,
    logoScaleY,
    onFinished,
    onRevealStart,
    overlayOpacity,
  ]);

  return (
    <Animated.View
      nativeID="splash-overlay"
      pointerEvents="auto"
      style={[styles.overlay, { opacity: overlayOpacity }]}
    >
      <View style={styles.stage}>
        {BUBBLES.map((bubble, index) => {
          const anim = bubbleAnims[index];
          const translateX = anim.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, bubble.x],
          });
          const translateY = anim.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, bubble.y],
          });
          const scale = Animated.multiply(
            anim.progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0.2, 1],
            }),
            anim.pop.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 1.55],
            }),
          );
          const opacity = Animated.multiply(
            anim.progress,
            anim.pop.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 0],
            }),
          );

          return (
            <Animated.View
              key={`${bubble.x}-${bubble.y}`}
              style={[
                styles.bubble,
                {
                  width: bubble.size,
                  height: bubble.size,
                  borderRadius: bubble.size / 2,
                  marginLeft: -bubble.size / 2,
                  marginTop: -bubble.size / 2,
                  backgroundColor: bubble.color,
                  opacity,
                  transform: [{ translateX }, { translateY }, { scale }],
                },
              ]}
            >
              <View
                style={[
                  styles.bubbleShine,
                  {
                    width: Math.max(5, bubble.size * 0.28),
                    height: Math.max(5, bubble.size * 0.28),
                    borderRadius: bubble.size,
                  },
                ]}
              />
            </Animated.View>
          );
        })}

        <Animated.View
          style={[
            styles.cover,
            {
              width: coverSize,
              height: coverSize,
              borderRadius: coverSize / 2,
              marginLeft: -coverSize / 2,
              marginTop: -coverSize / 2,
              opacity: coverOpacity,
              transform: [{ scale: coverScaleValue }],
            },
          ]}
        />

        <Animated.View
          style={{
            opacity: logoOpacity,
            transform: [
              { translateY: logoFloat },
              { scaleX: logoScaleX },
              { scaleY: logoScaleY },
            ],
          }}
        >
          <Wordmark />
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.background,
    zIndex: 20,
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    paddingTop: 4,
    paddingLeft: 5,
  },
  bubbleShine: {
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  cover: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    backgroundColor: colors.player,
  },
});
