import type { AnimType } from '@/entities/exercise';
import { lerp } from '@/shared';
import { solveIK2Bone } from '../domain/ikSolver';
import type { TempoState } from '../domain/types';
import {
  drawBench,
  drawCableTower,
  drawDumbbell,
  drawForceVector,
  drawFrontTorso,
  drawHead,
  drawJointCap,
  drawLimb,
  drawMuscleGlow,
  drawSideTorso,
  drawSmithFrame,
  roundRectPath,
} from './primitives';

export function renderExerciseCanvas(
  canvas: HTMLCanvasElement,
  animType: AnimType,
  accentColor: string,
  tempo: TempoState,
  showVectors: boolean,
  timeSec: number,
): void {
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.scale(dpr, dpr);

  const W = rect.width;
  const H = rect.height;
  const scale = Math.min(W / 360, H / 190);
  const offX = (W - 360 * scale) / 2;
  const offY = (H - 190 * scale) / 2;

  const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.4, 15, W * 0.5, H * 0.5, W * 0.72);
  bgGrad.addColorStop(0, '#111c33');
  bgGrad.addColorStop(1, '#060c18');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.055)';
  ctx.lineWidth = 1;
  const step = 22 * scale;
  for (let gx = offX % step; gx < W; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = offY % step; gy < H; gy += step) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  ctx.translate(offX, offY);
  ctx.scale(scale, scale);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(24, 175);
  ctx.lineTo(336, 175);
  ctx.stroke();

  const { p, squeeze } = tempo;

  switch (animType) {
    case 'incline_press': {
      drawBench(ctx, 118, 92, 188, 134, 224, 134);
      drawLimb(ctx, 194, 128, 228, 132, 9, 7, '#94a3b8', '#475569');
      drawLimb(ctx, 228, 132, 236, 172, 7, 5, '#94a3b8', '#475569');
      const shX = 148, shY = 98, hipX = 192, hipY = 126;
      drawSideTorso(ctx, hipX, hipY, shX, shY, -1.15);
      drawHead(ctx, 130, 84, 10, 1);
      const railTopX = 172, railTopY = 18, railBotX = 192, railBotY = 175;
      const barX = lerp(183, 175, p);
      const barY = lerp(103, 46, p);
      if (showVectors) drawMuscleGlow(ctx, 162, 98, 20, 11, 0.52, accentColor, squeeze);
      const ik = solveIK2Bone(shX, shY, barX, barY, 34, 34, 1);
      drawLimb(ctx, shX, shY, ik.jx, ik.jy, 7, 5.5);
      drawLimb(ctx, ik.jx, ik.jy, ik.ex, ik.ey, 5.5, 4.5);
      drawJointCap(ctx, shX, shY, 6.5);
      drawJointCap(ctx, ik.jx, ik.jy, 4.8);
      drawSmithFrame(ctx, railTopX, railTopY, railBotX, railBotY, barX, barY, accentColor);
      if (showVectors) drawForceVector(ctx, 212, 102, 204, 46, accentColor, timeSec);
      break;
    }

    case 'flat_press': {
      drawBench(ctx, 105, 134, 232, 134);
      drawLimb(ctx, 214, 128, 246, 134, 9, 7);
      drawLimb(ctx, 246, 134, 250, 172, 7, 5);
      const shX = 144, shY = 124, hipX = 212, hipY = 126;
      drawSideTorso(ctx, hipX, hipY, shX, shY, -1.15);
      drawHead(ctx, 119, 121, 10, 1);
      const barX = lerp(164, 161, p);
      const barY = lerp(114, 58, p);
      if (showVectors) drawMuscleGlow(ctx, 162, 120, 22, 11, 0, accentColor, squeeze);
      const ik = solveIK2Bone(shX, shY, barX, barY, 35, 35, 1);
      drawLimb(ctx, shX, shY, ik.jx, ik.jy, 7, 5.5);
      drawLimb(ctx, ik.jx, ik.jy, ik.ex, ik.ey, 5.5, 4.5);
      drawJointCap(ctx, shX, shY, 6.5);
      drawJointCap(ctx, ik.jx, ik.jy, 4.8);
      drawSmithFrame(ctx, 158, 16, 168, 175, barX, barY, accentColor);
      if (showVectors) drawForceVector(ctx, 198, 112, 194, 56, accentColor, timeSec);
      break;
    }

    case 'low_to_high_fly': {
      const cx = 180;
      drawLimb(ctx, cx - 9, 112, cx - 14, 144, 8, 6.5);
      drawLimb(ctx, cx - 14, 144, cx - 16, 173, 6.5, 5);
      drawLimb(ctx, cx + 9, 112, cx + 14, 144, 8, 6.5);
      drawLimb(ctx, cx + 14, 144, cx + 16, 173, 6.5, 5);
      drawFrontTorso(ctx, cx, 66, 114, 22, 13);
      drawHead(ctx, cx, 46, 10, 0);
      const handLX = lerp(116, 168, p), handLY = lerp(112, 54, p);
      const handRX = lerp(244, 192, p), handRY = lerp(112, 54, p);
      drawCableTower(ctx, 56, 162, handLX, handLY, accentColor, p);
      drawCableTower(ctx, 304, 162, handRX, handRY, accentColor, p);
      if (showVectors) drawMuscleGlow(ctx, cx, 71, 22, 10, 0, accentColor, squeeze);
      const elbowLX = lerp(cx - 44, cx - 28, p), elbowLY = lerp(94, 72, p);
      const elbowRX = lerp(cx + 44, cx + 28, p), elbowRY = lerp(94, 72, p);
      drawLimb(ctx, cx - 21, 68, elbowLX, elbowLY, 6.5, 5.2);
      drawLimb(ctx, elbowLX, elbowLY, handLX, handLY, 5.2, 4.2);
      drawLimb(ctx, cx + 21, 68, elbowRX, elbowRY, 6.5, 5.2);
      drawLimb(ctx, elbowRX, elbowRY, handRX, handRY, 5.2, 4.2);
      drawJointCap(ctx, elbowLX, elbowLY, 4.2);
      drawJointCap(ctx, elbowRX, elbowRY, 4.2);
      drawJointCap(ctx, handLX, handLY, 4.5, accentColor);
      drawJointCap(ctx, handRX, handRY, 4.5, accentColor);
      if (showVectors) {
        drawForceVector(ctx, 114, 102, 158, 60, accentColor, timeSec);
        drawForceVector(ctx, 246, 102, 202, 60, accentColor, timeSec);
      }
      break;
    }

    case 'high_to_low_fly': {
      const cx = 180;
      drawLimb(ctx, cx - 9, 112, cx - 14, 144, 8, 6.5);
      drawLimb(ctx, cx - 14, 144, cx - 16, 173, 6.5, 5);
      drawLimb(ctx, cx + 9, 112, cx + 14, 144, 8, 6.5);
      drawLimb(ctx, cx + 14, 144, cx + 16, 173, 6.5, 5);
      drawFrontTorso(ctx, cx, 64, 112, 22, 13);
      drawHead(ctx, cx, 45, 10, 0);
      const handLX = lerp(114, 170, p), handLY = lerp(52, 112, p);
      const handRX = lerp(246, 190, p), handRY = lerp(52, 112, p);
      drawCableTower(ctx, 56, 26, handLX, handLY, accentColor, p);
      drawCableTower(ctx, 304, 26, handRX, handRY, accentColor, p);
      if (showVectors) drawMuscleGlow(ctx, cx, 84, 20, 9, 0, accentColor, squeeze);
      const elbowLX = lerp(cx - 46, cx - 28, p), elbowLY = lerp(58, 92, p);
      const elbowRX = lerp(cx + 46, cx + 28, p), elbowRY = lerp(58, 92, p);
      drawLimb(ctx, cx - 21, 66, elbowLX, elbowLY, 6.5, 5.2);
      drawLimb(ctx, elbowLX, elbowLY, handLX, handLY, 5.2, 4.2);
      drawLimb(ctx, cx + 21, 66, elbowRX, elbowRY, 6.5, 5.2);
      drawLimb(ctx, elbowRX, elbowRY, handRX, handRY, 5.2, 4.2);
      drawJointCap(ctx, elbowLX, elbowLY, 4.2);
      drawJointCap(ctx, elbowRX, elbowRY, 4.2);
      drawJointCap(ctx, handLX, handLY, 4.5, accentColor);
      drawJointCap(ctx, handRX, handRY, 4.5, accentColor);
      if (showVectors) {
        drawForceVector(ctx, 118, 64, 160, 108, accentColor, timeSec);
        drawForceVector(ctx, 242, 64, 200, 108, accentColor, timeSec);
      }
      break;
    }

    case 'mid_crossover': {
      const cx = 180;
      drawLimb(ctx, cx - 9, 112, cx - 14, 144, 8, 6.5);
      drawLimb(ctx, cx - 14, 144, cx - 16, 173, 6.5, 5);
      drawLimb(ctx, cx + 9, 112, cx + 14, 144, 8, 6.5);
      drawLimb(ctx, cx + 14, 144, cx + 16, 173, 6.5, 5);
      drawFrontTorso(ctx, cx, 64, 112, 22, 13);
      drawHead(ctx, cx, 45, 10, 0);
      const handLX = lerp(112, 190, p), handLY = 82;
      const handRX = lerp(248, 170, p), handRY = 88;
      drawCableTower(ctx, 50, 84, handLX, handLY, accentColor, p);
      drawCableTower(ctx, 310, 84, handRX, handRY, accentColor, p);
      if (showVectors) drawMuscleGlow(ctx, cx, 80, 12, 18, 0, accentColor, squeeze);
      const elbowLX = lerp(cx - 48, cx - 22, p), elbowLY = lerp(78, 86, p);
      const elbowRX = lerp(cx + 48, cx + 22, p), elbowRY = lerp(78, 90, p);
      drawLimb(ctx, cx - 21, 66, elbowLX, elbowLY, 6.5, 5.2);
      drawLimb(ctx, elbowLX, elbowLY, handLX, handLY, 5.2, 4.2);
      drawLimb(ctx, cx + 21, 66, elbowRX, elbowRY, 6.5, 5.2);
      drawLimb(ctx, elbowRX, elbowRY, handRX, handRY, 5.2, 4.2);
      drawJointCap(ctx, elbowLX, elbowLY, 4.2);
      drawJointCap(ctx, elbowRX, elbowRY, 4.2);
      drawJointCap(ctx, handLX, handLY, 4.5, accentColor);
      drawJointCap(ctx, handRX, handRY, 4.5, accentColor);
      if (showVectors) {
        drawForceVector(ctx, 118, 72, 166, 72, accentColor, timeSec);
        drawForceVector(ctx, 242, 72, 194, 72, accentColor, timeSec);
      }
      break;
    }

    case 'pec_deck': {
      const cx = 180, cy = 128;
      ctx.fillStyle = '#334155';
      roundRectPath(ctx, cx - 34, cy + 16, 68, 16, 6);
      ctx.fill();
      const pivLX = cx - 48, pivRX = cx + 48, pivY = cy + 6;
      drawJointCap(ctx, pivLX, pivY, 7, '#475569');
      drawJointCap(ctx, pivRX, pivY, 7, '#475569');
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 40, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      drawHead(ctx, cx, cy + 4, 13, 0);
      if (showVectors) drawMuscleGlow(ctx, cx, cy - 16, 26, 13, 0, accentColor, squeeze);
      const angL = lerp(-2.72, -1.72, p);
      const angR = lerp(-0.42, -1.42, p);
      const elbowLX = pivLX + Math.cos(angL) * 44, elbowLY = pivY + Math.sin(angL) * 44;
      const elbowRX = pivRX + Math.cos(angR) * 44, elbowRY = pivY + Math.sin(angR) * 44;
      const padLX = pivLX + Math.cos(angL) * 74, padLY = pivY + Math.sin(angL) * 74;
      const padRX = pivRX + Math.cos(angR) * 74, padRY = pivY + Math.sin(angR) * 74;
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pivLX, pivY);
      ctx.lineTo(padLX, padLY);
      ctx.moveTo(pivRX, pivY);
      ctx.lineTo(padRX, padRY);
      ctx.stroke();
      drawLimb(ctx, cx - 34, cy - 2, elbowLX, elbowLY, 7.5, 6);
      drawLimb(ctx, elbowLX, elbowLY, padLX, padLY, 6, 4.8);
      drawLimb(ctx, cx + 34, cy - 2, elbowRX, elbowRY, 7.5, 6);
      drawLimb(ctx, elbowRX, elbowRY, padRX, padRY, 6, 4.8);
      drawJointCap(ctx, padLX, padLY, 6, accentColor);
      drawJointCap(ctx, padRX, padRY, 6, accentColor);
      if (showVectors) {
        drawForceVector(ctx, 115, 58, 166, 52, accentColor, timeSec);
        drawForceVector(ctx, 245, 58, 194, 52, accentColor, timeSec);
      }
      break;
    }

    case 'cable_lateral': {
      const cx = 188;
      drawLimb(ctx, cx - 9, 112, cx - 12, 144, 8, 6.5);
      drawLimb(ctx, cx - 12, 144, cx - 13, 173, 6.5, 5);
      drawLimb(ctx, cx + 9, 112, cx + 12, 144, 8, 6.5);
      drawLimb(ctx, cx + 12, 144, cx + 13, 173, 6.5, 5);
      drawFrontTorso(ctx, cx, 64, 112, 21, 13);
      drawHead(ctx, cx, 44, 10, 0);
      drawLimb(ctx, cx - 20, 68, cx - 28, 92, 6, 5);
      drawLimb(ctx, cx - 28, 92, cx - 15, 108, 5, 4);
      const shX = cx + 20, shY = 67;
      const armAngle = lerp(1.42, -0.08, p);
      const handX = shX + Math.cos(armAngle) * 60;
      const handY = shY + Math.sin(armAngle) * 60;
      drawCableTower(ctx, 84, 162, handX, handY, accentColor, p);
      if (showVectors) drawMuscleGlow(ctx, shX + 3, shY - 2, 14, 12, 0, accentColor, squeeze);
      const ik = solveIK2Bone(shX, shY, handX, handY, 31, 31, 1);
      drawLimb(ctx, shX, shY, ik.jx, ik.jy, 6.8, 5.2);
      drawLimb(ctx, ik.jx, ik.jy, handX, handY, 5.2, 4.2);
      drawJointCap(ctx, shX, shY, 6.5);
      drawJointCap(ctx, handX, handY, 4.5, accentColor);
      if (showVectors) drawForceVector(ctx, 256, 110, 276, 62, accentColor, timeSec);
      break;
    }

    case 'machine_shoulder_press': {
      const cx = 180;
      // Machine vertical frame & backrest
      ctx.fillStyle = '#1e293b';
      roundRectPath(ctx, cx - 22, 62, 44, 72, 8);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#334155';
      roundRectPath(ctx, cx - 28, 134, 56, 10, 4);
      ctx.fill();
      ctx.fillRect(cx - 5, 144, 10, 31);

      // Seated legs
      drawLimb(ctx, cx - 10, 134, cx - 18, 154, 8, 6.5, '#94a3b8', '#475569');
      drawLimb(ctx, cx - 18, 154, cx - 20, 173, 6.5, 5, '#94a3b8', '#475569');
      drawLimb(ctx, cx + 10, 134, cx + 18, 154, 8, 6.5, '#94a3b8', '#475569');
      drawLimb(ctx, cx + 18, 154, cx + 20, 173, 6.5, 5, '#94a3b8', '#475569');

      // Torso & head
      drawFrontTorso(ctx, cx, 82, 132, 22, 13);
      drawHead(ctx, cx, 62, 10, 0);

      // Machine lever arms moving vertically along converging arc
      const handLX = lerp(cx - 46, cx - 26, p);
      const handRX = lerp(cx + 46, cx + 26, p);
      const handY = lerp(74, 24, p);
      const pivLX = cx - 64;
      const pivRX = cx + 64;
      const pivY = 86;

      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pivLX, 174);
      ctx.lineTo(pivLX, pivY);
      ctx.lineTo(handLX, handY);
      ctx.moveTo(pivRX, 174);
      ctx.lineTo(pivRX, pivY);
      ctx.lineTo(handRX, handY);
      ctx.stroke();
      drawJointCap(ctx, pivLX, pivY, 5.5, '#64748b');
      drawJointCap(ctx, pivRX, pivY, 5.5, '#64748b');

      if (showVectors) {
        drawMuscleGlow(ctx, cx - 22, 81, 13, 11, 0, accentColor, squeeze);
        drawMuscleGlow(ctx, cx + 22, 81, 13, 11, 0, accentColor, squeeze);
      }

      const ikL = solveIK2Bone(cx - 21, 84, handLX, handY, 31, 31, -1);
      const ikR = solveIK2Bone(cx + 21, 84, handRX, handY, 31, 31, 1);
      drawLimb(ctx, cx - 21, 84, ikL.jx, ikL.jy, 6.8, 5.4);
      drawLimb(ctx, ikL.jx, ikL.jy, handLX, handY, 5.4, 4.4);
      drawLimb(ctx, cx + 21, 84, ikR.jx, ikR.jy, 6.8, 5.4);
      drawLimb(ctx, ikR.jx, ikR.jy, handRX, handY, 5.4, 4.4);
      drawJointCap(ctx, ikL.jx, ikL.jy, 4.5);
      drawJointCap(ctx, ikR.jx, ikR.jy, 4.5);
      drawJointCap(ctx, handLX, handY, 5.2, accentColor);
      drawJointCap(ctx, handRX, handY, 5.2, accentColor);

      if (showVectors) {
        drawForceVector(ctx, cx - 52, 72, cx - 38, 26, accentColor, timeSec);
        drawForceVector(ctx, cx + 52, 72, cx + 38, 26, accentColor, timeSec);
      }
      break;
    }

    case 'triceps_pushdown': {
      const hipX = 216, hipY = 110, shX = 210, shY = 66;
      drawLimb(ctx, hipX, hipY, hipX - 4, 143, 8.5, 6.5);
      drawLimb(ctx, hipX - 4, 143, hipX - 8, 173, 6.5, 5);
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX - 4, 46, 10, -1);
      const elX = 205, elY = 98;
      const foreAng = lerp(Math.PI * 2 - 2.35, 1.72, p);
      const handX = elX + Math.cos(foreAng) * 32;
      const handY = elY + Math.sin(foreAng) * 32;
      drawCableTower(ctx, 112, 22, handX, handY, accentColor, p);
      if (showVectors) drawMuscleGlow(ctx, 214, 82, 8, 15, 0.1, accentColor, squeeze);
      drawLimb(ctx, shX, shY, elX, elY, 7, 5.5);
      drawLimb(ctx, elX, elY, handX, handY, 5.5, 4.5);
      drawJointCap(ctx, elX, elY, 5, '#e2e8f0');
      drawJointCap(ctx, handX, handY, 4.5, accentColor);
      if (showVectors) drawForceVector(ctx, 162, 86, 176, 134, accentColor, timeSec);
      break;
    }

    case 'overhead_cable_triceps': {
      const hipX = 194, hipY = 116, shX = 210, shY = 76;
      // Staggered stance facing right (away from cable tower)
      drawLimb(ctx, hipX, hipY, 178, 144, 8.5, 6.5, '#64748b', '#334155');
      drawLimb(ctx, 178, 144, 166, 173, 6.5, 4.8, '#64748b', '#334155');
      drawLimb(ctx, hipX, hipY, 212, 144, 8.5, 6.8);
      drawLimb(ctx, 212, 144, 218, 173, 6.8, 5);
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 8, 60, 10, 1);

      // Fixed overhead elbow; forearm extends from behind head to overhead forward
      const elX = 220, elY = 46;
      const foreAng = lerp(2.82, 5.82, p);
      const handX = elX + Math.cos(foreAng) * 30;
      const handY = elY + Math.sin(foreAng) * 30;

      drawCableTower(ctx, 96, 114, handX, handY, accentColor, p);
      if (showVectors) {
        drawMuscleGlow(ctx, 211, 60, 8, 15, 0.32, accentColor, 0.25 + squeeze * 0.75);
      }
      drawLimb(ctx, shX, shY, elX, elY, 7, 5.5);
      drawLimb(ctx, elX, elY, handX, handY, 5.5, 4.4);
      drawJointCap(ctx, shX, shY, 6);
      drawJointCap(ctx, elX, elY, 5, '#e2e8f0');
      drawJointCap(ctx, handX, handY, 4.8, accentColor);

      if (showVectors) drawForceVector(ctx, 214, 22, 260, 26, accentColor, timeSec);
      break;
    }

    case 'lat_pulldown': {
      const cx = 180;
      ctx.fillStyle = '#334155';
      roundRectPath(ctx, cx - 28, 136, 56, 10, 4);
      ctx.fill();
      ctx.fillRect(cx - 5, 146, 10, 29);
      roundRectPath(ctx, cx - 34, 120, 68, 8, 4);
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - 50, 10, 100, 7);
      drawJointCap(ctx, cx, 18, 5.5, accentColor);
      const barY = lerp(34, 76, p);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, 18);
      ctx.lineTo(cx, barY);
      ctx.stroke();
      drawFrontTorso(ctx, cx, 78, 132, 24, 14);
      drawHead(ctx, cx, 58, 10, 0);
      if (showVectors) {
        drawMuscleGlow(ctx, cx - 18, 96, 11, 20, -0.22, accentColor, squeeze);
        drawMuscleGlow(ctx, cx + 18, 96, 11, 20, 0.22, accentColor, squeeze);
      }
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 72, barY + 5);
      ctx.lineTo(cx - 50, barY);
      ctx.lineTo(cx + 50, barY);
      ctx.lineTo(cx + 72, barY + 5);
      ctx.stroke();
      const handLX = cx - 58, handRX = cx + 58, handY = barY + 2;
      const ikL = solveIK2Bone(cx - 22, 80, handLX, handY, 32, 32, -1);
      const ikR = solveIK2Bone(cx + 22, 80, handRX, handY, 32, 32, 1);
      drawLimb(ctx, cx - 22, 80, ikL.jx, ikL.jy, 6.8, 5.5);
      drawLimb(ctx, ikL.jx, ikL.jy, handLX, handY, 5.5, 4.5);
      drawLimb(ctx, cx + 22, 80, ikR.jx, ikR.jy, 6.8, 5.5);
      drawLimb(ctx, ikR.jx, ikR.jy, handRX, handY, 5.5, 4.5);
      drawJointCap(ctx, handLX, handY, 4.5, accentColor);
      drawJointCap(ctx, handRX, handY, 4.5, accentColor);
      if (showVectors) {
        drawForceVector(ctx, cx - 64, 54, cx - 50, 96, accentColor, timeSec);
        drawForceVector(ctx, cx + 64, 54, cx + 50, 96, accentColor, timeSec);
      }
      break;
    }

    case 'chest_supported_row': {
      drawBench(ctx, 134, 136, 212, 86);
      drawLimb(ctx, 136, 130, 108, 152, 8.5, 6.5);
      drawLimb(ctx, 108, 152, 100, 173, 6.5, 5);
      const hipX = 138, hipY = 128, shX = 200, shY = 86;
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, 218, 72, 10, 1);
      if (showVectors) drawMuscleGlow(ctx, 174, 96, 18, 11, -0.58, accentColor, squeeze);
      const handX = lerp(206, 178, p);
      const handY = lerp(146, 110, p);
      const ik = solveIK2Bone(shX, shY, handX, handY, 33, 32, 1);
      drawLimb(ctx, shX, shY, ik.jx, ik.jy, 6.8, 5.4);
      drawLimb(ctx, ik.jx, ik.jy, handX, handY, 5.4, 4.4);
      drawJointCap(ctx, shX, shY, 6.5);
      drawDumbbell(ctx, handX, handY, 0, accentColor, 0.95);
      if (showVectors) drawForceVector(ctx, 224, 146, 200, 104, accentColor, timeSec);
      break;
    }

    case 'seated_cable_row': {
      ctx.fillStyle = '#334155';
      roundRectPath(ctx, 170, 142, 74, 10, 4);
      ctx.fill();
      ctx.fillRect(198, 152, 10, 23);
      ctx.fillRect(114, 128, 8, 46);
      const hipX = 204, hipY = 134;
      drawLimb(ctx, hipX, hipY, 160, 138, 8.5, 6.8);
      drawLimb(ctx, 160, 138, 122, 148, 6.8, 5);
      const shX = lerp(192, 210, p), shY = 86;
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX - 2, 66, 10, -1);
      const handX = lerp(136, 194, p), handY = 108;
      drawCableTower(ctx, 64, 112, handX, handY, accentColor, p);
      if (showVectors) drawMuscleGlow(ctx, shX + 6, 98, 11, 18, 0.15, accentColor, squeeze);
      const ik = solveIK2Bone(shX, shY, handX, handY, 32, 32, -1);
      drawLimb(ctx, shX, shY, ik.jx, ik.jy, 6.8, 5.4);
      drawLimb(ctx, ik.jx, ik.jy, handX, handY, 5.4, 4.4);
      drawJointCap(ctx, handX, handY, 4.5, accentColor);
      if (showVectors) drawForceVector(ctx, 138, 94, 184, 94, accentColor, timeSec);
      break;
    }

    case 'single_arm_cable_row': {
      const hipX = 226, hipY = 108, shX = 204, shY = 72;
      // Athletic staggered stance facing left toward cable tower
      drawLimb(ctx, hipX, hipY, 244, 142, 8.5, 6.5, '#64748b', '#334155');
      drawLimb(ctx, 244, 142, 252, 173, 6.5, 4.8, '#64748b', '#334155');
      drawLimb(ctx, hipX, hipY, 208, 140, 8.8, 6.8);
      drawLimb(ctx, 208, 140, 204, 173, 6.8, 5);

      // Non-working far arm resting on hip to emphasize unilateral pull
      drawLimb(ctx, shX + 3, shY + 2, 224, 94, 5.5, 4.2, '#64748b', '#334155');

      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX - 9, 54, 10, -1);

      const handX = lerp(142, 214, p);
      const handY = lerp(80, 106, p);
      drawCableTower(ctx, 74, 70, handX, handY, accentColor, p);

      if (showVectors) {
        drawMuscleGlow(ctx, 218, 92, 12, 17, -0.35, accentColor, squeeze);
      }

      const ik = solveIK2Bone(shX, shY, handX, handY, 33, 33, -1);
      drawLimb(ctx, shX, shY, ik.jx, ik.jy, 6.8, 5.4);
      drawLimb(ctx, ik.jx, ik.jy, handX, handY, 5.4, 4.4);
      drawJointCap(ctx, shX, shY, 6);
      drawJointCap(ctx, ik.jx, ik.jy, 4.6);
      drawJointCap(ctx, handX, handY, 4.8, accentColor);

      if (showVectors) drawForceVector(ctx, 144, 96, 198, 114, accentColor, timeSec);
      break;
    }

    case 'smith_reverse_row': {
      const hipX = 216, hipY = 106;
      drawLimb(ctx, hipX, hipY, 206, 140, 9, 7);
      drawLimb(ctx, 206, 140, 214, 173, 7, 5);
      const shX = 166, shY = 78;
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, 148, 66, 10, -1);
      const railTopX = 172, railTopY = 18, railBotX = 152, railBotY = 175;
      const barX = lerp(157, 164, p);
      const barY = lerp(142, 102, p);
      if (showVectors) drawMuscleGlow(ctx, 192, 92, 16, 10, 0.45, accentColor, squeeze);
      const ik = solveIK2Bone(shX, shY, barX, barY, 34, 34, -1);
      drawLimb(ctx, shX, shY, ik.jx, ik.jy, 6.8, 5.4);
      drawLimb(ctx, ik.jx, ik.jy, barX, barY, 5.4, 4.4);
      drawJointCap(ctx, shX, shY, 6.5);
      drawSmithFrame(ctx, railTopX, railTopY, railBotX, railBotY, barX, barY, accentColor);
      if (showVectors) drawForceVector(ctx, 136, 142, 144, 100, accentColor, timeSec);
      break;
    }

    case 'straight_arm_pulldown': {
      const hipX = 224, hipY = 106, shX = 204, shY = 66;
      drawLimb(ctx, hipX, hipY, 218, 140, 8.5, 6.8);
      drawLimb(ctx, 218, 140, 222, 173, 6.8, 5);
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX - 8, 48, 10, -1);
      const armAng = lerp(2.75, 1.62, p);
      const handX = shX + Math.cos(armAng) * 60;
      const handY = shY + Math.sin(armAng) * 60;
      drawCableTower(ctx, 76, 22, handX, handY, accentColor, p);
      if (showVectors) drawMuscleGlow(ctx, 215, 86, 10, 18, -0.35, accentColor, squeeze);
      const ik = solveIK2Bone(shX, shY, handX, handY, 31, 31, -1);
      drawLimb(ctx, shX, shY, ik.jx, ik.jy, 6.8, 5.2);
      drawLimb(ctx, ik.jx, ik.jy, handX, handY, 5.2, 4.2);
      drawJointCap(ctx, handX, handY, 4.5, accentColor);
      if (showVectors) drawForceVector(ctx, 136, 98, 176, 132, accentColor, timeSec);
      break;
    }

    case 'face_pull': {
      const hipX = 224, hipY = 108, shX = 222, shY = 64;
      drawLimb(ctx, hipX, hipY, 216, 142, 8.5, 6.8);
      drawLimb(ctx, 216, 142, 214, 173, 6.8, 5);
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX - 3, 44, 10, -1);
      const handX = lerp(160, 206, p);
      const handY = lerp(58, 52, p);
      drawCableTower(ctx, 76, 56, handX, handY, accentColor, p);
      if (showVectors) drawMuscleGlow(ctx, shX + 6, shY - 2, 13, 12, 0, accentColor, squeeze);
      const ik = solveIK2Bone(shX, shY, handX, handY, 28, 28, 1);
      drawLimb(ctx, shX, shY, ik.jx, ik.jy, 6.8, 5.4);
      drawLimb(ctx, ik.jx, ik.jy, handX, handY, 5.4, 4.4);
      drawJointCap(ctx, handX, handY, 4.5, accentColor);
      if (showVectors) drawForceVector(ctx, 152, 40, 198, 36, accentColor, timeSec);
      break;
    }

    case 'machine_preacher_curl': {
      // Machine base frame, seat & angled preacher arm pad
      ctx.fillStyle = '#334155';
      roundRectPath(ctx, 118, 134, 48, 10, 4);
      ctx.fill();
      ctx.fillRect(138, 144, 9, 31);
      ctx.fillRect(202, 116, 10, 59);
      ctx.fillRect(138, 166, 74, 8);

      // Angled preacher pad cushion
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(190, 90);
      ctx.lineTo(222, 118);
      ctx.stroke();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(192, 87);
      ctx.lineTo(224, 115);
      ctx.stroke();

      // Seated athlete leaning slightly onto preacher pad
      const hipX = 144;
      const hipY = 128;
      const shX = 188;
      const shY = 82;
      drawLimb(ctx, hipX, hipY, 178, 136, 8.8, 6.8, '#94a3b8', '#475569');
      drawLimb(ctx, 178, 136, 182, 172, 6.8, 5, '#94a3b8', '#475569');
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, 200, 62, 10, 1);

      // Fixed elbow anchored on preacher pad; forearm curls machine handle
      const elX = 218;
      const elY = 108;
      const curlAng = lerp(0.62, -1.68, p);
      const handX = elX + Math.cos(curlAng) * 34;
      const handY = elY + Math.sin(curlAng) * 34;

      // Machine lever arm
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(elX, elY + 6);
      ctx.lineTo(handX, handY);
      ctx.stroke();

      if (showVectors) {
        drawMuscleGlow(ctx, 205, 92, 15, 9, 0.72, accentColor, squeeze);
      }

      drawLimb(ctx, shX, shY, elX, elY, 7, 5.5);
      drawLimb(ctx, elX, elY, handX, handY, 5.5, 4.4);
      drawJointCap(ctx, shX, shY, 6);
      drawJointCap(ctx, elX, elY, 5.2, '#e2e8f0');
      drawJointCap(ctx, handX, handY, 5.2, accentColor);

      if (showVectors) drawForceVector(ctx, 256, 122, 238, 72, accentColor, timeSec);
      break;
    }

    case 'cable_bicep_curl': {
      const hipX = 216, hipY = 108, shX = 214, shY = 64;
      drawLimb(ctx, hipX, hipY, 214, 142, 8.5, 6.8);
      drawLimb(ctx, 214, 142, 214, 173, 6.8, 5);
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX - 3, 44, 10, -1);
      const elX = 210, elY = 98;
      const curlAng = lerp(1.78, Math.PI * 2 - 2.25, p);
      const handX = elX + Math.cos(curlAng) * 32;
      const handY = elY + Math.sin(curlAng) * 32;
      drawCableTower(ctx, 102, 162, handX, handY, accentColor, p);
      if (showVectors) drawMuscleGlow(ctx, 206, 82, 9, 14, 0, accentColor, squeeze);
      drawLimb(ctx, shX, shY, elX, elY, 7, 5.5);
      drawLimb(ctx, elX, elY, handX, handY, 5.5, 4.4);
      drawJointCap(ctx, elX, elY, 5);
      drawJointCap(ctx, handX, handY, 4.5, accentColor);
      if (showVectors) drawForceVector(ctx, 172, 118, 178, 72, accentColor, timeSec);
      break;
    }

    case 'goblet_squat': {
      const ankleX = 180, ankleY = 166;
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.moveTo(164, 174);
      ctx.lineTo(192, 174);
      ctx.lineTo(164, 162);
      ctx.closePath();
      ctx.fill();
      const hipX = lerp(152, 178, p);
      const hipY = lerp(136, 98, p);
      const shX = lerp(164, 180, p);
      const shY = lerp(90, 52, p);
      const legIK = solveIK2Bone(hipX, hipY, ankleX, ankleY, 38, 38, -1);
      drawLimb(ctx, hipX, hipY, legIK.jx, legIK.jy, 9.5, 7.5);
      drawLimb(ctx, legIK.jx, legIK.jy, ankleX, ankleY, 7.5, 5.5);
      drawJointCap(ctx, legIK.jx, legIK.jy, 6);
      const quadMidX = (hipX + legIK.jx) * 0.5 + 4;
      const quadMidY = (hipY + legIK.jy) * 0.5 - 3;
      const quadAng = Math.atan2(legIK.jy - hipY, legIK.jx - hipX);
      if (showVectors) drawMuscleGlow(ctx, quadMidX, quadMidY, 18, 9, quadAng, accentColor, 0.35 + squeeze * 0.65);
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.05);
      drawHead(ctx, shX + 3, shY - 18, 10, 1);
      const dbX = shX + 22, dbY = shY + 14;
      const armIK = solveIK2Bone(shX, shY, dbX, dbY, 24, 22, 1);
      drawLimb(ctx, shX, shY, armIK.jx, armIK.jy, 6.2, 5);
      drawLimb(ctx, armIK.jx, armIK.jy, dbX, dbY, 5, 4);
      drawDumbbell(ctx, dbX, dbY, Math.PI / 2, accentColor, 0.95);
      if (showVectors) drawForceVector(ctx, 232, 130, 232, 76, accentColor, timeSec);
      break;
    }

    case 'rdl': {
      const ankleX = 186, ankleY = 171;
      const hipX = lerp(152, 184, p);
      const hipY = lerp(108, 100, p);
      const kneeX = lerp(180, 186, p);
      const kneeY = 138;
      drawLimb(ctx, hipX, hipY, kneeX, kneeY, 9.5, 7.5);
      drawLimb(ctx, kneeX, kneeY, ankleX, ankleY, 7.5, 5.5);
      if (showVectors) {
        drawMuscleGlow(ctx, (hipX + kneeX) * 0.5 - 6, (hipY + kneeY) * 0.5 + 3, 18, 9, 1.15, accentColor, 0.35 + squeeze * 0.65);
        drawMuscleGlow(ctx, hipX - 4, hipY, 12, 10, 0, accentColor, squeeze);
      }
      const torsoAng = lerp(-0.18, -1.52, p);
      const shX = hipX + Math.cos(torsoAng) * 48;
      const shY = hipY + Math.sin(torsoAng) * 48;
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + Math.cos(torsoAng) * 16, shY + Math.sin(torsoAng) * 16, 10, 1);
      const handX = shX + 3;
      const handY = shY + 52;
      drawLimb(ctx, shX, shY, handX, handY, 6.2, 4.6);
      drawDumbbell(ctx, handX, handY, 0, accentColor, 1.0);
      if (showVectors) drawForceVector(ctx, 128, 108, 170, 96, accentColor, timeSec);
      break;
    }

    case 'bulgarian_split': {
      ctx.fillStyle = '#334155';
      roundRectPath(ctx, 76, 128, 56, 12, 4);
      ctx.fill();
      ctx.fillRect(100, 140, 8, 35);
      const frontAnkleX = 224, frontAnkleY = 171;
      const rearFootX = 114, rearFootY = 126;
      const hipX = lerp(176, 186, p);
      const hipY = lerp(136, 98, p);
      const shX = hipX + 6;
      const shY = hipY - 46;
      const rearIK = solveIK2Bone(hipX, hipY, rearFootX, rearFootY, 36, 36, -1);
      drawLimb(ctx, hipX, hipY, rearIK.jx, rearIK.jy, 8, 6.5, '#64748b', '#334155');
      drawLimb(ctx, rearIK.jx, rearIK.jy, rearFootX, rearFootY, 6.5, 4.8, '#64748b', '#334155');
      const frontIK = solveIK2Bone(hipX, hipY, frontAnkleX, frontAnkleY, 40, 40, -1);
      drawLimb(ctx, hipX, hipY, frontIK.jx, frontIK.jy, 9.5, 7.5);
      drawLimb(ctx, frontIK.jx, frontIK.jy, frontAnkleX, frontAnkleY, 7.5, 5.5);
      if (showVectors) {
        drawMuscleGlow(ctx, (hipX + frontIK.jx) * 0.5, (hipY + frontIK.jy) * 0.5 - 4, 18, 10, 0.35, accentColor, 0.35 + squeeze * 0.65);
      }
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 3, shY - 17, 10, 1);
      drawLimb(ctx, shX, shY + 4, shX - 2, shY + 52, 6, 4.5);
      drawDumbbell(ctx, shX - 2, shY + 52, 0, accentColor, 0.95);
      if (showVectors) drawForceVector(ctx, 256, 134, 256, 86, accentColor, timeSec);
      break;
    }

    case 'leg_extension': {
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(126, 62);
      ctx.lineTo(136, 114);
      ctx.lineTo(192, 114);
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(154, 114);
      ctx.lineTo(154, 174);
      ctx.stroke();
      const hipX = 144, hipY = 104, shX = 136, shY = 62, kneeX = 192, kneeY = 106;
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 2, 42, 10, 1);
      drawLimb(ctx, hipX, hipY, kneeX, kneeY, 9.5, 7.5);
      drawLimb(ctx, shX, shY + 4, 162, 106, 5.5, 4.2);
      if (showVectors) drawMuscleGlow(ctx, 168, 99, 22, 9, 0, accentColor, squeeze);
      const shinAng = lerp(1.52, 0.04, p);
      const ankleX = kneeX + Math.cos(shinAng) * 44;
      const ankleY = kneeY + Math.sin(shinAng) * 44;
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(kneeX, kneeY + 6);
      ctx.lineTo(ankleX, ankleY + 4);
      ctx.stroke();
      drawLimb(ctx, kneeX, kneeY, ankleX, ankleY, 7.5, 5.2);
      drawJointCap(ctx, kneeX, kneeY, 6);
      drawJointCap(ctx, ankleX + 4, ankleY, 6.5, accentColor);
      if (showVectors) drawForceVector(ctx, 212, 146, 246, 110, accentColor, timeSec);
      break;
    }

    case 'cable_leg_curl': {
      const hipX = 196, hipY = 98, shX = 194, shY = 54;
      drawLimb(ctx, hipX, hipY, 194, 136, 8.5, 6.5, '#64748b', '#334155');
      drawLimb(ctx, 194, 136, 194, 173, 6.5, 4.8, '#64748b', '#334155');
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX - 4, 36, 10, -1);
      drawLimb(ctx, shX, shY + 4, 142, 68, 5.8, 4.5);
      const kneeX = 202, kneeY = 134;
      drawLimb(ctx, hipX + 4, hipY, kneeX, kneeY, 9.5, 7.5);
      const curlAng = lerp(1.52, -0.08, p);
      const ankleX = kneeX + Math.cos(curlAng) * 40;
      const ankleY = kneeY + Math.sin(curlAng) * 40;
      drawCableTower(ctx, 134, 162, ankleX, ankleY, accentColor, p);
      if (showVectors) drawMuscleGlow(ctx, 206, 115, 9, 17, -0.15, accentColor, squeeze);
      drawLimb(ctx, kneeX, kneeY, ankleX, ankleY, 7.5, 5.2);
      drawJointCap(ctx, kneeX, kneeY, 5.8);
      drawJointCap(ctx, ankleX, ankleY, 5.5, accentColor);
      if (showVectors) drawForceVector(ctx, 224, 164, 246, 126, accentColor, timeSec);
      break;
    }

    case 'calf_raise': {
      ctx.fillStyle = '#334155';
      roundRectPath(ctx, 166, 154, 48, 20, 4);
      ctx.fill();
      const toeX = 192, toeY = 152;
      const liftY = lerp(8, -16, p);
      const heelX = 166, heelY = 152 + liftY;
      const ankleX = 176, ankleY = 148 + liftY;
      const kneeX = 178, kneeY = 112 + liftY;
      const hipX = 178, hipY = 78 + liftY;
      const shX = 178, shY = 38 + liftY;
      drawLimb(ctx, heelX, heelY, toeX, toeY, 5, 4.5, '#cbd5e1', '#64748b');
      drawLimb(ctx, kneeX, kneeY, ankleX, ankleY, 7.5, 5.2);
      drawLimb(ctx, hipX, hipY, kneeX, kneeY, 9, 7.5);
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 2, shY - 14, 9, 1);
      if (showVectors) {
        drawMuscleGlow(ctx, ankleX - 7, (kneeY + ankleY) * 0.5 - 3, 8, 15, 0, accentColor, squeeze);
      }
      drawLimb(ctx, shX, shY + 4, shX + 4, shY + 44, 5.8, 4.5);
      drawDumbbell(ctx, shX + 4, shY + 44, 0, accentColor, 0.9);
      if (showVectors) drawForceVector(ctx, 224, 136, 224, 96, accentColor, timeSec);
      break;
    }

    case 'hyperextension': {
      // 45-degree Roman Chair / Hyperextension Bench
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(118, 174);
      ctx.lineTo(188, 102);
      ctx.moveTo(188, 102);
      ctx.lineTo(206, 174);
      ctx.stroke();

      // Ankle roller pad & thigh pad
      drawJointCap(ctx, 130, 158, 6.5, '#475569');
      ctx.fillStyle = '#475569';
      roundRectPath(ctx, 170, 96, 26, 11, 5);
      ctx.fill();

      const ankleX = 128, ankleY = 162;
      const kneeX = 156, kneeY = 128;
      const hipX = 184, hipY = 96;

      // Legs braced straight on 45-degree bench
      drawLimb(ctx, hipX, hipY, kneeX, kneeY, 9.5, 7.5);
      drawLimb(ctx, kneeX, kneeY, ankleX, ankleY, 7.5, 5.5);

      // Torso hinges from hip: folded down (1.05 rad) -> neutral alignment (-0.62 rad)
      const torsoAng = lerp(1.05, -0.62, p);
      const shX = hipX + Math.cos(torsoAng) * 48;
      const shY = hipY + Math.sin(torsoAng) * 48;

      if (showVectors) {
        drawMuscleGlow(ctx, hipX - 4, hipY - 2, 14, 11, -0.4, accentColor, squeeze);
        drawMuscleGlow(ctx, (hipX + kneeX) * 0.5, (hipY + kneeY) * 0.5 + 3, 15, 8, -0.7, accentColor, 0.3 + squeeze * 0.55);
      }

      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + Math.cos(torsoAng) * 16, shY + Math.sin(torsoAng) * 16, 10, 1);

      // Arms crossed on chest
      const chestX = lerp(hipX, shX, 0.72) + 8;
      const chestY = lerp(hipY, shY, 0.72) + 10;
      drawLimb(ctx, shX, shY, chestX, chestY, 6, 4.8);
      drawJointCap(ctx, shX, shY, 6);

      if (showVectors) drawForceVector(ctx, 232, 136, 250, 84, accentColor, timeSec);
      break;
    }

    case 'warmup_arm_circles': {
      const cx = 180;
      const orbitAng = tempo.u * Math.PI * 2;
      drawLimb(ctx, cx - 9, 112, cx - 13, 144, 8, 6.5);
      drawLimb(ctx, cx - 13, 144, cx - 14, 173, 6.5, 5);
      drawLimb(ctx, cx + 9, 112, cx + 13, 144, 8, 6.5);
      drawLimb(ctx, cx + 13, 144, cx + 14, 173, 6.5, 5);
      drawFrontTorso(ctx, cx, 66, 114, 21, 13);
      drawHead(ctx, cx, 46, 10, 0);

      if (showVectors) {
        drawMuscleGlow(ctx, cx - 21, 68, 13, 12, 0, accentColor, 0.45 + squeeze * 0.45);
        drawMuscleGlow(ctx, cx + 21, 68, 13, 12, 0, accentColor, 0.45 + squeeze * 0.45);
        ctx.save();
        ctx.strokeStyle = accentColor;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.lineDashOffset = -timeSec * 24;
        ctx.beginPath();
        ctx.ellipse(cx - 64, 68, 14, 26, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx + 64, 68, 14, 26, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const handLX = cx - 64 + Math.cos(orbitAng) * 14;
      const handLY = 68 + Math.sin(orbitAng) * 26;
      const handRX = cx + 64 - Math.cos(orbitAng) * 14;
      const handRY = 68 + Math.sin(orbitAng) * 26;
      const elbowLX = lerp(cx - 21, handLX, 0.52);
      const elbowLY = lerp(68, handLY, 0.52) + 3;
      const elbowRX = lerp(cx + 21, handRX, 0.52);
      const elbowRY = lerp(68, handRY, 0.52) + 3;

      drawLimb(ctx, cx - 21, 68, elbowLX, elbowLY, 6.5, 5.2);
      drawLimb(ctx, elbowLX, elbowLY, handLX, handLY, 5.2, 4.2);
      drawLimb(ctx, cx + 21, 68, elbowRX, elbowRY, 6.5, 5.2);
      drawLimb(ctx, elbowRX, elbowRY, handRX, handRY, 5.2, 4.2);
      drawJointCap(ctx, cx - 21, 68, 6);
      drawJointCap(ctx, cx + 21, 68, 6);
      drawJointCap(ctx, handLX, handLY, 4.5, accentColor);
      drawJointCap(ctx, handRX, handRY, 4.5, accentColor);
      break;
    }

    case 'warmup_external_rotation': {
      const cx = 196;
      drawLimb(ctx, cx - 9, 112, cx - 12, 144, 8, 6.5);
      drawLimb(ctx, cx - 12, 144, cx - 13, 173, 6.5, 5);
      drawLimb(ctx, cx + 9, 112, cx + 12, 144, 8, 6.5);
      drawLimb(ctx, cx + 12, 144, cx + 13, 173, 6.5, 5);
      drawFrontTorso(ctx, cx, 64, 112, 21, 13);
      drawHead(ctx, cx, 44, 10, 0);
      // Resting left arm
      drawLimb(ctx, cx - 21, 68, cx - 26, 98, 6, 4.8, '#64748b', '#334155');
      drawLimb(ctx, cx - 26, 98, cx - 22, 122, 4.8, 4, '#64748b', '#334155');

      const shX = cx + 21;
      const shY = 66;
      const elX = cx + 24;
      const elY = 98;
      const handX = lerp(cx - 2, cx + 56, p);
      const handY = lerp(99, 95, p);

      drawCableTower(ctx, 76, 98, handX, handY, accentColor, p);
      if (showVectors) drawMuscleGlow(ctx, shX, shY + 2, 14, 12, 0, accentColor, squeeze);

      drawLimb(ctx, shX, shY, elX, elY, 6.8, 5.4);
      drawLimb(ctx, elX, elY, handX, handY, 5.4, 4.4);
      drawJointCap(ctx, shX, shY, 6);
      drawJointCap(ctx, elX, elY, 5, '#e2e8f0');
      drawJointCap(ctx, handX, handY, 4.8, accentColor);

      if (showVectors) drawForceVector(ctx, cx + 10, 82, cx + 56, 82, accentColor, timeSec);
      break;
    }

    case 'warmup_scapular_pushup': {
      const handX = 236;
      const handY = 170;
      const footX = 88;
      const footY = 170;
      // Scapular retraction (sink down) -> protraction (push upper back up) with locked straight arms
      const protract = lerp(9, -7, p);
      const shX = 230;
      const shY = 104 + protract;
      const hipX = 160;
      const hipY = 136 + protract * 0.45;

      // Legs straight in plank
      drawLimb(ctx, hipX, hipY, 124, 154, 8.5, 6.8);
      drawLimb(ctx, 124, 154, footX, footY, 6.8, 4.8);
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 18, shY - 8, 9.5, 1);

      if (showVectors) {
        drawMuscleGlow(ctx, shX - 8, shY - 6, 16, 10, -0.45, accentColor, squeeze);
      }

      // Locked straight arms
      const elX = lerp(shX, handX, 0.5);
      const elY = lerp(shY, handY, 0.5);
      drawLimb(ctx, shX, shY, elX, elY, 6.8, 5.4);
      drawLimb(ctx, elX, elY, handX, handY, 5.4, 4.4);
      drawJointCap(ctx, shX, shY, 6);
      drawJointCap(ctx, handX, handY, 4.8, accentColor);

      if (showVectors) drawForceVector(ctx, 266, 118, 266, 84, accentColor, timeSec);
      break;
    }

    case 'warmup_cat_cow': {
      const kneeX = 128;
      const kneeY = 170;
      const hipX = 130;
      const hipY = 118;
      const handX = 228;
      const handY = 170;
      const shX = 226;
      const shY = 114;

      // Shins & thighs
      drawLimb(ctx, kneeX, kneeY, 92, 171, 6.5, 4.8, '#94a3b8', '#475569');
      drawLimb(ctx, hipX, hipY, kneeX, kneeY, 9, 7);
      // Straight support arms
      drawLimb(ctx, shX, shY, handX, handY, 6.8, 4.8);
      drawJointCap(ctx, handX, handY, 4.5, '#94a3b8');

      // Animated curved spine: Cow (arched down at p=0) -> Cat (rounded high at p=1)
      const midY = lerp(136, 84, p);
      if (showVectors) {
        drawMuscleGlow(ctx, 178, lerp(124, 96, p), 24, 12, 0, accentColor, 0.35 + squeeze * 0.65);
      }

      ctx.save();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 17;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.quadraticCurveTo(178, midY, shX, shY);
      ctx.stroke();
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(hipX, hipY - 7);
      ctx.quadraticCurveTo(178, midY - 7, shX, shY - 7);
      ctx.stroke();
      ctx.restore();

      drawJointCap(ctx, hipX, hipY, 7, '#94a3b8');
      drawJointCap(ctx, shX, shY, 6.5, '#e2e8f0');
      drawHead(ctx, lerp(246, 240, p), lerp(100, 126, p), 10, 1);

      if (showVectors) drawForceVector(ctx, 178, 126, 178, 76, accentColor, timeSec);
      break;
    }

    case 'warmup_band_pull_apart': {
      const cx = 180;
      drawLimb(ctx, cx - 9, 112, cx - 13, 144, 8, 6.5);
      drawLimb(ctx, cx - 13, 144, cx - 14, 173, 6.5, 5);
      drawLimb(ctx, cx + 9, 112, cx + 13, 144, 8, 6.5);
      drawLimb(ctx, cx + 13, 144, cx + 14, 173, 6.5, 5);
      drawFrontTorso(ctx, cx, 66, 114, 21, 13);
      drawHead(ctx, cx, 46, 10, 0);

      if (showVectors) {
        drawMuscleGlow(ctx, cx - 22, 68, 13, 11, 0, accentColor, squeeze);
        drawMuscleGlow(ctx, cx + 22, 68, 13, 11, 0, accentColor, squeeze);
      }

      const handLX = lerp(cx - 22, cx - 72, p);
      const handRX = lerp(cx + 22, cx + 72, p);
      const handY = lerp(78, 68, p);
      const elbowLX = lerp(cx - 21, handLX, 0.52);
      const elbowRX = lerp(cx + 21, handRX, 0.52);
      const elbowY = lerp(74, 68, p);

      drawLimb(ctx, cx - 21, 68, elbowLX, elbowY, 6.5, 5.2);
      drawLimb(ctx, elbowLX, elbowY, handLX, handY, 5.2, 4.2);
      drawLimb(ctx, cx + 21, 68, elbowRX, elbowY, 6.5, 5.2);
      drawLimb(ctx, elbowRX, elbowY, handRX, handY, 5.2, 4.2);

      // Resistance band stretching across chest
      ctx.save();
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = lerp(4, 2.4, p);
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(handLX, handY);
      ctx.lineTo(handRX, handY);
      ctx.stroke();
      ctx.restore();

      drawJointCap(ctx, handLX, handY, 4.8, accentColor);
      drawJointCap(ctx, handRX, handY, 4.8, accentColor);

      if (showVectors) {
        drawForceVector(ctx, cx - 32, 54, cx - 74, 54, accentColor, timeSec);
        drawForceVector(ctx, cx + 32, 54, cx + 74, 54, accentColor, timeSec);
      }
      break;
    }

    case 'warmup_scapular_pulldown': {
      const cx = 180;
      ctx.fillStyle = '#334155';
      roundRectPath(ctx, cx - 28, 136, 56, 10, 4);
      ctx.fill();
      ctx.fillRect(cx - 5, 146, 10, 29);
      ctx.fillRect(cx - 50, 10, 100, 7);
      drawJointCap(ctx, cx, 18, 5.5, accentColor);

      // Straight-arm scapular depression: shoulders glide down away from ears
      const depress = lerp(0, 13, p);
      const barY = 28 + depress;
      const shY = 74 + depress * 0.85;

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, 18);
      ctx.lineTo(cx, barY);
      ctx.stroke();

      drawFrontTorso(ctx, cx, shY, 134, 23, 14);
      drawHead(ctx, cx, 56, 10, 0);

      if (showVectors) {
        drawMuscleGlow(ctx, cx - 19, shY + 18, 11, 18, -0.2, accentColor, squeeze);
        drawMuscleGlow(ctx, cx + 19, shY + 18, 11, 18, 0.2, accentColor, squeeze);
      }

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 64, barY + 4);
      ctx.lineTo(cx - 44, barY);
      ctx.lineTo(cx + 44, barY);
      ctx.lineTo(cx + 64, barY + 4);
      ctx.stroke();

      const handLX = cx - 48;
      const handRX = cx + 48;
      // Straight arms (no elbow bend)
      drawLimb(ctx, cx - 22, shY + 2, handLX, barY + 1, 6.4, 4.6);
      drawLimb(ctx, cx + 22, shY + 2, handRX, barY + 1, 6.4, 4.6);
      drawJointCap(ctx, handLX, barY + 1, 4.5, accentColor);
      drawJointCap(ctx, handRX, barY + 1, 4.5, accentColor);

      if (showVectors) {
        drawForceVector(ctx, cx - 54, 62, cx - 54, 92, accentColor, timeSec);
        drawForceVector(ctx, cx + 54, 62, cx + 54, 92, accentColor, timeSec);
      }
      break;
    }

    case 'warmup_ankle_rocks': {
      const backKneeX = 128;
      const backKneeY = 170;
      const ankleX = 212;
      const ankleY = 170;
      const kneeX = lerp(206, 246, p);
      const kneeY = lerp(128, 134, p);
      const hipX = lerp(144, 180, p);
      const hipY = lerp(126, 130, p);
      const shX = hipX + 6;
      const shY = hipY - 46;

      // Back leg kneeling
      drawLimb(ctx, backKneeX, backKneeY, 92, 171, 6.5, 4.8, '#64748b', '#334155');
      drawLimb(ctx, hipX, hipY, backKneeX, backKneeY, 8.8, 7, '#64748b', '#334155');

      // Front foot flat on floor (heel glued)
      drawLimb(ctx, ankleX - 6, 171, ankleX + 20, 171, 4.8, 4.2, '#cbd5e1', '#64748b');
      drawLimb(ctx, hipX, hipY, kneeX, kneeY, 9.2, 7.4);
      drawLimb(ctx, kneeX, kneeY, ankleX, ankleY, 7.4, 5.4);

      if (showVectors) {
        drawMuscleGlow(ctx, ankleX + 2, ankleY - 4, 13, 11, 0, accentColor, 0.35 + squeeze * 0.65);
      }

      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 3, shY - 17, 10, 1);
      // Hands resting on front knee
      drawLimb(ctx, shX, shY + 4, kneeX - 4, kneeY - 4, 6, 4.4);
      drawJointCap(ctx, kneeX, kneeY, 5.8);
      drawJointCap(ctx, ankleX, ankleY, 5, accentColor);

      if (showVectors) drawForceVector(ctx, 200, 112, 248, 118, accentColor, timeSec);
      break;
    }

    case 'warmup_leg_swings': {
      // Vertical support post
      ctx.fillStyle = '#334155';
      ctx.fillRect(126, 20, 8, 155);

      const hipX = 186;
      const hipY = 104;
      const shX = 186;
      const shY = 58;

      // Standing support leg
      drawLimb(ctx, hipX, hipY, hipX, 138, 8.5, 6.8, '#64748b', '#334155');
      drawLimb(ctx, hipX, 138, hipX, 173, 6.8, 5, '#64748b', '#334155');

      // Swinging leg oscillating smoothly forward and back
      const swing = Math.sin(tempo.u * Math.PI * 2) * 0.85;
      const legAng = Math.PI / 2 - swing;
      const kneeX = hipX + Math.cos(legAng) * 35;
      const kneeY = hipY + Math.sin(legAng) * 35;
      const footX = hipX + Math.cos(legAng) * 68;
      const footY = hipY + Math.sin(legAng) * 68;

      if (showVectors) {
        drawMuscleGlow(ctx, hipX, hipY, 15, 13, 0, accentColor, 0.4 + Math.abs(swing) * 0.55);
      }

      drawLimb(ctx, hipX, hipY, kneeX, kneeY, 9.2, 7.2);
      drawLimb(ctx, kneeX, kneeY, footX, footY, 7.2, 5);
      drawJointCap(ctx, footX, footY, 4.8, accentColor);

      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 3, 39, 10, 1);
      // Hand holding support post
      drawLimb(ctx, shX, shY + 4, 134, 68, 6, 4.5);
      drawJointCap(ctx, 134, 68, 4.5, '#cbd5e1');

      if (showVectors) {
        drawForceVector(ctx, 146, 154, 232, 154, accentColor, timeSec);
      }
      break;
    }

    case 'warmup_worlds_greatest': {
      const hipX = 156;
      const hipY = 134;
      const frontKneeX = 212;
      const frontKneeY = 128;
      const frontFootX = 216;
      const frontFootY = 171;
      const shX = 204;
      const shY = 104;

      // Extended rear lunge leg
      drawLimb(ctx, hipX, hipY, 122, 152, 8.5, 6.8, '#64748b', '#334155');
      drawLimb(ctx, 122, 152, 86, 171, 6.8, 4.8, '#64748b', '#334155');

      // Front bent lunge leg
      drawLimb(ctx, hipX, hipY, frontKneeX, frontKneeY, 9.4, 7.4);
      drawLimb(ctx, frontKneeX, frontKneeY, frontFootX, frontFootY, 7.4, 5.2);

      // Inside support arm planted on floor beside front foot
      drawLimb(ctx, shX, shY + 2, 200, 170, 5.8, 4.4, '#64748b', '#334155');

      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 18, shY - 6, 9.5, 1);

      if (showVectors) {
        drawMuscleGlow(ctx, hipX + 10, hipY + 2, 14, 10, 0.2, accentColor, 0.35 + squeeze * 0.45);
        drawMuscleGlow(ctx, shX, shY, 15, 12, -0.3, accentColor, squeeze);
      }

      // Thoracic rotation arm sweeping up toward ceiling
      const reachAng = lerp(1.38, -1.42, p);
      const handX = shX + Math.cos(reachAng) * 58;
      const handY = shY + Math.sin(reachAng) * 58;
      const elX = lerp(shX, handX, 0.5) + lerp(6, 0, p);
      const elY = lerp(shY, handY, 0.5);

      drawLimb(ctx, shX, shY, elX, elY, 6.6, 5.2);
      drawLimb(ctx, elX, elY, handX, handY, 5.2, 4.2);
      drawJointCap(ctx, shX, shY, 6);
      drawJointCap(ctx, handX, handY, 5, accentColor);

      if (showVectors) drawForceVector(ctx, 238, 128, 232, 46, accentColor, timeSec);
      break;
    }

    case 'warmup_squat_bridge': {
      const ankleX = 184;
      const ankleY = 171;
      const hipX = lerp(150, 182, p);
      const hipY = lerp(136, 98, p);
      const shX = lerp(168, 184, p);
      const shY = lerp(92, 52, p);

      const legIK = solveIK2Bone(hipX, hipY, ankleX, ankleY, 38, 38, -1);
      drawLimb(ctx, hipX, hipY, legIK.jx, legIK.jy, 9.4, 7.4);
      drawLimb(ctx, legIK.jx, legIK.jy, ankleX, ankleY, 7.4, 5.4);
      drawJointCap(ctx, legIK.jx, legIK.jy, 5.8);

      if (showVectors) {
        const quadAng = Math.atan2(legIK.jy - hipY, legIK.jx - hipX);
        drawMuscleGlow(
          ctx,
          (hipX + legIK.jx) * 0.5 + 3,
          (hipY + legIK.jy) * 0.5 - 3,
          17,
          9,
          quadAng,
          accentColor,
          0.35 + squeeze * 0.65,
        );
        drawMuscleGlow(ctx, hipX - 4, hipY, 12, 10, 0, accentColor, squeeze);
      }

      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 3, shY - 17, 10, 1);

      // Arms reaching forward for balance while squatting down
      const handX = shX + lerp(48, 10, p);
      const handY = shY + lerp(2, 46, p);
      drawLimb(ctx, shX, shY + 3, handX, handY, 6, 4.4);
      drawJointCap(ctx, handX, handY, 4.4, accentColor);

      if (showVectors) drawForceVector(ctx, 240, 134, 240, 74, accentColor, timeSec);
      break;
    }

    case 'cooldown_chest_stretch': {
      // Vertical doorway / rack post on right
      ctx.fillStyle = '#334155';
      ctx.fillRect(228, 16, 10, 159);

      const lean = lerp(0, 15, p);
      const hipX = 160 + lean * 0.55;
      const hipY = 110;
      const shX = 172 + lean;
      const shY = 66;

      // Split stance stepping forward
      drawLimb(ctx, hipX, hipY, 146, 142, 8.5, 6.5, '#64748b', '#334155');
      drawLimb(ctx, 146, 142, 132, 173, 6.5, 4.8, '#64748b', '#334155');
      drawLimb(ctx, hipX, hipY, 186 + lean * 0.25, 140, 8.8, 6.8);
      drawLimb(ctx, 186 + lean * 0.25, 140, 194, 173, 6.8, 5);

      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.05);
      drawHead(ctx, shX + 6, 46, 10, 1);

      if (showVectors) {
        drawMuscleGlow(ctx, shX + 10, shY + 5, 16, 11, 0.2, accentColor, 0.35 + squeeze * 0.65);
      }

      // Forearm braced vertically on rack post at 90 degrees
      const elX = 224;
      const elY = 68;
      const handX = 224;
      const handY = 34;
      drawLimb(ctx, shX, shY, elX, elY, 6.8, 5.4);
      drawLimb(ctx, elX, elY, handX, handY, 5.4, 4.4);
      drawJointCap(ctx, shX, shY, 6);
      drawJointCap(ctx, elX, elY, 4.8);
      drawJointCap(ctx, handX, handY, 4.8, accentColor);

      if (showVectors) drawForceVector(ctx, 140, 84, 182, 84, accentColor, timeSec);
      break;
    }

    case 'cooldown_cross_body_shoulder': {
      const cx = 180;
      drawLimb(ctx, cx - 9, 112, cx - 13, 144, 8, 6.5);
      drawLimb(ctx, cx - 13, 144, cx - 14, 173, 6.5, 5);
      drawLimb(ctx, cx + 9, 112, cx + 13, 144, 8, 6.5);
      drawLimb(ctx, cx + 13, 144, cx + 14, 173, 6.5, 5);
      drawFrontTorso(ctx, cx, 66, 114, 21, 13);
      drawHead(ctx, cx, 46, 10, 0);

      if (showVectors) {
        drawMuscleGlow(ctx, cx + 22, 68, 15, 13, 0, accentColor, 0.35 + squeeze * 0.65);
      }

      // Right arm stretched horizontally across chest
      const shRX = cx + 21;
      const shRY = 68;
      const handRX = lerp(cx - 26, cx - 44, p);
      const handRY = 76;
      const elRX = lerp(shRX, handRX, 0.5);
      const elRY = 74;

      drawLimb(ctx, shRX, shRY, elRX, elRY, 6.8, 5.4);
      drawLimb(ctx, elRX, elRY, handRX, handRY, 5.4, 4.4);
      drawJointCap(ctx, shRX, shRY, 6);
      drawJointCap(ctx, handRX, handRY, 4.4, '#cbd5e1');

      // Left arm hooking behind stretched forearm to pull closer
      const hookX = lerp(cx - 8, cx - 16, p);
      const hookY = 76;
      drawLimb(ctx, cx - 21, 68, cx - 28, 94, 6.4, 5.2);
      drawLimb(ctx, cx - 28, 94, hookX, hookY, 5.2, 4.4);
      drawJointCap(ctx, hookX, hookY, 4.8, accentColor);

      if (showVectors) drawForceVector(ctx, cx + 8, 56, cx - 34, 56, accentColor, timeSec);
      break;
    }

    case 'cooldown_overhead_triceps': {
      const cx = 180;
      drawLimb(ctx, cx - 9, 112, cx - 13, 144, 8, 6.5);
      drawLimb(ctx, cx - 13, 144, cx - 14, 173, 6.5, 5);
      drawLimb(ctx, cx + 9, 112, cx + 13, 144, 8, 6.5);
      drawLimb(ctx, cx + 13, 144, cx + 14, 173, 6.5, 5);
      drawFrontTorso(ctx, cx, 66, 114, 21, 13);
      drawHead(ctx, cx, 46, 10, 0);

      // Right arm raised and folded behind head
      const shRX = cx + 21;
      const shRY = 66;
      const elRX = cx + lerp(18, 8, p);
      const elRY = lerp(30, 24, p);
      const handRX = cx + 2;
      const handRY = 54;

      if (showVectors) {
        drawMuscleGlow(ctx, (shRX + elRX) * 0.5 + 3, (shRY + elRY) * 0.5, 10, 17, 0.25, accentColor, 0.35 + squeeze * 0.65);
      }

      // Forearm tucked behind head (drawn muted behind elbow)
      drawLimb(ctx, elRX, elRY, handRX, handRY, 5, 4, '#64748b', '#334155');
      drawLimb(ctx, shRX, shRY, elRX, elRY, 6.8, 5.4);
      drawJointCap(ctx, shRX, shRY, 6);
      drawJointCap(ctx, elRX, elRY, 5.2, '#e2e8f0');

      // Left arm reaching overhead to gently guide right elbow inward
      const elLX = cx - 32;
      const elLY = 40;
      drawLimb(ctx, cx - 21, 66, elLX, elLY, 6.4, 5.2);
      drawLimb(ctx, elLX, elLY, elRX - 3, elRY, 5.2, 4.2);
      drawJointCap(ctx, elRX - 3, elRY, 4.6, accentColor);

      if (showVectors) drawForceVector(ctx, cx + 32, 22, cx - 4, 22, accentColor, timeSec);
      break;
    }

    case 'cooldown_childs_pose': {
      // Shins flat on mat, hips sunk back onto heels
      const sink = lerp(0, 10, p);
      const ankleX = 86;
      const ankleY = 171;
      const kneeX = 148;
      const kneeY = 170;
      const hipX = 104;
      const hipY = 144 + sink * 0.4;
      const shX = 176 + lerp(0, 6, p);
      const shY = 134 + sink;

      drawLimb(ctx, kneeX, kneeY, ankleX, ankleY, 6.5, 4.8, '#94a3b8', '#475569');
      drawLimb(ctx, hipX, hipY, kneeX, kneeY, 9.5, 7.5);

      if (showVectors) {
        drawMuscleGlow(ctx, (hipX + shX) * 0.5 + 8, (hipY + shY) * 0.5 - 4, 26, 11, -0.1, accentColor, 0.35 + squeeze * 0.65);
      }

      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 14, shY + 12, 9.5, 1);

      // Arms stretched long forward on floor
      const handX = lerp(246, 268, p);
      const handY = 169;
      const elX = lerp(shX, handX, 0.52);
      const elY = lerp(shY, handY, 0.52) + 4;
      drawLimb(ctx, shX, shY, elX, elY, 6.4, 5);
      drawLimb(ctx, elX, elY, handX, handY, 5, 4);
      drawJointCap(ctx, handX, handY, 4.8, accentColor);

      if (showVectors) drawForceVector(ctx, 214, 134, 266, 150, accentColor, timeSec);
      break;
    }

    case 'cooldown_wall_bicep': {
      // Vertical wall / rack post on left
      ctx.fillStyle = '#334155';
      ctx.fillRect(114, 16, 10, 159);

      const lean = lerp(0, 14, p);
      const hipX = 192 + lean * 0.45;
      const hipY = 110;
      const shX = 194 + lean;
      const shY = 66;

      drawLimb(ctx, hipX, hipY, hipX - 4, 142, 8.8, 6.8);
      drawLimb(ctx, hipX - 4, 142, hipX - 6, 173, 6.8, 5);

      // Straight arm extended backward with palm pressed against wall
      const handX = 126;
      const handY = 76;
      const elX = lerp(shX, handX, 0.5);
      const elY = lerp(shY, handY, 0.5);

      if (showVectors) {
        drawMuscleGlow(ctx, elX + 6, elY - 2, 20, 9, -0.15, accentColor, 0.35 + squeeze * 0.65);
      }

      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 5, 46, 10, 1);
      drawLimb(ctx, shX, shY, elX, elY, 6.8, 5.4);
      drawLimb(ctx, elX, elY, handX, handY, 5.4, 4.4);
      drawJointCap(ctx, shX, shY, 6);
      drawJointCap(ctx, handX, handY, 4.8, accentColor);

      if (showVectors) drawForceVector(ctx, 216, 74, 256, 74, accentColor, timeSec);
      break;
    }

    case 'cooldown_knee_to_chest': {
      // Lying supine on floor mat
      const headX = 100;
      const headY = 158;
      const shX = 126;
      const shY = 160;
      const hipX = 192;
      const hipY = 160;

      const kneeX = lerp(178, 152, p);
      const kneeY = lerp(114, 122, p);
      const ankleX = kneeX + 26;
      const ankleY = kneeY + 18;

      if (showVectors) {
        drawMuscleGlow(ctx, hipX - 6, hipY + 2, 18, 11, 0, accentColor, 0.35 + squeeze * 0.65);
      }

      drawSideTorso(ctx, hipX, hipY, shX, shY, -1.0);
      drawHead(ctx, headX, headY, 10, 1);
      drawLimb(ctx, hipX, hipY, kneeX, kneeY, 9.5, 7.5);
      drawLimb(ctx, kneeX, kneeY, ankleX, ankleY, 7.5, 5.2);
      drawJointCap(ctx, kneeX, kneeY, 5.8);

      // Arms wrapping over knees gently hugging them toward chest
      const ik = solveIK2Bone(shX, shY - 2, kneeX + 4, kneeY + 2, 30, 30, 1);
      drawLimb(ctx, shX, shY - 2, ik.jx, ik.jy, 6.4, 5.2);
      drawLimb(ctx, ik.jx, ik.jy, kneeX + 4, kneeY + 2, 5.2, 4.2);
      drawJointCap(ctx, kneeX + 4, kneeY + 2, 4.8, accentColor);

      if (showVectors) drawForceVector(ctx, 198, 102, 154, 108, accentColor, timeSec);
      break;
    }

    case 'cooldown_quad_stretch': {
      // Support pole on right
      ctx.fillStyle = '#334155';
      ctx.fillRect(240, 20, 8, 155);

      const hipX = 182;
      const hipY = 102;
      const shX = 184;
      const shY = 56;

      // Standing support leg
      drawLimb(ctx, hipX, hipY, hipX + 2, 138, 8.8, 6.8, '#64748b', '#334155');
      drawLimb(ctx, hipX + 2, 138, hipX + 2, 173, 6.8, 5, '#64748b', '#334155');

      // Stretched quad leg: knee pointing straight down, heel pulled up to glutes
      const kneeX = 178;
      const kneeY = 138;
      const ankleX = lerp(146, 156, p);
      const ankleY = lerp(124, 106, p);

      if (showVectors) {
        drawMuscleGlow(ctx, hipX + 3, 120, 10, 18, 0.08, accentColor, 0.35 + squeeze * 0.65);
      }

      drawLimb(ctx, hipX, hipY, kneeX, kneeY, 9.4, 7.4);
      drawLimb(ctx, kneeX, kneeY, ankleX, ankleY, 7.4, 5.2);
      drawJointCap(ctx, kneeX, kneeY, 5.6);

      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 3, 37, 10, 1);

      // Far hand holding support pole
      drawLimb(ctx, shX, shY + 4, 240, 68, 5.6, 4.4, '#64748b', '#334155');
      // Near hand holding ankle behind hip
      const ik = solveIK2Bone(shX, shY + 2, ankleX, ankleY, 30, 30, -1);
      drawLimb(ctx, shX, shY + 2, ik.jx, ik.jy, 6.4, 5.2);
      drawLimb(ctx, ik.jx, ik.jy, ankleX, ankleY, 5.2, 4.2);
      drawJointCap(ctx, ankleX, ankleY, 5, accentColor);

      if (showVectors) drawForceVector(ctx, 134, 134, 146, 98, accentColor, timeSec);
      break;
    }

    case 'cooldown_hamstring_stretch': {
      const hipX = 152;
      const hipY = 108;

      // Back bent supporting leg
      drawLimb(ctx, hipX, hipY, 160, 142, 8.5, 6.8, '#64748b', '#334155');
      drawLimb(ctx, 160, 142, 152, 173, 6.8, 5, '#64748b', '#334155');

      // Front extended straight leg with flexed toes
      const frontKneeX = 188;
      const frontKneeY = 138;
      const frontHeelX = 224;
      const frontHeelY = 171;
      drawLimb(ctx, hipX, hipY, frontKneeX, frontKneeY, 9.4, 7.4);
      drawLimb(ctx, frontKneeX, frontKneeY, frontHeelX, frontHeelY, 7.4, 5.2);
      // Flexed toes pointing up
      drawLimb(ctx, frontHeelX, frontHeelY, frontHeelX + 10, frontHeelY - 10, 4.6, 3.8, '#cbd5e1', '#64748b');

      if (showVectors) {
        drawMuscleGlow(ctx, 170, 128, 19, 9, 0.72, accentColor, 0.35 + squeeze * 0.65);
      }

      // Straight back hinging smoothly forward over extended leg
      const torsoAng = lerp(-1.12, -0.44, p);
      const shX = hipX + Math.cos(torsoAng) * 48;
      const shY = hipY + Math.sin(torsoAng) * 48;
      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + Math.cos(torsoAng) * 16, shY + Math.sin(torsoAng) * 16, 10, 1);

      // Hands reaching lightly toward thigh / shin
      const handX = lerp(186, 208, p);
      const handY = lerp(128, 146, p);
      drawLimb(ctx, shX, shY + 2, handX, handY, 6, 4.4);
      drawJointCap(ctx, handX, handY, 4.6, accentColor);

      if (showVectors) drawForceVector(ctx, 212, 74, 224, 114, accentColor, timeSec);
      break;
    }

    case 'cooldown_figure4_glute': {
      // Lying supine on mat
      const headX = 96;
      const headY = 158;
      const shX = 122;
      const shY = 160;
      const hipX = 190;
      const hipY = 160;
      const pull = lerp(0, 20, p);

      if (showVectors) {
        drawMuscleGlow(ctx, hipX + 2, hipY - 4, 16, 12, 0, accentColor, 0.35 + squeeze * 0.65);
      }

      drawSideTorso(ctx, hipX, hipY, shX, shY, -1.0);
      drawHead(ctx, headX, headY, 10, 1);

      // Supporting leg pulled gently toward chest
      const supKneeX = 186 - pull;
      const supKneeY = 114;
      const supFootX = 224 - pull;
      const supFootY = 118;
      drawLimb(ctx, hipX, hipY, supKneeX, supKneeY, 9.2, 7.2, '#94a3b8', '#475569');
      drawLimb(ctx, supKneeX, supKneeY, supFootX, supFootY, 7.2, 5, '#94a3b8', '#475569');

      // Crossed Figure-4 leg: knee rotated outward, ankle resting over opposite knee
      const figKneeX = 212 - pull * 0.65;
      const figKneeY = 132;
      const figAnkleX = supKneeX + 4;
      const figAnkleY = supKneeY + 4;
      drawLimb(ctx, hipX, hipY, figKneeX, figKneeY, 9.2, 7.2);
      drawLimb(ctx, figKneeX, figKneeY, figAnkleX, figAnkleY, 7.2, 5);
      drawJointCap(ctx, figAnkleX, figAnkleY, 5, accentColor);

      // Hands wrapping behind supporting thigh
      const holdX = lerp(hipX, supKneeX, 0.56);
      const holdY = lerp(hipY, supKneeY, 0.56);
      const ik = solveIK2Bone(shX, shY - 2, holdX, holdY, 32, 32, 1);
      drawLimb(ctx, shX, shY - 2, ik.jx, ik.jy, 6.2, 5);
      drawLimb(ctx, ik.jx, ik.jy, holdX, holdY, 5, 4.2);
      drawJointCap(ctx, holdX, holdY, 4.4, '#e2e8f0');

      if (showVectors) drawForceVector(ctx, 212, 98, 166, 102, accentColor, timeSec);
      break;
    }

    case 'cooldown_wall_calf': {
      // Vertical wall on right
      ctx.fillStyle = '#334155';
      ctx.fillRect(244, 16, 12, 159);

      const lean = lerp(0, 14, p);
      const backFootX = 116;
      const backFootY = 172;
      const hipX = 174 + lean * 0.75;
      const hipY = 104;
      const backKneeX = lerp(backFootX, hipX, 0.5);
      const backKneeY = lerp(backFootY, hipY, 0.5);
      const shX = 198 + lean;
      const shY = 64;

      // Back straight leg with heel pressed flat into floor
      drawLimb(ctx, backFootX - 6, 172, backFootX + 14, 172, 4.6, 4, '#cbd5e1', '#64748b');
      drawLimb(ctx, hipX, hipY, backKneeX, backKneeY, 9.2, 7.4);
      drawLimb(ctx, backKneeX, backKneeY, backFootX, backFootY, 7.4, 5.2);

      if (showVectors) {
        drawMuscleGlow(ctx, (backKneeX + backFootX) * 0.5 - 4, (backKneeY + backFootY) * 0.5 + 2, 10, 18, 0.72, accentColor, 0.35 + squeeze * 0.65);
      }

      // Front bent knee
      const frontKneeX = 212 + lean * 0.8;
      const frontKneeY = 132;
      drawLimb(ctx, hipX, hipY, frontKneeX, frontKneeY, 8.8, 7, '#64748b', '#334155');
      drawLimb(ctx, frontKneeX, frontKneeY, 208, 172, 7, 5, '#64748b', '#334155');

      drawSideTorso(ctx, hipX, hipY, shX, shY, 1.0);
      drawHead(ctx, shX + 10, 46, 10, 1);

      // Arms pressing forward against wall
      const handX = 242;
      const handY = 70;
      const ik = solveIK2Bone(shX, shY + 2, handX, handY, 24, 24, 1);
      drawLimb(ctx, shX, shY + 2, ik.jx, ik.jy, 6.4, 5);
      drawLimb(ctx, ik.jx, ik.jy, handX, handY, 5, 4.2);
      drawJointCap(ctx, handX, handY, 4.8, accentColor);

      if (showVectors) drawForceVector(ctx, 188, 118, 232, 118, accentColor, timeSec);
      break;
    }

    default: {
      const cx = 180, barY = lerp(124, 62, p);
      drawFrontTorso(ctx, cx, 78, 134, 22, 13);
      drawHead(ctx, cx, 58, 10, 0);
      if (showVectors) drawMuscleGlow(ctx, cx, 94, 24, 14, 0, accentColor, squeeze);
      const ikL = solveIK2Bone(cx - 21, 80, cx - 44, barY, 30, 28, -1);
      const ikR = solveIK2Bone(cx + 21, 80, cx + 44, barY, 30, 28, 1);
      drawLimb(ctx, cx - 21, 80, ikL.jx, ikL.jy, 6.5, 5);
      drawLimb(ctx, ikL.jx, ikL.jy, cx - 44, barY, 5, 4);
      drawLimb(ctx, cx + 21, 80, ikR.jx, ikR.jy, 6.5, 5);
      drawLimb(ctx, ikR.jx, ikR.jy, cx + 44, barY, 5, 4);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 66, barY);
      ctx.lineTo(cx + 66, barY);
      ctx.stroke();
      roundRectPath(ctx, cx - 64, barY - 12, 10, 24, 3);
      ctx.fillStyle = accentColor;
      ctx.fill();
      roundRectPath(ctx, cx + 54, barY - 12, 10, 24, 3);
      ctx.fill();
      if (showVectors) drawForceVector(ctx, cx + 82, 122, cx + 82, 64, accentColor, timeSec);
    }
  }

  ctx.restore();
}
