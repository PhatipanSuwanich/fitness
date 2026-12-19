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
