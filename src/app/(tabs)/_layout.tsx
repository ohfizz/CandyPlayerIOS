import { NativeTabs } from 'expo-router/native-tabs';
import { DynamicColorIOS, Platform, StyleSheet, View } from 'react-native';

import { MiniPlayer } from '../../components/MiniPlayer';
import { usePlayer } from '../../player/PlayerContext';
import { colors } from '../../theme';

export default function TabsLayout() {
  const { currentTrack } = usePlayer();

  return (
    <View style={styles.root}>
      <NativeTabs
        minimizeBehavior="never"
        tintColor={
          Platform.OS === 'ios'
            ? DynamicColorIOS({ dark: colors.player, light: colors.player })
            : colors.player
        }
        labelStyle={{
          color:
            Platform.OS === 'ios'
              ? DynamicColorIOS({ dark: '#FFFFFF', light: '#111111' })
              : colors.text,
        }}
      >
        {currentTrack ? (
          <NativeTabs.BottomAccessory>
            <MiniPlayer />
          </NativeTabs.BottomAccessory>
        ) : null}
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Label>Library</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="music.note.list" md="library_music" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="playlists">
          <NativeTabs.Trigger.Label>Playlists</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="square.stack" md="queue_music" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="favorites">
          <NativeTabs.Trigger.Label>Favorites</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="heart" md="favorite" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="search" role="search">
          <NativeTabs.Trigger.Label>Search</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="magnifyingglass" md="search" />
        </NativeTabs.Trigger>
      </NativeTabs>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
