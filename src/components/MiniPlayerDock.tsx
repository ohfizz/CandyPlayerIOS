import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMiniPlayerBottom } from '../hooks/useDockInset';
import { usePlayer } from '../player/PlayerContext';
import { MiniPlayer } from './MiniPlayer';

export function MiniPlayerDock({ aboveTabs = true }: { aboveTabs?: boolean }) {
  const { currentTrack } = usePlayer();
  const insets = useSafeAreaInsets();
  const tabBottom = useMiniPlayerBottom();
  const bottom = aboveTabs ? tabBottom : Math.max(insets.bottom, 12);

  if (!currentTrack) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={[styles.dock, { bottom }]}>
      <MiniPlayer />
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});
