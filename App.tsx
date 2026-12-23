import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LibraryProvider } from './src/library/LibraryContext';
import { HomeScreen } from './src/screens/HomeScreen';
import { ImportScreen } from './src/screens/ImportScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { colors } from './src/theme';

type Route = 'import' | 'home';

export default function App() {
  const [route, setRoute] = useState<Route>('import');
  const [importVariant, setImportVariant] = useState<'onboarding' | 'add'>('onboarding');
  const [splashMounted, setSplashMounted] = useState(true);
  const [showApp, setShowApp] = useState(false);

  const handleRevealStart = useCallback(() => {
    setShowApp(true);
  }, []);

  const handleSplashFinished = useCallback(() => {
    setSplashMounted(false);
    setShowApp(true);
  }, []);

  return (
    <SafeAreaProvider>
      <LibraryProvider>
        <View style={styles.root}>
          {showApp ? (
            route === 'import' ? (
              <ImportScreen
                variant={importVariant}
                onSkip={() => setRoute('home')}
                onContinue={() => setRoute('home')}
              />
            ) : (
              <HomeScreen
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
            <SplashScreen
              onRevealStart={handleRevealStart}
              onFinished={handleSplashFinished}
            />
          ) : null}

          <StatusBar style="light" />
        </View>
      </LibraryProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
