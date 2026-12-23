import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { paletteFromIndex, paletteFromSeed } from '../audio/artwork';

type TrackArtworkProps = {
  seed: string;
  size?: number;
  radius?: number;
  paletteIndex?: number;
};

export function TrackArtwork({ seed, size = 48, radius = 14, paletteIndex }: TrackArtworkProps) {
  const palette = paletteIndex == null ? paletteFromSeed(seed) : paletteFromIndex(paletteIndex);

  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: radius }]}>
      <LinearGradient
        colors={[palette.from, palette.via, palette.to]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    backgroundColor: '#16161F',
  },
});
