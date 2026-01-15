/**
 * GenerativeEngine.ts
 * ═══════════════════════════════════════════════════
 * The Seshego Atmosphere Engine (Tone.js AutoFilter Version)
 *
 * Translates live weather data from Seshego, Limpopo into
 * generative ambient sound using Tone.js AutoFilter.
 * This replaces manual LFO wiring to avoid AudioParam connection errors.
 *
 * - Temperature → Base Filter Frequency
 * - Wind Speed → Filter Modulation Speed
 */
import * as Tone from 'tone';

// State tracks
let autoFilter: Tone.AutoFilter | null = null;
let synth: Tone.FatOscillator | null = null;
let noise: Tone.Noise | null = null;
let isInitialized = false;
let updateInterval: ReturnType<typeof setInterval> | null = null;

// Coordinates for Seshego, Limpopo
const SESHEGO_LAT = -23.85;
const SESHEGO_LONG = 29.43;

// Export data for UI
export let currentWeatherData = {
  temperature: 0,
  windSpeed: 0,
  lastUpdated: null as Date | null,
};

function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  const clampedValue = Math.min(Math.max(value, inMin), inMax);
  return (
    ((clampedValue - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin
  );
}

export async function initAudio(): Promise<void> {
  if (isInitialized) return;

  try {
    await Tone.start();
    console.log("[SESHEGO_ENGINE] Audio Context Started via Tone.js");

    // 1. THE ATMOSPHERE (AutoFilter)
    // We use AutoFilter because it robustly handles the LFO->Filter connection internally.
    // This strictly prevents "param must be an AudioParam" errors.
    autoFilter = new Tone.AutoFilter({
        frequency: "0.1hz", // Rate of the LFO (Wind speed)
        baseFrequency: 200, // Starting limit of the filter (Temperature)
        octaves: 2.6,       // Depth of the modulation
        filter: {
            type: "lowpass",
            rolloff: -12,
            Q: 1
        }
    }).toDestination();
    
    // AutoFilter internal LFO needs to be started
    autoFilter.start();

    // 2. THE DRONE (Fat Sawtooth)
    synth = new Tone.FatOscillator("C2", "sawtooth", 40);
    synth.volume.value = -20;
    synth.connect(autoFilter);
    synth.start();

    // 3. THE WIND (Pink Noise)
    noise = new Tone.Noise("pink");
    noise.volume.value = -30;
    noise.connect(autoFilter);
    noise.start();

    isInitialized = true;
    console.log("[SESHEGO_ENGINE] Synthesis Graph Built Successfully (AutoFilter)");

    // Start Data Loop
    await fetchDataAndModulate();
    
    if (updateInterval) clearInterval(updateInterval);
    updateInterval = setInterval(fetchDataAndModulate, 600000); 

  } catch (err) {
    console.error("[SESHEGO_ENGINE] Init error:", err);
    throw err;
  }
}

async function fetchDataAndModulate(): Promise<void> {
  try {
    console.log("[SESHEGO_ENGINE] Fetching Weather Data...");
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${SESHEGO_LAT}&longitude=${SESHEGO_LONG}&current=temperature_2m,wind_speed_10m`;

    const response = await fetch(url);
    const data = await response.json();

    const temp = data.current.temperature_2m;
    const wind = data.current.wind_speed_10m;

    currentWeatherData = {
      temperature: temp,
      windSpeed: wind,
      lastUpdated: new Date(),
    };

    console.log(`[SESHEGO_ENGINE] DATA: Temp ${temp}°C, Wind ${wind} km/h`);
    
    window.dispatchEvent(
      new CustomEvent("seshego-weather-update", {
        detail: currentWeatherData,
      })
    );
    
    updateSound(temp, wind);
  } catch (error) {
    console.error("[SESHEGO_ENGINE] Data fetch error:", error);
  }
}

function updateSound(temp: number, wind: number): void {
  if (!autoFilter) return;

  // Temperature controls the Base Frequency (The "Floor" of the filter)
  // Low Temp = Darker sound (200Hz)
  // High Temp = Brighter sound (600Hz)
  const newBaseFreq = mapRange(temp, 0, 35, 200, 600);

  // Wind Speed controls the Modulation Rate (The "breathing" speed)
  // Low Wind = Slow breathing (0.05Hz)
  // High Wind = Fast, anxious breathing (2Hz)
  const newSpeed = mapRange(wind, 0, 30, 0.05, 2);

  const now = Tone.now();
  
  // Safe updates
  // baseFrequency is a property, not a Signal, so we just set it.
  if (autoFilter.baseFrequency !== undefined) {
      autoFilter.baseFrequency = newBaseFreq;
  }
  
  if (autoFilter.frequency) {
      // frequency is a Signal, so we can ramp it.
      if (typeof autoFilter.frequency.rampTo === 'function') {
         autoFilter.frequency.rampTo(newSpeed, 10, now);
      } else {
         // Fallback if it behaves like a property in this version
         autoFilter.frequency.value = newSpeed;
      }
  }

  console.log(`[SESHEGO_ENGINE] Updated: BaseFreq ${newBaseFreq.toFixed(0)}Hz, LFO Rate ${newSpeed.toFixed(2)}Hz`);
}

export function stopAudio(): void {
  Tone.Destination.mute = true;
}

export function startAudio(): void {
  Tone.Destination.mute = false;
}

export function isEngineInitialized(): boolean {
  return isInitialized;
}

export function isAudioPlaying(): boolean {
  return isInitialized && !Tone.Destination.mute;
}

export function disposeAudio(): void {
  if (updateInterval) {
    clearInterval(updateInterval);
    updateInterval = null;
  }
  if (synth) synth.dispose();
  if (noise) noise.dispose();
  if (autoFilter) autoFilter.dispose();
  isInitialized = false;
}
