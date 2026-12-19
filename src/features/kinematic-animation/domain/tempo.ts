import { easeInOutCubic, easeInOutSine } from '@/shared';
import type { AnimPhase, TempoState } from './types';

/**
 * Hypertrophy 3-Phase Tempo Engine (4.0s Cycle)
 * 0.00 - 0.25 (1.0s): Concentric (p: 0 -> 1)
 * 0.25 - 0.45 (0.8s): Peak Squeeze (p: 1.0, pulsing neon aura)
 * 0.45 - 1.00 (2.2s): Eccentric (p: 1 -> 0 slow resistance)
 */
export function computeHypertrophyTempo(phaseTimeSec: number): TempoState {
  const cycle = 4.0;
  const u = (((phaseTimeSec % cycle) + cycle) % cycle) / cycle;
  let p = 0;
  let phase: AnimPhase = 'concentric';
  let squeeze = 0;

  if (u < 0.25) {
    phase = 'concentric';
    const t = u / 0.25;
    p = easeInOutCubic(t);
    squeeze = p * 0.65;
  } else if (u < 0.45) {
    phase = 'squeeze';
    const t = (u - 0.25) / 0.2;
    p = 1.0;
    squeeze = 0.85 + 0.15 * Math.sin(t * Math.PI * 3);
  } else {
    phase = 'eccentric';
    const t = (u - 0.45) / 0.55;
    p = 1.0 - easeInOutSine(t);
    squeeze = p * 0.55;
  }

  return { u, p, phase, squeeze };
}
