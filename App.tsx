import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from './src/theme';

export default function App() {
  return (
    <View style={styles.container}>
      <View
        accessible
        accessibilityRole="header"
        accessibilityLabel="CandyPlayer"
        style={styles.logo}
      >
        <Text style={styles.wordmark}>
          <Text style={styles.candy}>Candy</Text>
          <Text style={styles.player}>Player</Text>
        </Text>
      </View>
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontSize: 44,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  candy: {
    color: colors.candy,
  },
  player: {
    color: colors.player,
  },
});
