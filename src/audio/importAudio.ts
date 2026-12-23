import * as DocumentPicker from 'expo-document-picker';
import { Directory } from 'expo-file-system';
import { Platform } from 'react-native';

import { persistFromUri } from '../storage/files';
import type { ImportOutcome, Track } from '../types';
import {
  AUDIO_PICKER_TYPES,
  createId,
  formatFromFileName,
  isAudioFileName,
} from './formats';
import { readTrackMetadata } from './metadata';
import { probeDuration } from './probe';

type PickedAudio = {
  name: string;
  uri: string;
  size: number | null;
  mimeType?: string | null;
};

function isCancelError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /cancel/i.test(message);
}

async function persistPickedFile(picked: PickedAudio): Promise<Track> {
  const id = createId('trk');
  const stored = await persistFromUri(id, picked.name, picked.uri);
  const metadata = await readTrackMetadata(stored.uri, picked.name);
  const duration = await probeDuration(stored.uri);

  return {
    id,
    title: metadata.title,
    artist: metadata.artist,
    album: metadata.album,
    fileName: picked.name,
    uri: stored.uri,
    format: formatFromFileName(picked.name, picked.mimeType),
    size: stored.size ?? picked.size,
    duration,
    importedAt: Date.now(),
    artworkSeed: `${picked.name}:${picked.size ?? 0}:${metadata.title}`,
  };
}

async function tracksFromPicked(files: PickedAudio[]): Promise<ImportOutcome> {
  const audioFiles = files.filter((file) => isAudioFileName(file.name, file.mimeType));

  if (files.length === 0) {
    return { status: 'cancelled' };
  }

  if (audioFiles.length === 0) {
    return {
      status: 'empty',
      message: 'Those files are not audio. Choose MP3, M4A, WAV, or FLAC songs.',
    };
  }

  const tracks: Track[] = [];
  for (const file of audioFiles) {
    tracks.push(await persistPickedFile(file));
  }

  return { status: 'imported', tracks };
}

export async function importAudioFiles(multiple = true): Promise<ImportOutcome> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: AUDIO_PICKER_TYPES,
      multiple,
      copyToCacheDirectory: true,
      base64: false,
    });

    if (result.canceled || !result.assets?.length) {
      return { status: 'cancelled' };
    }

    return tracksFromPicked(
      result.assets.map((asset) => ({
        name: asset.name,
        uri: asset.uri,
        size: asset.size ?? null,
        mimeType: asset.mimeType,
      })),
    );
  } catch (error) {
    if (isCancelError(error)) {
      return { status: 'cancelled' };
    }
    return {
      status: 'error',
      message: 'CandyPlayer could not open the file picker. Try again from Files or iCloud Drive.',
    };
  }
}

function collectAudioFiles(directory: Directory, depth = 0): { name: string; uri: string; size: number | null }[] {
  if (depth > 8) {
    return [];
  }

  const found: { name: string; uri: string; size: number | null }[] = [];
  for (const item of directory.list()) {
    if (item instanceof Directory) {
      found.push(...collectAudioFiles(item, depth + 1));
      continue;
    }
    if (isAudioFileName(item.name)) {
      found.push({
        name: item.name,
        uri: item.uri,
        size: item.size ?? null,
      });
    }
  }
  return found;
}

async function importFolderOnWeb(): Promise<ImportOutcome> {
  const browserDocument = (
    globalThis as {
      document?: {
        createElement: (tag: string) => {
          type: string;
          multiple: boolean;
          accept: string;
          webkitdirectory: boolean;
          files: ArrayLike<{ name: string; size: number; type: string }> | null;
          onchange: ((event: unknown) => void) | null;
          oncancel: ((event: unknown) => void) | null;
          click: () => void;
        };
      };
    }
  ).document;

  const createObjectURL = (
    globalThis as {
      URL?: { createObjectURL: (file: unknown) => string };
    }
  ).URL?.createObjectURL;

  if (!browserDocument || !createObjectURL) {
    return importAudioFiles(true);
  }

  return new Promise((resolve) => {
    const input = browserDocument.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = 'audio/*,.mp3,.m4a,.wav,.flac,.aac';
    input.webkitdirectory = true;

    const finish = async () => {
      const files = Array.from(input.files ?? []);
      if (files.length === 0) {
        resolve({ status: 'cancelled' });
        return;
      }

      resolve(
        await tracksFromPicked(
          files.map((file) => ({
            name: file.name,
            uri: createObjectURL(file),
            size: file.size,
            mimeType: file.type,
          })),
        ),
      );
    };

    input.onchange = () => {
      void finish();
    };
    input.oncancel = () => {
      resolve({ status: 'cancelled' });
    };
    input.click();
  });
}

export async function importAudioFolder(): Promise<ImportOutcome> {
  if (Platform.OS === 'web') {
    try {
      return await importFolderOnWeb();
    } catch {
      return {
        status: 'error',
        message: 'This browser could not open a folder picker. Use Import Audio Files instead.',
      };
    }
  }

  try {
    const directory = await Directory.pickDirectoryAsync();
    const audioFiles = collectAudioFiles(directory);

    if (audioFiles.length === 0) {
      return {
        status: 'empty',
        message: `No MP3, M4A, WAV, or FLAC songs were found in “${directory.name}”.`,
      };
    }

    return tracksFromPicked(audioFiles);
  } catch (error) {
    if (isCancelError(error)) {
      return { status: 'cancelled' };
    }
    return {
      status: 'error',
      message: 'CandyPlayer could not read that folder. Try Import Audio Files and select the songs directly.',
    };
  }
}
