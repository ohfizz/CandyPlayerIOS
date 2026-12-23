import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDockInset } from '../../hooks/useDockInset';
import { PlaylistsScreen } from '../../screens/PlaylistsScreen';
import { colors } from '../../theme';

export default function PlaylistsRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomInset = useDockInset();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <PlaylistsScreen
        bottomInset={bottomInset}
        onOpenPlaylist={(id) => router.push(`/playlist/${id}`)}
        onOpenSmart={(kind) => router.push(`/smart/${kind}`)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
