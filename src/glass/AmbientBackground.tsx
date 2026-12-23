import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { colors } from '../theme';

export function AmbientBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={[colors.background, colors.backgroundRaised, '#09070E']}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.glow, styles.pinkGlow]} />
      <View style={[styles.glow, styles.plumGlow]} />
      <View style={[styles.glow, styles.softGlow]} />
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
    borderRadius: 999,
  },
  pinkGlow: {
    width: 280,
    height: 280,
    top: -40,
    right: -70,
    backgroundColor: 'rgba(255, 79, 163, 0.22)',
  },
  plumGlow: {
    width: 320,
    height: 320,
    bottom: 80,
    left: -120,
    backgroundColor: 'rgba(139, 92, 255, 0.18)',
  },
  softGlow: {
    width: 220,
    height: 220,
    top: '38%',
    right: -40,
    backgroundColor: 'rgba(255, 111, 181, 0.10)',
  },
});
