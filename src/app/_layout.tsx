import { ThemeProvider, DarkTheme, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { NowPlayingSheet } from '../components/NowPlayingSheet';
import { LibraryProvider } from '../library/LibraryContext';
import { NowPlayingUiProvider, useNowPlayingUi } from '../player/NowPlayingUi';
import { PlayerProvider } from '../player/PlayerContext';
import { SplashScreen } from '../screens/SplashScreen';
import { colors } from '../theme';

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.background,
    border: colors.border,
    primary: colors.player,
    text: colors.text,
  },
};

function RootNavigator() {
  const { visible, close } = useNowPlayingUi();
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
    <View style={styles.root}>
      {showApp ? (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="import" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="playlist/[id]" />
          <Stack.Screen name="smart/[kind]" />
        </Stack>
      ) : (
        <View style={styles.root} />
      )}
      {splashMounted ? (
        <SplashScreen onRevealStart={handleRevealStart} onFinished={handleSplashFinished} />
      ) : null}
      <NowPlayingSheet visible={visible} onClose={close} />
      <StatusBar style="light" />
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider value={theme}>
        <LibraryProvider>
          <PlayerProvider>
            <NowPlayingUiProvider>
              <RootNavigator />
            </NowPlayingUiProvider>
          </PlayerProvider>
        </LibraryProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
