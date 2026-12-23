import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MiniPlayerDock } from '../../components/MiniPlayerDock';
import { useDockInset } from '../../hooks/useDockInset';
import { PlaylistDetailScreen } from '../../screens/PlaylistDetailScreen';
import { colors } from '../../theme';

export default function SmartCollectionRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const bottomInset = useDockInset();
  const smart = kind === 'most' ? 'most' : 'recent';

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <PlaylistDetailScreen smart={smart} bottomInset={bottomInset} onBack={() => router.back()} />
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
