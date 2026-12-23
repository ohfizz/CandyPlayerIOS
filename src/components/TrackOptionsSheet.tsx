import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useLibrary } from '../library/LibraryContext';
import { usePlayer } from '../player/PlayerContext';
import { colors, spacing } from '../theme';
import type { Track } from '../types';
import { SheetModal } from './SheetModal';
import { TrackArtwork } from './TrackArtwork';

type TrackOptionsSheetProps = {
  track: Track | null;
  onClose: () => void;
};

export function TrackOptionsSheet({ track, onClose }: TrackOptionsSheetProps) {
  const {
    playlists,
    isFavorite,
    toggleFavorite,
    addTrackToPlaylist,
    createPlaylist,
    updateTrack,
    removeTrack,
  } = useLibrary();
  const { playNext, addToQueue } = usePlayer();
  const [mode, setMode] = useState<'menu' | 'playlist' | 'edit'>('menu');
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [album, setAlbum] = useState('');

  const close = () => {
    setMode('menu');
    onClose();
  };

  const openEdit = () => {
    if (!track) return;
    setTitle(track.title);
    setArtist(track.artist);
    setAlbum(track.album);
    setMode('edit');
  };

  return (
    <SheetModal
      visible={track != null}
      title={mode === 'edit' ? 'Edit metadata' : mode === 'playlist' ? 'Add to playlist' : 'Track Options'}
      onClose={close}
    >
      {track && mode === 'menu' ? (
        <View style={styles.menu}>
          <View style={styles.hero}>
            <TrackArtwork seed={track.artworkSeed} size={54} />
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>{track.title}</Text>
              <Text style={styles.heroMeta}>{track.artist}</Text>
            </View>
          </View>
          <Option icon="play-forward" label="Play Next" onPress={() => { playNext(track); close(); }} />
          <Option icon="list" label="Add to Queue" onPress={() => { addToQueue(track); close(); }} />
          <Option icon="albums-outline" label="Add to Playlist" onPress={() => setMode('playlist')} />
          <Option
            icon={isFavorite(track.id) ? 'heart' : 'heart-outline'}
            label={isFavorite(track.id) ? 'Remove Favorite' : 'Toggle Favorite'}
            onPress={() => { toggleFavorite(track.id); close(); }}
          />
          <Option icon="create-outline" label="Edit Metadata" onPress={openEdit} />
          <Option
            icon="trash-outline"
            label="Remove"
            danger
            onPress={() => { removeTrack(track.id); close(); }}
          />
        </View>
      ) : null}

      {track && mode === 'playlist' ? (
        <View style={styles.menu}>
          {playlists.length === 0 ? (
            <Text style={styles.empty}>No playlists yet. Create one to start collecting songs.</Text>
          ) : (
            playlists.map((playlist) => (
              <Option
                key={playlist.id}
                icon="musical-notes"
                label={playlist.name}
                onPress={() => {
                  addTrackToPlaylist(playlist.id, track.id);
                  close();
                }}
              />
            ))
          )}
          <Option
            icon="add"
            label="Create playlist with this song"
            onPress={() => {
              const playlist = createPlaylist(track.title);
              addTrackToPlaylist(playlist.id, track.id);
              close();
            }}
          />
        </View>
      ) : null}

      {track && mode === 'edit' ? (
        <View style={styles.edit}>
          <Field label="Title" value={title} onChangeText={setTitle} />
          <Field label="Artist" value={artist} onChangeText={setArtist} />
          <Field label="Album" value={album} onChangeText={setAlbum} />
          <Pressable
            style={styles.save}
            onPress={() => {
              updateTrack(track.id, {
                title: title.trim() || track.title,
                artist: artist.trim() || track.artist,
                album: album.trim() || track.album,
              });
              close();
            }}
          >
            <Text style={styles.saveLabel}>Save</Text>
          </Pressable>
        </View>
      ) : null}
    </SheetModal>
  );
}

function Option({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={styles.option}>
      <Ionicons name={icon} size={18} color={danger ? colors.danger : colors.playerBright} />
      <Text style={[styles.optionLabel, danger && { color: colors.danger }]}>{label}</Text>
    </Pressable>
  );
}

function Field({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={colors.faint}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  menu: {
    gap: 4,
    paddingBottom: spacing.sm,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  heroTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  heroMeta: {
    color: colors.muted,
    fontSize: 13,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 46,
  },
  optionLabel: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  empty: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  edit: {
    gap: 12,
    paddingBottom: spacing.sm,
  },
  fieldLabel: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    minHeight: 46,
    borderRadius: 14,
    paddingHorizontal: 12,
    color: colors.text,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  save: {
    marginTop: 6,
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: colors.player,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveLabel: {
    color: colors.background,
    fontWeight: '800',
    fontSize: 16,
  },
});
