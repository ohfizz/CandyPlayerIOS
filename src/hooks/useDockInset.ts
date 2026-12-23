import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePlayer } from '../player/PlayerContext';
import { layout } from '../theme';

export function useDockInset(): number {
  const insets = useSafeAreaInsets();
  const { currentTrack } = usePlayer();
  const tabBar = Platform.OS === 'web' ? layout.tabBarHeight + Math.max(insets.bottom, 8) : 84;
  const mini = currentTrack ? layout.miniPlayerHeight + layout.dockGap : 0;
  return tabBar + mini + 16;
}
