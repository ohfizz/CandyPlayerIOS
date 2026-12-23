import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MiniPlayerDock } from '../../components/MiniPlayerDock';
import { useDockInset } from '../../hooks/useDockInset';
import { PlaylistDetailScreen } from '../../screens/PlaylistDetailScreen';
import { colors } from '../../theme';

export default function PlaylistDetailRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const bottomInset = useDockInset();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <PlaylistDetailScreen
        playlistId={id}
        bottomInset={bottomInset}
        onBack={() => router.back()}
      />
      <MiniPlayerDock aboveTabs={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
