import { describe, expect, it } from 'vitest';
import { solveIK2Bone } from './ikSolver';
import { computeHypertrophyTempo } from './tempo';

describe('Kinematic Animation Domain', () => {
  it('computes 3-phase hypertrophy tempo across the 4.0s cycle', () => {
    const concentric = computeHypertrophyTempo(0.5);
    expect(concentric.phase).toBe('concentric');
    expect(concentric.p).toBeGreaterThan(0);
    expect(concentric.p).toBeLessThan(1);

    const squeeze = computeHypertrophyTempo(1.4);
    expect(squeeze.phase).toBe('squeeze');
    expect(squeeze.p).toBe(1);
    expect(squeeze.squeeze).toBeGreaterThanOrEqual(0.7);
    expect(squeeze.squeeze).toBeLessThanOrEqual(1);

    const eccentric = computeHypertrophyTempo(2.9);
    expect(eccentric.phase).toBe('eccentric');
    expect(eccentric.p).toBeGreaterThan(0);
    expect(eccentric.p).toBeLessThan(1);
  });

  it('solves 2-bone inverse kinematics preserving segment lengths', () => {
    const L1 = 34;
    const L2 = 34;
    const res = solveIK2Bone(100, 100, 140, 120, L1, L2, 1);

    const dist1 = Math.hypot(res.jx - 100, res.jy - 100);
    const dist2 = Math.hypot(res.ex - res.jx, res.ey - res.jy);

    expect(dist1).toBeCloseTo(L1, 4);
    expect(dist2).toBeCloseTo(L2, 4);
  });
});
