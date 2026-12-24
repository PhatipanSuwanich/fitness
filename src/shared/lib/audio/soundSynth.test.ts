import { afterEach, describe, expect, it } from 'vitest';
import { buildRestTimerWavBuffer, configureAmbientAudioSession } from './soundSynth';

function readAscii(view: DataView, offset: number, len: number): string {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += String.fromCharCode(view.getUint8(offset + i));
  }
  return out;
}

describe('buildRestTimerWavBuffer', () => {
  it('generates a valid 8kHz mono 8-bit PCM WAV header and sample length', () => {
    const buffer = buildRestTimerWavBuffer(10);
    const view = new DataView(buffer);

    expect(readAscii(view, 0, 4)).toBe('RIFF');
    expect(readAscii(view, 8, 4)).toBe('WAVE');
    expect(readAscii(view, 12, 4)).toBe('fmt ');
    expect(view.getUint16(20, true)).toBe(1); // PCM
    expect(view.getUint16(22, true)).toBe(1); // Mono
    expect(view.getUint32(24, true)).toBe(8000); // Sample rate
    expect(view.getUint16(34, true)).toBe(8); // 8-bit
    expect(readAscii(view, 36, 4)).toBe('data');

    const expectedSamples = Math.floor((10 + 1.0) * 8000);
    expect(view.getUint32(40, true)).toBe(expectedSamples);
    expect(buffer.byteLength).toBe(44 + expectedSamples);
  });

  it('embeds silence first, countdown beeps at -5..-1s, and final chime at durationSec', () => {
    const durationSec = 10;
    const buffer = buildRestTimerWavBuffer(durationSec);
    const pcm = new Uint8Array(buffer, 44);

    // Silence during first 4 seconds (index 1000..31000)
    let silentDeviation = 0;
    for (let i = 1000; i < 31000; i++) {
      silentDeviation = Math.max(silentDeviation, Math.abs(pcm[i] - 128));
    }
    expect(silentDeviation).toBe(0);

    // Countdown beep at t = 5s (sample 40000..40720)
    let beepDeviation = 0;
    for (let i = 40000; i < 40720; i++) {
      beepDeviation = Math.max(beepDeviation, Math.abs(pcm[i] - 128));
    }
    expect(beepDeviation).toBeGreaterThan(20);

    // Completion chime at t = 10s (sample 80000..84000)
    let chimeDeviation = 0;
    for (let i = 80000; i < 84000; i++) {
      chimeDeviation = Math.max(chimeDeviation, Math.abs(pcm[i] - 128));
    }
    expect(chimeDeviation).toBeGreaterThan(40);
  });
});

describe('configureAmbientAudioSession', () => {
  const originalNavigator = globalThis.navigator;

  afterEach(() => {
    Object.defineProperty(globalThis, 'navigator', {
      value: originalNavigator,
      configurable: true,
    });
  });

  it('sets navigator.audioSession.type to ambient so background music is not paused', () => {
    const mockAudioSession = { type: 'playback' };
    Object.defineProperty(globalThis, 'navigator', {
      value: { audioSession: mockAudioSession },
      configurable: true,
    });

    configureAmbientAudioSession();
    expect(mockAudioSession.type).toBe('ambient');
  });

  it('does not throw when navigator.audioSession is unsupported', () => {
    Object.defineProperty(globalThis, 'navigator', {
      value: {},
      configurable: true,
    });

    expect(() => configureAmbientAudioSession()).not.toThrow();
  });
});
