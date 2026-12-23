import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

type TrackArtworkProps = {
  seed: string;
  size?: number;
  radius?: number;
  paletteIndex?: number;
};

export function TrackArtwork({ size = 48, radius = 14 }: TrackArtworkProps) {
  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: radius }]}>
      <LinearGradient
        colors={['#2A2A32', '#16161C', '#0E0E11']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Ionicons name="musical-note" size={Math.max(14, size * 0.34)} color="rgba(255,255,255,0.72)" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#141418',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
});
