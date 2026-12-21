import { describe, expect, it } from 'vitest';
import { getCompletionAlert, getCountdownAlert } from './restAlerts';

describe('restAlerts', () => {
  it('returns no alert outside the 1..5 second countdown window', () => {
    expect(getCountdownAlert(6, true)).toEqual({ sound: null, vibratePattern: null });
    expect(getCountdownAlert(6, false)).toEqual({ sound: null, vibratePattern: null });
    expect(getCountdownAlert(0, true)).toEqual({ sound: null, vibratePattern: null });
    expect(getCountdownAlert(0, false)).toEqual({ sound: null, vibratePattern: null });
    expect(getCountdownAlert(-1, false)).toEqual({ sound: null, vibratePattern: null });
  });

  it('plays countdown beep without vibration when sound is enabled', () => {
    for (const sec of [5, 4, 3, 2, 1]) {
      expect(getCountdownAlert(sec, true)).toEqual({ sound: 'countdown', vibratePattern: null });
    }
  });

  it('vibrates instead of playing sound during countdown when muted', () => {
    for (const sec of [5, 4, 3, 2]) {
      expect(getCountdownAlert(sec, false)).toEqual({ sound: null, vibratePattern: 70 });
    }
    expect(getCountdownAlert(1, false)).toEqual({ sound: null, vibratePattern: [90, 40, 90] });
  });

  it('returns completion sound + vibration when sound is enabled, and stronger vibration only when muted', () => {
    expect(getCompletionAlert(true)).toEqual({
      sound: 'complete',
      vibratePattern: [200, 100, 200, 100, 350],
    });
    expect(getCompletionAlert(false)).toEqual({
      sound: null,
      vibratePattern: [240, 100, 240, 100, 420],
    });
  });
});
