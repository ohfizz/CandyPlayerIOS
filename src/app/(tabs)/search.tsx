import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDockInset } from '../../hooks/useDockInset';
import { SearchScreen } from '../../screens/SearchScreen';
import { colors } from '../../theme';

export default function SearchRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomInset = useDockInset();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <SearchScreen
        bottomInset={bottomInset}
        onOpenPlaylist={(id) => router.push(`/playlist/${id}`)}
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
