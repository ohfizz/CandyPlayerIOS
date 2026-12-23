import { Ionicons } from '@expo/vector-icons';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatBytes } from '../audio/formats';
import { PressableScale } from '../components/PressableScale';
import { Wordmark } from '../components/Wordmark';
import { useLibrary } from '../library/LibraryContext';
import { colors, radii, spacing } from '../theme';
import type { Track } from '../types';

type HomeScreenProps = {
  onImport: () => void;
};

export function HomeScreen({ onImport }: HomeScreenProps) {
  const { tracks } = useLibrary();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Wordmark size={26} />
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Import music"
          onPress={onImport}
          style={styles.importChip}
        >
          <Ionicons name="add" size={18} color={colors.background} />
          <Text style={styles.importChipLabel}>Import</Text>
        </PressableScale>
      </View>

      {tracks.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyBubble}>
            <Ionicons name="musical-notes" size={34} color={colors.player} />
          </View>
          <Text style={styles.emptyTitle}>No songs yet</Text>
          <Text style={styles.emptyBody}>
            Import music from Files, iCloud Drive, or a folder whenever you are ready.
          </Text>
          <PressableScale
            accessibilityRole="button"
            onPress={onImport}
            style={styles.emptyButton}
          >
            <Text style={styles.emptyButtonLabel}>Import music</Text>
          </PressableScale>
        </View>
      ) : (
        <FlatList
          data={tracks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Text style={styles.listHeader}>
              {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
            </Text>
          }
          renderItem={({ item }) => <TrackRow track={item} />}
        />
      )}
    </SafeAreaView>
  );
}

function TrackRow({ track }: { track: Track }) {
  return (
    <View style={styles.track}>
      <View style={styles.trackArt}>
        <Ionicons name="musical-note" size={18} color={colors.player} />
      </View>
      <View style={styles.trackCopy}>
        <Text style={styles.trackTitle} numberOfLines={1}>
          {track.title}
        </Text>
        <Text style={styles.trackMeta}>
          {track.format} · {formatBytes(track.size)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  importChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.player,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  importChipLabel: {
    color: colors.background,
    fontWeight: '800',
    fontSize: 14,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  emptyBubble: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.playerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  emptyBody: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
    maxWidth: 320,
  },
  emptyButton: {
    marginTop: spacing.md,
    minHeight: 50,
    paddingHorizontal: 22,
    borderRadius: radii.pill,
    backgroundColor: colors.player,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyButtonLabel: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '800',
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  listHeader: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  trackArt: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.playerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackCopy: {
    flex: 1,
    gap: 3,
  },
  trackTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  trackMeta: {
    color: colors.muted,
    fontSize: 13,
  },
});
