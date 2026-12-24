const SAMPLE_RATE = 8000;
const MAX_TRACK_SECONDS = 600; // 10 min safety cap (~4.8 MB mono 8-bit PCM)

let audioCtx: AudioContext | null = null;
let bgAudioEl: HTMLAudioElement | null = null;
let bgAudioUrl: string | null = null;
let bgTrackActive = false;

interface NavigatorWithAudioSession extends Navigator {
  audioSession?: {
    type: 'auto' | 'playback' | 'transient' | 'transient-solo' | 'ambient' | 'play-and-record';
  };
}

/**
 * Configures Web Audio to use the 'ambient' session on browsers that support
 * navigator.audioSession (e.g. Safari / iOS 17+ PWA) so short timer beeps mix
 * cleanly without pausing or interrupting background music/podcasts.
 */
export function configureAmbientAudioSession(): void {
  if (typeof navigator === 'undefined') return;
  const nav = navigator as NavigatorWithAudioSession;
  if (!nav.audioSession) return;
  try {
    if (nav.audioSession.type !== 'ambient') {
      nav.audioSession.type = 'ambient';
    }
  } catch {
    // Ignore unsupported or restricted audioSession states
  }
}

export function ensureAudioCtx(): void {
  if (typeof window === 'undefined') return;
  configureAmbientAudioSession();
  if (!audioCtx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AC) {
      audioCtx = new AC();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

export function playBeep(
  freq = 880,
  dur = 0.11,
  vol = 0.2,
  type: OscillatorType = 'sine',
  enabled = true,
): void {
  if (!enabled) return;
  try {
    ensureAudioCtx();
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch {
    // Ignore audio errors in restricted environments
  }
}

export function playRestCompleteChime(enabled = true): void {
  if (!enabled) return;
  playBeep(784, 0.15, 0.24, 'triangle', true);
  setTimeout(() => playBeep(987.77, 0.15, 0.24, 'triangle', true), 150);
  setTimeout(() => playBeep(1318.5, 0.38, 0.28, 'triangle', true), 300);
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

function mixTone(
  pcm: Uint8Array,
  startSec: number,
  durSec: number,
  freq: number,
  amplitude: number,
  decayPower = 1.6,
): void {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const length = Math.floor(durSec * SAMPLE_RATE);
  const endIdx = Math.min(pcm.length, startIdx + length);

  for (let i = startIdx; i < endIdx; i++) {
    const localT = (i - startIdx) / SAMPLE_RATE;
    const progress = localT / durSec;
    // Short 4ms attack to prevent click artifacts, smooth decay tail
    const attack = Math.min(1, localT / 0.004);
    const env = attack * Math.pow(Math.max(0, 1 - progress), decayPower);
    const sample = Math.sin(2 * Math.PI * freq * localT) * amplitude * env;
    const mixed = pcm[i] - 128 + sample;
    pcm[i] = Math.max(0, Math.min(255, Math.round(128 + mixed)));
  }
}

/**
 * Generates a mono 8-bit 8000 Hz WAV buffer containing:
 * - Silence until 5 seconds before completion
 * - 5-4-3-2-1 countdown beeps (660 Hz)
 * - 3-note ascending completion chime (G5 -> B5 -> E6) at `durationSec`
 *
 * Embedding all cues in a native <audio> media track allows mobile OS media engines
 * (iOS Safari / Android Chrome) to play the exact alerts even when JS timers are throttled
 * after switching to another app.
 */
export function buildRestTimerWavBuffer(durationSec: number): ArrayBuffer {
  const safeDuration = Math.max(1, Math.min(MAX_TRACK_SECONDS, Math.round(durationSec)));
  const totalSec = safeDuration + 1.0;
  const numSamples = Math.floor(totalSec * SAMPLE_RATE);
  const buffer = new ArrayBuffer(44 + numSamples);
  const view = new DataView(buffer);

  // Standard 44-byte RIFF/WAVE PCM header (mono, 8-bit unsigned)
  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + numSamples, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // Audio format = PCM
  view.setUint16(22, 1, true); // Channels = 1 (mono)
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE, true); // ByteRate = SampleRate * 1 * 1
  view.setUint16(32, 1, true); // BlockAlign = 1
  view.setUint16(34, 8, true); // BitsPerSample = 8
  writeAscii(view, 36, 'data');
  view.setUint32(40, numSamples, true);

  const pcm = new Uint8Array(buffer, 44, numSamples);
  pcm.fill(128); // Silence center for unsigned 8-bit PCM

  // 5-second countdown beeps
  for (let secLeft = 5; secLeft >= 1; secLeft--) {
    const startSec = safeDuration - secLeft;
    if (startSec >= 0) {
      mixTone(pcm, startSec, 0.09, 660, 56, 1.4);
    }
  }

  // Final 3-note completion chime (G5 -> B5 -> E6)
  mixTone(pcm, safeDuration, 0.15, 784, 72, 1.3);
  mixTone(pcm, safeDuration + 0.15, 0.15, 987.77, 76, 1.3);
  mixTone(pcm, safeDuration + 0.3, 0.5, 1318.51, 88, 1.5);

  return buffer;
}

function revokeBgUrl(): void {
  if (bgAudioUrl) {
    try {
      URL.revokeObjectURL(bgAudioUrl);
    } catch {
      // ignore
    }
    bgAudioUrl = null;
  }
}

function ensureBgAudioEl(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!bgAudioEl) {
    bgAudioEl = new Audio();
    bgAudioEl.preload = 'auto';
    bgAudioEl.loop = false;
    (bgAudioEl as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
    bgAudioEl.addEventListener('ended', () => {
      bgTrackActive = false;
      revokeBgUrl();
      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
        try {
          navigator.mediaSession.playbackState = 'none';
        } catch {
          // ignore
        }
      }
    });
  }
  return bgAudioEl;
}

export function isBackgroundRestAudioActive(): boolean {
  return bgTrackActive && bgAudioEl !== null && !bgAudioEl.paused && !bgAudioEl.ended;
}

export function startBackgroundRestAudio(remainingSec: number, exerciseName: string): boolean {
  if (typeof window === 'undefined' || typeof URL === 'undefined' || typeof Blob === 'undefined') {
    return false;
  }
  const el = ensureBgAudioEl();
  if (!el) return false;

  try {
    el.pause();
    revokeBgUrl();

    const wavBuffer = buildRestTimerWavBuffer(remainingSec);
    const blob = new Blob([wavBuffer], { type: 'audio/wav' });
    bgAudioUrl = URL.createObjectURL(blob);
    el.src = bgAudioUrl;
    el.currentTime = 0;

    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        if (typeof MediaMetadata !== 'undefined') {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: `พักระหว่างเซต — ${exerciseName || 'PPL Pro Tracker'}`,
            artist: 'PPL Pro Tracker',
            album: 'Rest Timer',
          });
        }
        navigator.mediaSession.playbackState = 'playing';
      } catch {
        // ignore unsupported mediaSession fields
      }
    }

    bgTrackActive = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        bgTrackActive = false;
      });
    }
    return true;
  } catch {
    bgTrackActive = false;
    revokeBgUrl();
    return false;
  }
}

export function stopBackgroundRestAudio(): void {
  bgTrackActive = false;
  if (bgAudioEl) {
    try {
      bgAudioEl.pause();
      bgAudioEl.removeAttribute('src');
      bgAudioEl.load();
    } catch {
      // ignore
    }
  }
  revokeBgUrl();
  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    try {
      navigator.mediaSession.playbackState = 'none';
    } catch {
      // ignore
    }
  }
}
