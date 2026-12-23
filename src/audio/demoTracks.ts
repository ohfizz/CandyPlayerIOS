import { persistBytes } from '../storage/files';
import type { Track } from '../types';
import { createId } from './formats';
import { midiToFreq, synthesizeWav, type WavNote } from './wav';

type DemoSpec = {
  fileName: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  artworkSeed: string;
  notes: WavNote[];
  noise?: number;
};

function melody(
  midis: number[],
  start: number,
  step: number,
  gain: number,
  type: WavNote['type'] = 'sine',
): WavNote[] {
  return midis.map((midi, index) => ({
    freq: midiToFreq(midi),
    start: start + index * step,
    duration: step * 0.92,
    gain,
    type,
  }));
}

function chord(midis: number[], start: number, duration: number, gain: number): WavNote[] {
  return midis.map((midi) => ({
    freq: midiToFreq(midi),
    start,
    duration,
    gain,
    type: 'triangle' as const,
  }));
}

const DEMOS: DemoSpec[] = [
  {
    fileName: 'Sugar Rush.wav',
    title: 'Sugar Rush',
    artist: 'Lila Bloom',
    album: 'Candy Hours',
    duration: 10,
    artworkSeed: 'demo-sugar-rush',
    noise: 0.035,
    notes: [
      ...chord([60, 64, 67], 0, 2.4, 0.08),
      ...chord([65, 69, 72], 2.4, 2.4, 0.08),
      ...chord([67, 71, 74], 4.8, 2.4, 0.08),
      ...chord([60, 64, 67, 72], 7.2, 2.6, 0.09),
      ...melody([72, 76, 79, 76, 74, 72, 71, 72, 76, 79, 81, 79, 76, 74, 72, 71], 0.1, 0.58, 0.16),
    ],
  },
  {
    fileName: 'Midnight Plum.wav',
    title: 'Midnight Plum',
    artist: 'Velvet Static',
    album: 'Afterglow',
    duration: 12,
    artworkSeed: 'demo-midnight-plum',
    notes: [
      ...chord([57, 60, 64], 0, 3, 0.1),
      ...chord([53, 57, 60], 3, 3, 0.1),
      ...chord([55, 59, 62], 6, 3, 0.1),
      ...chord([52, 55, 59], 9, 2.8, 0.1),
      ...melody([69, 67, 64, 62, 64, 67, 69, 72, 71, 69, 67, 64], 0.4, 0.9, 0.14, 'sine'),
    ],
  },
  {
    fileName: 'Bubblegum Drift.wav',
    title: 'Bubblegum Drift',
    artist: 'Honey Circuit',
    album: 'Soft Serve',
    duration: 9,
    artworkSeed: 'demo-bubblegum-drift',
    noise: 0.02,
    notes: [
      ...chord([62, 66, 69], 0, 2.2, 0.09),
      ...chord([64, 67, 71], 2.2, 2.2, 0.09),
      ...chord([59, 62, 66], 4.4, 2.2, 0.09),
      ...chord([62, 66, 69, 74], 6.6, 2.2, 0.1),
      ...melody([74, 73, 71, 69, 71, 73, 74, 78, 76, 74, 73, 71], 0.2, 0.7, 0.15, 'triangle'),
    ],
  },
];

export async function createDemoTracks(): Promise<Track[]> {
  const tracks: Track[] = [];

  for (const demo of DEMOS) {
    const id = createId('demo');
    const bytes = synthesizeWav({
      duration: demo.duration,
      notes: demo.notes,
      noise: demo.noise,
    });
    const stored = await persistBytes(id, demo.fileName, bytes);
    tracks.push({
      id,
      title: demo.title,
      artist: demo.artist,
      album: demo.album,
      fileName: demo.fileName,
      uri: stored.uri,
      format: 'WAV',
      size: stored.size,
      duration: demo.duration,
      importedAt: Date.now(),
      artworkSeed: demo.artworkSeed,
      isDemo: true,
    });
  }

  return tracks;
}
