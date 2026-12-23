import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import { parseFileMetadata } from './formats';

export type ParsedMetadata = {
  title?: string;
  artist?: string;
  album?: string;
};

function decodeText(bytes: Uint8Array, encoding: number): string {
  if (encoding === 1 || encoding === 2) {
    const even = bytes.byteLength - (bytes.byteLength % 2);
    let output = '';
    for (let i = 0; i < even; i += 2) {
      const code = encoding === 2 ? (bytes[i] << 8) | bytes[i + 1] : bytes[i] | (bytes[i + 1] << 8);
      if (code === 0) break;
      output += String.fromCharCode(code);
    }
    return output.trim();
  }

  let output = '';
  for (let i = 0; i < bytes.length; i += 1) {
    if (bytes[i] === 0) break;
    output += String.fromCharCode(bytes[i]);
  }
  return output.trim();
}

function readId3(bytes: Uint8Array): ParsedMetadata {
  if (bytes.length < 10 || bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) {
    return {};
  }

  const version = bytes[3];
  const size =
    ((bytes[6] & 0x7f) << 21) |
    ((bytes[7] & 0x7f) << 14) |
    ((bytes[8] & 0x7f) << 7) |
    (bytes[9] & 0x7f);
  const end = Math.min(bytes.length, 10 + size);
  let offset = 10;
  const result: ParsedMetadata = {};

  while (offset + 10 <= end) {
    const id = String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]);
    if (!/^[A-Z0-9]{4}$/.test(id)) {
      break;
    }
    const frameSize =
      version === 4
        ? ((bytes[offset + 4] & 0x7f) << 21) |
          ((bytes[offset + 5] & 0x7f) << 14) |
          ((bytes[offset + 6] & 0x7f) << 7) |
          (bytes[offset + 7] & 0x7f)
        : (bytes[offset + 4] << 24) |
          (bytes[offset + 5] << 16) |
          (bytes[offset + 6] << 8) |
          bytes[offset + 7];
    if (frameSize <= 0 || offset + 10 + frameSize > end) {
      break;
    }
    const encoding = bytes[offset + 10];
    const payload = bytes.subarray(offset + 11, offset + 10 + frameSize);
    const text = decodeText(payload, encoding);
    if (id === 'TIT2' && text) result.title = text;
    if (id === 'TPE1' && text) result.artist = text;
    if (id === 'TALB' && text) result.album = text;
    offset += 10 + frameSize;
  }

  return result;
}

async function readPrefix(uri: string, length: number): Promise<Uint8Array | null> {
  try {
    if (Platform.OS === 'web') {
      const response = await fetch(uri);
      const buffer = await response.arrayBuffer();
      return new Uint8Array(buffer).subarray(0, length);
    }
    const file = new File(uri);
    if (!file.exists) {
      return null;
    }
    const bytes = await file.bytes();
    return bytes.subarray(0, Math.min(length, bytes.byteLength));
  } catch {
    return null;
  }
}

export async function readTrackMetadata(
  uri: string,
  fileName: string,
): Promise<{ title: string; artist: string; album: string }> {
  const fallback = parseFileMetadata(fileName);
  const prefix = await readPrefix(uri, 256 * 1024);
  if (!prefix) {
    return fallback;
  }
  const tagged = readId3(prefix);
  return {
    title: tagged.title || fallback.title,
    artist: tagged.artist || fallback.artist,
    album: tagged.album || fallback.album,
  };
}
