import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { sanitizeFileName } from '../audio/formats';
import {
  bytesToObjectUrl,
  deleteWebAudio,
  loadWebAudio,
  saveWebAudio,
  uriToBytes,
} from './webFiles';

function mimeFromName(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.mp3')) return 'audio/mpeg';
  if (lower.endsWith('.m4a') || lower.endsWith('.aac')) return 'audio/mp4';
  if (lower.endsWith('.wav')) return 'audio/wav';
  if (lower.endsWith('.flac')) return 'audio/flac';
  if (lower.endsWith('.ogg')) return 'audio/ogg';
  return 'audio/*';
}

function libraryDirectory(): Directory | null {
  if (Platform.OS === 'web') {
    return null;
  }
  const directory = new Directory(Paths.document, 'library');
  if (!directory.exists) {
    directory.create({ intermediates: true, idempotent: true });
  }
  return directory;
}

export async function persistBytes(
  id: string,
  fileName: string,
  bytes: Uint8Array,
): Promise<{ uri: string; size: number }> {
  if (Platform.OS === 'web') {
    const mimeType = mimeFromName(fileName);
    await saveWebAudio(id, bytes, mimeType);
    return { uri: bytesToObjectUrl(bytes, mimeType), size: bytes.byteLength };
  }

  const directory = libraryDirectory();
  if (!directory) {
    throw new Error('Library directory unavailable');
  }

  const destination = new File(directory, `${id}-${sanitizeFileName(fileName)}`);
  if (!destination.exists) {
    destination.create({ intermediates: true, overwrite: true });
  }
  await destination.write(bytes);
  return { uri: destination.uri, size: destination.size ?? bytes.byteLength };
}

export async function persistFromUri(
  id: string,
  fileName: string,
  sourceUri: string,
): Promise<{ uri: string; size: number | null }> {
  if (Platform.OS === 'web') {
    const bytes = await uriToBytes(sourceUri);
    return persistBytes(id, fileName, bytes);
  }

  const directory = libraryDirectory();
  if (!directory) {
    return { uri: sourceUri, size: null };
  }

  try {
    const destination = new File(directory, `${id}-${sanitizeFileName(fileName)}`);
    const source = new File(sourceUri);
    await source.copy(destination);
    return { uri: destination.uri, size: destination.size ?? null };
  } catch {
    return { uri: sourceUri, size: null };
  }
}

export async function restorePlayableUri(
  id: string,
  fileName: string,
  storedUri: string,
): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      const record = await loadWebAudio(id);
      if (record) {
        return bytesToObjectUrl(record.bytes, record.mimeType || mimeFromName(fileName));
      }
    } catch {
      // Fall through to the stored URI if IndexedDB is unavailable.
    }
    return storedUri || null;
  }

  try {
    const file = new File(storedUri);
    if (file.exists) {
      return storedUri;
    }
  } catch {
    return storedUri;
  }
  return storedUri;
}

export async function deletePersistedAudio(id: string, uri: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      await deleteWebAudio(id);
    } catch {
      // Ignore missing web records.
    }
    if (uri.startsWith('blob:')) {
      URL.revokeObjectURL(uri);
    }
    return;
  }

  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Keep going even if the file is already gone.
  }
}
