/**
 * playerStore.ts
 * ═══════════════════════════════════════════════════
 * Global state for the audio player.
 * Supports both MP3 playback and the Seshego Generative Engine.
 */
import { atom } from 'nanostores';

// Active source type
export type PlayerSource = 'mp3' | 'generative' | 'idle';

// Is it playing?
export const isPlaying = atom(false);

// What source is active?
export const activeSource = atom<PlayerSource>('idle');

// What is playing? (For MP3 mode)
export const currentTrack = atom({
  title: "AWAITING SIGNAL...",
  artist: "SYSTEM_IDLE",
  url: ""
});

// Weather data (For Generative mode)
export const weatherData = atom({
  temperature: 0,
  windSpeed: 0,
  lastUpdated: null as Date | null
});

// The actual Audio HTML element (for MP3 mode)
export let audioInstance: HTMLAudioElement | null = null;

// Generative engine control functions (set by radio.astro)
let generativeStartFn: (() => Promise<void>) | null = null;
let generativeStopFn: (() => void) | null = null;

export function setAudioInstance(audio: HTMLAudioElement) {
  audioInstance = audio;
}

/**
 * Register generative engine controls (called from radio.astro)
 */
export function registerGenerativeControls(
  startFn: () => Promise<void>,
  stopFn: () => void
) {
  generativeStartFn = startFn;
  generativeStopFn = stopFn;
}

/**
 * Toggle playback - works for both MP3 and generative modes
 */
export function togglePlay() {
  const source = activeSource.get();
  const playing = isPlaying.get();
  
  if (playing) {
    // Stop whatever is playing
    if (source === 'generative' && generativeStopFn) {
      generativeStopFn();
    } else if (source === 'mp3' && audioInstance) {
      audioInstance.pause();
    }
    isPlaying.set(false);
  } else {
    // Resume based on current source
    if (source === 'generative' && generativeStartFn) {
      generativeStartFn();
      isPlaying.set(true);
    } else if (source === 'mp3' && audioInstance && currentTrack.get().url) {
      audioInstance.play();
      isPlaying.set(true);
    }
    // If idle, do nothing (user needs to select a source first)
  }
}

/**
 * Set generative mode active
 */
export function setGenerativeActive(playing: boolean) {
  isPlaying.set(playing);
  activeSource.set(playing ? 'generative' : 'idle');
  
  // Stop MP3 if switching to generative
  if (playing && audioInstance && !audioInstance.paused) {
    audioInstance.pause();
  }
}

/**
 * Update weather data in store
 */
export function updateWeatherData(data: { temperature: number; windSpeed: number; lastUpdated: Date | null }) {
  weatherData.set(data);
}
