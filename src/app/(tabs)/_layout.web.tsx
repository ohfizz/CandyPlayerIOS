import { Ionicons } from '@expo/vector-icons';
import { Tabs, TabList, TabSlot, TabTrigger } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MiniPlayer } from '../../components/MiniPlayer';
import { usePlayer } from '../../player/PlayerContext';
import { colors, layout } from '../../theme';

const TABS = [
  { name: 'index', href: '/', label: 'Library', icon: 'musical-notes' as const },
  { name: 'playlists', href: '/playlists', label: 'Playlists', icon: 'albums' as const },
  { name: 'favorites', href: '/favorites', label: 'Favorites', icon: 'heart' as const },
  { name: 'search', href: '/search', label: 'Search', icon: 'search' as const },
];

export default function WebTabsLayout() {
  const insets = useSafeAreaInsets();
  const { currentTrack } = usePlayer();

  return (
    <Tabs style={styles.root}>
      <TabSlot />
      {currentTrack ? (
        <View
          pointerEvents="box-none"
          style={[styles.mini, { bottom: layout.tabBarHeight + Math.max(insets.bottom, 8) + 10 }]}
        >
          <MiniPlayer />
        </View>
      ) : null}
      <TabList style={[styles.tabList, { paddingBottom: Math.max(insets.bottom, 8), height: layout.tabBarHeight + Math.max(insets.bottom, 8) }]}>
        {TABS.map((tab) => (
          <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
            <WebTab label={tab.label} icon={tab.icon} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

function WebTab({
  label,
  icon,
  isFocused,
  ...props
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  isFocused?: boolean;
}) {
  return (
    <Pressable {...props} style={styles.tab} accessibilityRole="tab" accessibilityLabel={label}>
      <Ionicons name={icon} size={18} color={isFocused ? colors.player : colors.faint} />
      <Text style={[styles.label, isFocused && styles.labelActive]}>{label}</Text>
    </Pressable>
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
  },
  tabList: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  label: {
    color: colors.faint,
    fontSize: 11,
    fontWeight: '700',
  },
  labelActive: {
    color: colors.text,
  },
});
