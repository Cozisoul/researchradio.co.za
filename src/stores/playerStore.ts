import { atom } from 'nanostores';

// Is it playing?
export const isPlaying = atom(false);

// What is playing?
export const currentTrack = atom({
  title: "AWAITING SIGNAL...",
  artist: "SYSTEM_IDLE",
  url: ""
});

// The actual Audio HTML element
export let audioInstance: HTMLAudioElement | null = null;

export function setAudioInstance(audio: HTMLAudioElement) {
  audioInstance = audio;
}

export function togglePlay() {
  if (!audioInstance) return;
  if (isPlaying.get()) {
    audioInstance.pause();
    isPlaying.set(false);
  } else {
    // Only play if there is a URL
    if (currentTrack.get().url) {
      audioInstance.play();
      isPlaying.set(true);
    }
  }
}
