import { clamp } from '@/shared';
import type { IKResult } from './types';

/**
 * Exact 2-Bone Inverse Kinematics Solver (Law of Cosines)
 * Computes natural elbow or knee joint coordinates (jx, jy)
 */
export function solveIK2Bone(
  ax: number,
  ay: number,
  tx: number,
  ty: number,
  L1: number,
  L2: number,
  bendDir: 1 | -1 = 1,
): IKResult {
  const dx = tx - ax;
  const dy = ty - ay;
  const rawDist = Math.hypot(dx, dy);
  const minD = Math.abs(L1 - L2) + 0.5;
  const maxD = L1 + L2 - 0.5;
  const d = clamp(rawDist, minD, maxD);

  const baseAngle = Math.atan2(dy, dx);
  const cosAngle = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const angleOffset = Math.acos(cosAngle) * bendDir;
  const jointAngle = baseAngle + angleOffset;

  const jx = ax + Math.cos(jointAngle) * L1;
  const jy = ay + Math.sin(jointAngle) * L1;
  const ex = ax + Math.cos(baseAngle) * d;
  const ey = ay + Math.sin(baseAngle) * d;
  return { jx, jy, ex, ey };
}
