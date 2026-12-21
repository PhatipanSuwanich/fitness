export interface RestAlertAction {
  sound: 'countdown' | 'complete' | null;
  vibratePattern: number | number[] | null;
}

export function getCountdownAlert(remainingSec: number, soundEnabled: boolean): RestAlertAction {
  if (remainingSec <= 0 || remainingSec > 5) {
    return { sound: null, vibratePattern: null };
  }

  if (soundEnabled) {
    return { sound: 'countdown', vibratePattern: null };
  }

  return {
    sound: null,
    vibratePattern: remainingSec === 1 ? [90, 40, 90] : 70,
  };
}

export function getCompletionAlert(soundEnabled: boolean): RestAlertAction {
  if (soundEnabled) {
    return { sound: 'complete', vibratePattern: [200, 100, 200, 100, 350] };
  }

  return { sound: null, vibratePattern: [240, 100, 240, 100, 420] };
}
