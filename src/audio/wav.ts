export type WavNote = {
  freq: number;
  start: number;
  duration: number;
  gain?: number;
  type?: 'sine' | 'triangle' | 'square';
};

function oscillator(type: WavNote['type'], phase: number): number {
  const wrapped = phase - Math.floor(phase);
  if (type === 'square') {
    return wrapped < 0.5 ? 1 : -1;
  }
  if (type === 'triangle') {
    return 1 - 4 * Math.abs(wrapped - 0.5);
  }
  return Math.sin(wrapped * Math.PI * 2);
}

function envelope(time: number, duration: number): number {
  const attack = Math.min(0.03, duration * 0.18);
  const release = Math.min(0.18, duration * 0.35);
  if (time < attack) {
    return time / attack;
  }
  if (time > duration - release) {
    return Math.max(0, (duration - time) / release);
  }
  return 1;
}

export function synthesizeWav(options: {
  duration: number;
  sampleRate?: number;
  notes: WavNote[];
  noise?: number;
}): Uint8Array {
  const sampleRate = options.sampleRate ?? 22050;
  const totalSamples = Math.max(1, Math.floor(options.duration * sampleRate));
  const samples = new Float32Array(totalSamples);

  for (const note of options.notes) {
    const start = Math.max(0, Math.floor(note.start * sampleRate));
    const length = Math.max(1, Math.floor(note.duration * sampleRate));
    const gain = note.gain ?? 0.18;
    for (let i = 0; i < length; i += 1) {
      const index = start + i;
      if (index >= totalSamples) {
        break;
      }
      const time = i / sampleRate;
      const phase = (note.freq * time) % 1;
      samples[index] += oscillator(note.type, phase) * gain * envelope(time, note.duration);
    }
  }

  if (options.noise) {
    for (let i = 0; i < totalSamples; i += 1) {
      const beat = i / sampleRate;
      const hat = Math.sin(beat * Math.PI * 8) > 0.92 ? 1 : 0;
      samples[i] += (Math.random() * 2 - 1) * options.noise * hat;
    }
  }

  let peak = 0.0001;
  for (let i = 0; i < totalSamples; i += 1) {
    peak = Math.max(peak, Math.abs(samples[i]));
  }
  const normalize = 0.86 / peak;

  const dataSize = totalSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) {
      view.setUint8(offset + i, value.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < totalSamples; i += 1) {
    const clipped = Math.max(-1, Math.min(1, samples[i] * normalize));
    view.setInt16(offset, clipped < 0 ? clipped * 0x8000 : clipped * 0x7fff, true);
    offset += 2;
  }

  return new Uint8Array(buffer);
}

export function midiToFreq(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}
