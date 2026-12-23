import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ImportChip, PrimaryButton, SecondaryButton } from '../components/Buttons';
import { TrackOptionsSheet } from '../components/TrackOptionsSheet';
import { TrackRow } from '../components/TrackRow';
import { Wordmark } from '../components/Wordmark';
import { useLibrary } from '../library/LibraryContext';
import { usePlayer } from '../player/PlayerContext';
import { colors, spacing } from '../theme';
import type { LibraryFilter, LibrarySort, Track } from '../types';

const FILTERS: { key: LibraryFilter; label: string }[] = [
  { key: 'all', label: 'All Songs' },
  { key: 'recent', label: 'Recent' },
  { key: 'artists', label: 'Artists' },
  { key: 'albums', label: 'Albums' },
];

const SORTS: { key: LibrarySort; label: string }[] = [
  { key: 'title', label: 'Title' },
  { key: 'artist', label: 'Artist' },
  { key: 'album', label: 'Album' },
  { key: 'recent', label: 'Recently Added' },
  { key: 'duration', label: 'Duration' },
];

export function LibraryScreen({
  onImport,
  bottomInset,
}: {
  onImport: () => void;
  bottomInset: number;
}) {
  const { tracks, recentlyPlayed, loadDemoLibrary } = useLibrary();
  const { playTracks } = usePlayer();
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [sort, setSort] = useState<LibrarySort>('title');
  const [sortOpen, setSortOpen] = useState(false);
  const [optionsTrack, setOptionsTrack] = useState<Track | null>(null);
  const [group, setGroup] = useState<string | null>(null);

  const sorted = useMemo(() => {
    const copy = [...tracks];
    copy.sort((a, b) => {
      if (sort === 'artist') return a.artist.localeCompare(b.artist) || a.title.localeCompare(b.title);
      if (sort === 'album') return a.album.localeCompare(b.album) || a.title.localeCompare(b.title);
      if (sort === 'recent') return b.importedAt - a.importedAt;
      if (sort === 'duration') return b.duration - a.duration;
      return a.title.localeCompare(b.title);
    });
    return copy;
  }, [sort, tracks]);

  const visible = useMemo(() => {
    if (filter === 'recent') {
      const lookup = new Map(tracks.map((track) => [track.id, track]));
      const recent = recentlyPlayed
        .map((id) => lookup.get(id))
        .filter((track): track is Track => Boolean(track));
      return recent.length > 0 ? recent : sorted.slice(0, 12);
    }
    if ((filter === 'artists' || filter === 'albums') && group) {
      return sorted.filter((track) => (filter === 'artists' ? track.artist : track.album) === group);
    }
    return sorted;
  }, [filter, group, recentlyPlayed, sorted, tracks]);

  const groups = useMemo(() => {
    if (filter !== 'artists' && filter !== 'albums') {
      return [];
    }
    const counts = new Map<string, number>();
    for (const track of tracks) {
      const key = filter === 'artists' ? track.artist : track.album;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [filter, tracks]);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Wordmark size={26} />
        <ImportChip onPress={onImport} />
      </View>

      {tracks.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="musical-notes" size={34} color={colors.player} />
          </View>
          <Text style={styles.emptyTitle}>No songs yet</Text>
          <Text style={styles.emptyBody}>
            Import music from Files, iCloud Drive, or a folder whenever you are ready.
          </Text>
          <PrimaryButton label="Import music" onPress={onImport} style={styles.emptyPrimary} />
          <Pressable onPress={() => void loadDemoLibrary()}>
            <Text style={styles.demoLink}>Load Demo Tracks</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.actions}>
            <PrimaryButton
              label="Play All"
              onPress={() => playTracks(visible, visible[0]?.id, false)}
            />
            <SecondaryButton label="Shuffle" onPress={() => playTracks(visible, undefined, true)} />
            <Pressable onPress={() => setSortOpen((open) => !open)} style={styles.sortBtn}>
              <Text style={styles.sortLabel}>{SORTS.find((item) => item.key === sort)?.label}</Text>
            </Pressable>
          </View>

          {sortOpen ? (
            <View style={styles.sortMenu}>
              {SORTS.map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() => {
                    setSort(item.key);
                    setSortOpen(false);
                  }}
                >
                  <Text style={[styles.sortOption, sort === item.key && styles.sortOptionActive]}>
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipsScroll}
            contentContainerStyle={styles.chips}
          >
            {FILTERS.map((item) => (
              <Pressable
                key={item.key}
                onPress={() => {
                  setFilter(item.key);
                  setGroup(null);
                }}
                style={styles.chip}
              >
                <Text style={[styles.chipLabel, filter === item.key && styles.chipLabelActive]}>
                  {item.label}
                </Text>
                {filter === item.key ? <View style={styles.chipUnderline} /> : null}
              </Pressable>
            ))}
          </ScrollView>

          {(filter === 'artists' || filter === 'albums') && !group ? (
            <FlatList
              data={groups}
              keyExtractor={(item) => item[0]}
              contentContainerStyle={{ paddingBottom: bottomInset, paddingHorizontal: spacing.lg }}
              renderItem={({ item }) => (
                <Pressable style={styles.groupRow} onPress={() => setGroup(item[0])}>
                  <Text style={styles.groupTitle}>{item[0]}</Text>
                  <Text style={styles.groupMeta}>
                    {item[1]} {item[1] === 1 ? 'song' : 'songs'}
                  </Text>
                </Pressable>
              )}
            />
          ) : (
            <FlatList
              data={visible}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingBottom: bottomInset, paddingHorizontal: spacing.lg }}
              ListHeaderComponent={
                group ? (
                  <Pressable onPress={() => setGroup(null)} style={styles.backGroup}>
                    <Ionicons name="chevron-back" size={16} color={colors.player} />
                    <Text style={styles.backGroupLabel}>{group}</Text>
                  </Pressable>
                ) : (
                  <Text style={styles.count}>
                    {visible.length} {visible.length === 1 ? 'song' : 'songs'}
                  </Text>
                )
              }
              renderItem={({ item }) => (
                <TrackRow track={item} collection={visible} onMore={setOptionsTrack} />
              )}
            />
          )}
        </>
      )}

      <TrackOptionsSheet track={optionsTrack} onClose={() => setOptionsTrack(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.lg,
    marginBottom: 8,
  },
  sortBtn: {
    marginLeft: 'auto',
    paddingVertical: 8,
  },
  sortLabel: {
    color: colors.muted,
    fontWeight: '700',
    fontSize: 13,
  },
  sortMenu: {
    marginHorizontal: spacing.lg,
    marginBottom: 8,
    gap: 8,
  },
  sortOption: {
    color: colors.muted,
    fontWeight: '600',
  },
  sortOptionActive: {
    color: colors.player,
  },
  chipsScroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  chips: {
    paddingHorizontal: spacing.lg,
    gap: 18,
    paddingBottom: 12,
    alignItems: 'center',
  },
  chip: {
    paddingBottom: 6,
  },
  chipLabel: {
    color: colors.muted,
    fontWeight: '700',
    fontSize: 14,
  },
  chipLabelActive: {
    color: colors.text,
  },
  chipUnderline: {
    marginTop: 6,
    height: 2,
    borderRadius: 2,
    backgroundColor: colors.player,
  },
  count: {
    color: colors.faint,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  emptyIcon: {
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
  },
  emptyBody: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
    maxWidth: 320,
  },
  emptyPrimary: {
    marginTop: spacing.md,
    minWidth: 180,
  },
  demoLink: {
    marginTop: 8,
    color: colors.player,
    fontWeight: '700',
    fontSize: 15,
  },
  groupRow: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  groupTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  groupMeta: {
    color: colors.muted,
    marginTop: 3,
  },
  backGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  backGroupLabel: {
    color: colors.player,
    fontWeight: '700',
  },
});
