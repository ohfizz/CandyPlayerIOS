import { BlurView } from 'expo-blur';
import { GlassView } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { PressableScale } from '../components/PressableScale';
import { colors, radii } from '../theme';
import { canUseLiquidGlass } from './canUseLiquidGlass';

type GlassSurfaceProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  tintColor?: string;
  interactive?: boolean;
  padded?: boolean;
};

export function GlassSurface({
  children,
  style,
  intensity = 48,
  tintColor = 'rgba(255, 79, 163, 0.12)',
  interactive = false,
  padded = false,
}: GlassSurfaceProps) {
  const nativeGlass = canUseLiquidGlass();

  return (
    <View style={[styles.clip, style]}>
      {nativeGlass ? (
        <GlassView
          style={StyleSheet.absoluteFill}
          glassEffectStyle="regular"
          tintColor={tintColor}
          isInteractive={interactive}
          colorScheme="dark"
        />
      ) : (
        <>
          <BlurView
            intensity={intensity}
            tint="systemUltraThinMaterialDark"
            style={StyleSheet.absoluteFill}
          />
          <View style={[StyleSheet.absoluteFill, styles.fallbackTint]} />
          <LinearGradient
            colors={['rgba(255,255,255,0.16)', 'rgba(255,255,255,0.02)', 'rgba(255,79,163,0.08)']}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </>
      )}
      <View pointerEvents="none" style={styles.hairline} />
      <View pointerEvents="none" style={styles.rim} />
      <View style={[styles.content, padded && styles.padded]}>{children}</View>
    </View>
  );
}

type GlassPillProps = GlassSurfaceProps & {
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function GlassPill({
  children,
  style,
  onPress,
  accessibilityLabel,
  ...rest
}: GlassPillProps) {
  const body = (
    <GlassSurface {...rest} style={[styles.pill, style]} interactive>
      {children}
    </GlassSurface>
  );

  if (!onPress) {
    return body;
  }

  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress}>
      {body}
    </PressableScale>
  );
}

type GlassButtonProps = {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  disabled?: boolean;
};

export function GlassButton({
  children,
  onPress,
  style,
  accessibilityLabel,
  disabled,
}: GlassButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
    >
      <GlassSurface interactive style={[styles.button, style]}>
        {children}
      </GlassSurface>
    </PressableScale>
  );
}

export function GlassIconButton({
  children,
  onPress,
  accessibilityLabel,
  size = 42,
}: {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  size?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={{ width: size, height: size }}
    >
      <GlassSurface interactive style={[styles.iconButton, { width: size, height: size, borderRadius: size / 2 }]}>
        {children}
      </GlassSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(18,14,24,0.28)',
  },
  fallbackTint: {
    backgroundColor: colors.glassTint,
  },
  hairline: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    height: StyleSheet.hairlineWidth * 2,
    backgroundColor: colors.hairline,
    opacity: 0.9,
  },
  rim: {
    ...StyleSheet.absoluteFill,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.rim,
  },
  content: {
    zIndex: 2,
  },
  padded: {
    padding: 14,
  },
  pill: {
    borderRadius: radii.pill,
    minHeight: 40,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  button: {
    borderRadius: radii.pill,
    minHeight: 46,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
