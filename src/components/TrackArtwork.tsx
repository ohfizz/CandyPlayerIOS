import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { meshOffsets, paletteFromIndex, paletteFromSeed } from '../audio/artwork';

type TrackArtworkProps = {
  seed: string;
  size?: number;
  radius?: number;
  paletteIndex?: number;
};

export function TrackArtwork({ seed, size = 48, radius = 14, paletteIndex }: TrackArtworkProps) {
  const palette = paletteIndex == null ? paletteFromSeed(seed) : paletteFromIndex(paletteIndex);
  const blobs = meshOffsets(seed);

  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: radius }]}>
      <LinearGradient
        colors={[palette.from, palette.via, palette.to]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {blobs.map((blob, index) => (
        <View
          key={`${seed}-${index}`}
          style={[
            styles.blob,
            {
              width: (blob.size / 100) * size,
              height: (blob.size / 100) * size,
              borderRadius: size,
              left: (blob.x / 100) * size - size * 0.12,
              top: (blob.y / 100) * size - size * 0.1,
              backgroundColor: index === 1 ? palette.accent : palette.glow,
              opacity: index === 2 ? 0.28 : 0.42,
            },
          ]}
        />
      ))}
      <LinearGradient
        colors={['rgba(255,255,255,0.28)', 'transparent', 'rgba(0,0,0,0.18)']}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    backgroundColor: '#1A1220',
  },
  blob: {
    position: 'absolute',
  },
});
