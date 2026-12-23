import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDockInset } from '../../hooks/useDockInset';
import { LibraryScreen } from '../../screens/LibraryScreen';
import { colors } from '../../theme';

export default function LibraryRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomInset = useDockInset();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <LibraryScreen onImport={() => router.push('/import')} bottomInset={bottomInset} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
