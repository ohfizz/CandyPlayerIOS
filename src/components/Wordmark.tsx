import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../theme';

type WordmarkProps = {
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export function Wordmark({ size = 44, style }: WordmarkProps) {
  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel="CandyPlayer"
      style={[styles.logo, style]}
    >
      <Text style={[styles.wordmark, { fontSize: size, letterSpacing: size * -0.018 }]}>
        <Text style={styles.candy}>Candy</Text>
        <Text style={styles.player}>Player</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontWeight: '700',
  },
  candy: {
    color: colors.candy,
  },
  player: {
    color: colors.player,
  },
});
