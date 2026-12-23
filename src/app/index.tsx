import { Redirect, useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useLibrary } from '../library/LibraryContext';
import { ImportScreen } from '../screens/ImportScreen';
import { colors } from '../theme';

export default function IndexRoute() {
  const router = useRouter();
  const { hydrated, onboardingComplete, completeOnboarding } = useLibrary();

  if (!hydrated) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.player} />
      </View>
    );
  }

  if (onboardingComplete) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <ImportScreen
      variant="onboarding"
      onSkip={() => {
        completeOnboarding();
        router.replace('/(tabs)');
      }}
      onContinue={() => {
        completeOnboarding();
        router.replace('/(tabs)');
      }}
    />
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
