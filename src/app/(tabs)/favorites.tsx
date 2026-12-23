import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDockInset } from '../../hooks/useDockInset';
import { FavoritesScreen } from '../../screens/FavoritesScreen';
import { colors } from '../../theme';

export default function FavoritesRoute() {
  const insets = useSafeAreaInsets();
  const bottomInset = useDockInset();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <FavoritesScreen bottomInset={bottomInset} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
