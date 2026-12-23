import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { GlassSurface } from '../glass/LiquidGlass';
import { colors, layout } from '../theme';
import type { TabKey } from '../types';

const TABS: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'library', label: 'Library', icon: 'musical-notes' },
  { key: 'playlists', label: 'Playlists', icon: 'albums' },
  { key: 'favorites', label: 'Favorites', icon: 'heart' },
  { key: 'search', label: 'Search', icon: 'search' },
];

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export function TabBar({
  active,
  onChange,
}: {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}) {
  const [width, setWidth] = useState(0);
  const [indicator] = useState(() => new Animated.Value(0));
  const index = Math.max(
    0,
    TABS.findIndex((tab) => tab.key === active),
  );

  useEffect(() => {
    Animated.spring(indicator, {
      toValue: index,
      useNativeDriver: USE_NATIVE_DRIVER,
      speed: 18,
      bounciness: 8,
    }).start();
  }, [index, indicator]);

  const tabWidth = width > 0 ? (width - 12) / TABS.length : 0;

  return (
    <GlassSurface interactive style={styles.shell}>
      <View
        style={styles.row}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {tabWidth > 0 ? (
          <Animated.View
            style={[
              styles.indicator,
              {
                width: tabWidth,
                transform: [
                  {
                    translateX: indicator.interpolate({
                      inputRange: [0, 1, 2, 3],
                      outputRange: [6, 6 + tabWidth, 6 + tabWidth * 2, 6 + tabWidth * 3],
                    }),
                  },
                ],
              },
            ]}
          />
        ) : null}
        {TABS.map((tab) => {
          const selected = tab.key === active;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={tab.label}
              onPress={() => {
                void Haptics.selectionAsync();
                onChange(tab.key);
              }}
              style={styles.tab}
            >
              <Ionicons
                name={tab.icon}
                size={18}
                color={selected ? colors.text : colors.faint}
              />
              <Text style={[styles.label, selected && styles.labelActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  shell: {
    height: layout.tabBarHeight,
    marginHorizontal: 14,
    borderRadius: 28,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  indicator: {
    position: 'absolute',
    top: 8,
    bottom: 8,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 79, 163, 0.22)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    zIndex: 2,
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
