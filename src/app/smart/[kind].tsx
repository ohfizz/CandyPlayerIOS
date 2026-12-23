import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MiniPlayer } from '../../components/MiniPlayer';
import { useDockInset } from '../../hooks/useDockInset';
import { usePlayer } from '../../player/PlayerContext';
import { PlaylistDetailScreen } from '../../screens/PlaylistDetailScreen';
import { colors, layout } from '../../theme';

export default function SmartCollectionRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const { currentTrack } = usePlayer();
  const bottomInset = useDockInset();
  const smart = kind === 'most' ? 'most' : 'recent';

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <PlaylistDetailScreen smart={smart} bottomInset={bottomInset} onBack={() => router.back()} />
      {currentTrack ? (
        <View style={[styles.mini, { bottom: Math.max(insets.bottom, 12) }]}>
          <MiniPlayer />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  mini: {
    position: 'absolute',
    left: 0,
    right: 0,
    minHeight: layout.miniPlayerHeight,
  },
});
