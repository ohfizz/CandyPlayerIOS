import type { Track } from '../types';

export function formatBadge(track: Track): string {
  const format = (track.format || 'AUDIO').toUpperCase();
  if (format === 'WAV') {
    return 'WAV · PCM';
  }
  return format;
}
