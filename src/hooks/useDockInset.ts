import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePlayer } from '../player/PlayerContext';
import { layout } from '../theme';

export function useMiniPlayerBottom(): number {
  const insets = useSafeAreaInsets();
  if (Platform.OS === 'web') {
    return layout.tabBarHeight + Math.max(insets.bottom, 8) + layout.dockGap;
  }
  return insets.bottom + layout.iosTabClearance + layout.dockGap;
}

export function useDockInset(): number {
  const { currentTrack } = usePlayer();
  const miniBottom = useMiniPlayerBottom();
  const mini = currentTrack ? layout.miniPlayerHeight + layout.dockGap : 0;
  return miniBottom + mini + 8;
}
