export const AUDIO_EXTENSIONS = [
  'mp3',
  'm4a',
  'aac',
  'wav',
  'flac',
  'aiff',
  'aif',
  'caf',
  'ogg',
] as const;

export const AUDIO_PICKER_TYPES = [
  'audio/*',
  'audio/mpeg',
  'audio/mp4',
  'audio/aac',
  'audio/x-m4a',
  'audio/wav',
  'audio/x-wav',
  'audio/flac',
  'audio/x-flac',
];

export function extensionFromName(fileName: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(fileName.trim());
  return match?.[1]?.toLowerCase() ?? '';
}

export function isAudioFileName(fileName: string, mimeType?: string | null): boolean {
  const extension = extensionFromName(fileName);
  if (AUDIO_EXTENSIONS.includes(extension as (typeof AUDIO_EXTENSIONS)[number])) {
    return true;
  }

  return Boolean(mimeType && mimeType.toLowerCase().startsWith('audio/'));
}

export function titleFromFileName(fileName: string): string {
  return fileName.replace(/\.[^/.]+$/, '').trim() || fileName;
}

export function parseFileMetadata(fileName: string): {
  title: string;
  artist: string;
  album: string;
} {
  const base = titleFromFileName(fileName).replace(/^\d+[\s._-]+/, '').trim();
  const dashed = base.split(/\s+[-–—]\s+/);

  if (dashed.length >= 2) {
    return {
      artist: dashed[0].trim() || 'Unknown Artist',
      title: dashed.slice(1).join(' - ').trim() || base,
      album: 'Unknown Album',
    };
  }

  return {
    title: base || fileName,
    artist: 'Unknown Artist',
    album: 'Unknown Album',
  };
}

export function formatFromFileName(fileName: string, mimeType?: string | null): string {
  const extension = extensionFromName(fileName);
  if (extension) {
    return extension.toUpperCase();
  }

  if (mimeType?.includes('mpeg')) return 'MP3';
  if (mimeType?.includes('mp4') || mimeType?.includes('m4a')) return 'M4A';
  if (mimeType?.includes('wav')) return 'WAV';
  if (mimeType?.includes('flac')) return 'FLAC';
  return 'AUDIO';
}

export function formatBytes(size: number | null): string {
  if (size == null || Number.isNaN(size) || size < 0) {
    return 'Unknown size';
  }
  if (size < 1024) {
    return `${size} B`;
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return '0:00';
  }
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const remainder = total % 60;
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

export function sanitizeFileName(fileName: string): string {
  const cleaned = fileName.replace(/[^\w.\- ()[\]]+/g, '_').trim();
  return cleaned || 'track';
}

export function createId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
