import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AmbientBackground } from './src/glass/AmbientBackground';
import { LibraryProvider, useLibrary } from './src/library/LibraryContext';
import { PlayerProvider } from './src/player/PlayerContext';
import { ImportScreen } from './src/screens/ImportScreen';
import { MainShell } from './src/screens/MainShell';
import { SplashScreen } from './src/screens/SplashScreen';
import { colors } from './src/theme';

type Route = 'import' | 'home';

function AppReady() {
  const { hydrated, onboardingComplete, completeOnboarding } = useLibrary();
  const [route, setRoute] = useState<Route>('import');
  const [importVariant, setImportVariant] = useState<'onboarding' | 'add'>('onboarding');
  const [splashMounted, setSplashMounted] = useState(true);
  const [showApp, setShowApp] = useState(false);
  const [bootstrapped, setBootstrapped] = useState(false);

  const handleRevealStart = useCallback(() => {
    setShowApp(true);
  }, []);

  const handleSplashFinished = useCallback(() => {
    setSplashMounted(false);
    setShowApp(true);
  }, []);

  useEffect(() => {
    if (!hydrated || bootstrapped) {
      return;
    }
    setBootstrapped(true);
    if (onboardingComplete) {
      setRoute('home');
      setImportVariant('add');
    }
  }, [bootstrapped, hydrated, onboardingComplete]);

  return (
    <View style={styles.root}>
      <AmbientBackground />
      {!hydrated ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.player} />
        </View>
      ) : showApp ? (
        route === 'import' ? (
          <ImportScreen
            variant={importVariant}
            onSkip={() => {
              completeOnboarding();
              setRoute('home');
            }}
            onContinue={() => {
              completeOnboarding();
              setRoute('home');
            }}
          />
        ) : (
          <MainShell
            onImport={() => {
              setImportVariant('add');
              setRoute('import');
            }}
          />
        )
      ) : (
        <View style={styles.root} />
      )}

      {splashMounted ? (
        <SplashScreen onRevealStart={handleRevealStart} onFinished={handleSplashFinished} />
      ) : null}

      <StatusBar style="light" />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LibraryProvider>
        <PlayerProvider>
          <AppReady />
        </PlayerProvider>
      </LibraryProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
