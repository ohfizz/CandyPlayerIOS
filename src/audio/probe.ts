import { createAudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';

export async function probeDuration(uri: string): Promise<number> {
  if (Platform.OS === 'web') {
    return probeWebDuration(uri);
  }

  const player = createAudioPlayer({ uri }, { updateInterval: 120 });
  try {
    const started = Date.now();
    while (Date.now() - started < 2500) {
      if (player.isLoaded && player.duration > 0) {
        return player.duration;
      }
      await wait(80);
    }
    return player.duration > 0 ? player.duration : 0;
  } catch {
    return 0;
  } finally {
    try {
      player.remove();
    } catch {
      // Player may already be released.
    }
  }
}

function probeWebDuration(uri: string): Promise<number> {
  return new Promise((resolve) => {
    const AudioCtor = (globalThis as { Audio?: typeof Audio }).Audio;
    if (!AudioCtor) {
      resolve(0);
      return;
    }
    const audio = new AudioCtor();
    const finish = (value: number) => {
      audio.src = '';
      resolve(Number.isFinite(value) && value > 0 ? value : 0);
    };
    const timer = setTimeout(() => finish(audio.duration), 2500);
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      clearTimeout(timer);
      finish(audio.duration);
    };
    audio.onerror = () => {
      clearTimeout(timer);
      finish(0);
    };
    audio.src = uri;
  });
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
