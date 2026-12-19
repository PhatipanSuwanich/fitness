import { clamp, lerp } from '@/shared';

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) || 249;
  const g = parseInt(clean.substring(2, 4), 16) || 115;
  const b = parseInt(clean.substring(4, 6), 16) || 22;
  return `rgba(${r},${g},${b},${alpha})`;
}

export function drawLimb(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r1: number,
  r2: number,
  fillTop = '#cbd5e1',
  fillBot = '#64748b',
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.1) return;
  const ang = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(ang);

  const grad = ctx.createLinearGradient(0, -r1, 0, r1);
  grad.addColorStop(0, fillTop);
  grad.addColorStop(0.55, '#94a3b8');
  grad.addColorStop(1, fillBot);

  ctx.beginPath();
  ctx.arc(0, 0, r1, Math.PI * 0.5, Math.PI * 1.5);
  ctx.lineTo(len, -r2);
  ctx.arc(len, 0, r2, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(248, 250, 252, 0.25)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();
}

export function drawJointCap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color = '#e2e8f0',
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

export function drawHead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r = 10,
  facing = 1,
): void {
  ctx.save();
  const grad = ctx.createRadialGradient(x + facing * 2, y - 3, 2, x, y, r * 1.2);
  grad.addColorStop(0, '#e2e8f0');
  grad.addColorStop(0.7, '#94a3b8');
  grad.addColorStop(1, '#475569');
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  if (facing !== 0) {
    ctx.beginPath();
    ctx.arc(x + facing * (r * 0.48), y - 1, r * 0.34, -0.7, 0.7);
    ctx.strokeStyle = 'rgba(15,23,42,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSideTorso(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  sx: number,
  sy: number,
  chestBulge = 1,
): void {
  const dx = sx - hx;
  const dy = sy - hy;
  const len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(ang);

  const grad = ctx.createLinearGradient(0, -14, 0, 14);
  grad.addColorStop(0, '#cbd5e1');
  grad.addColorStop(0.5, '#94a3b8');
  grad.addColorStop(1, '#475569');

  ctx.beginPath();
  ctx.moveTo(-4, -8);
  ctx.quadraticCurveTo(len * 0.55, -13 * chestBulge, len + 2, -11);
  ctx.arc(len, 0, 11, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.quadraticCurveTo(len * 0.55, 11, -4, 8);
  ctx.arc(0, 0, 8.5, Math.PI * 0.5, Math.PI * 1.5);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function drawFrontTorso(
  ctx: CanvasRenderingContext2D,
  cx: number,
  shoulderY: number,
  hipY: number,
  shHalfW = 20,
  hipHalfW = 12,
): void {
  ctx.save();
  const grad = ctx.createLinearGradient(cx - shHalfW, shoulderY, cx + shHalfW, hipY);
  grad.addColorStop(0, '#cbd5e1');
  grad.addColorStop(0.5, '#94a3b8');
  grad.addColorStop(1, '#64748b');

  ctx.beginPath();
  ctx.moveTo(cx - shHalfW, shoulderY);
  ctx.quadraticCurveTo(cx, shoulderY - 6, cx + shHalfW, shoulderY);
  ctx.quadraticCurveTo(cx + shHalfW * 0.9, (shoulderY + hipY) * 0.52, cx + hipHalfW, hipY);
  ctx.quadraticCurveTo(cx, hipY + 7, cx - hipHalfW, hipY);
  ctx.quadraticCurveTo(cx - shHalfW * 0.9, (shoulderY + hipY) * 0.52, cx - shHalfW, shoulderY);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function drawMuscleGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  angleRad: number,
  accentColor: string,
  intensity: number,
): void {
  if (intensity <= 0.05) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.scale(1, ry / rx);

  const r = rx * (0.95 + intensity * 0.42);
  const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, r);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, accentColor);
  grad.addColorStop(0.68, hexToRgba(accentColor, 0.45 * intensity));
  grad.addColorStop(1, hexToRgba(accentColor, 0));

  ctx.globalAlpha = clamp(0.32 + intensity * 0.68, 0, 1);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawForceVector(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  timeSec: number,
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 6) return;
  const ang = Math.atan2(dy, dx);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.2;
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.setLineDash([5, 4]);
  ctx.lineDashOffset = -timeSec * 30;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.translate(x2, y2);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(-8, -4.5);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-8, 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawCableTower(
  ctx: CanvasRenderingContext2D,
  x: number,
  pulleyY: number,
  handleX: number,
  handleY: number,
  accentColor: string,
  pullRatio: number,
): void {
  ctx.save();
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x - 6, 14, 12, 162);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x - 6, 14, 12, 162);

  const stackBaseY = 148 - pullRatio * 26;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i === 0 ? accentColor : '#475569';
    ctx.fillRect(x - 4.5, stackBaseY + i * 5.5, 9, 4);
  }

  ctx.beginPath();
  ctx.arc(x, pulleyY, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x, pulleyY);
  ctx.lineTo(handleX, handleY);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

export function drawDumbbell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle = 0,
  accentColor = '#F97316',
  scale = 1,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(-10, -2, 20, 4);
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, -13, -7, 6, 14, 2);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 7, -7, 6, 14, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawBench(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seatX2?: number,
  seatY2?: number,
): void {
  ctx.save();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(lerp(x1, x2, 0.25), lerp(y1, y2, 0.25));
  ctx.lineTo(lerp(x1, x2, 0.25), 174);
  if (seatX2 !== undefined && seatY2 !== undefined) {
    ctx.moveTo(seatX2 - 6, seatY2);
    ctx.lineTo(seatX2 - 6, 174);
  } else {
    ctx.moveTo(lerp(x1, x2, 0.85), lerp(y1, y2, 0.85));
    ctx.lineTo(lerp(x1, x2, 0.85), 174);
  }
  ctx.stroke();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  if (seatX2 !== undefined && seatY2 !== undefined) {
    ctx.lineTo(seatX2, seatY2);
  }
  ctx.stroke();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1 - 3);
  ctx.lineTo(x2, y2 - 3);
  ctx.stroke();
  ctx.restore();
}

export function drawSmithFrame(
  ctx: CanvasRenderingContext2D,
  topX: number,
  topY: number,
  botX: number,
  botY: number,
  barX: number,
  barY: number,
  accentColor: string,
): void {
  ctx.save();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(topX + 26, topY);
  ctx.lineTo(topX + 26, 175);
  ctx.stroke();

  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(topX, topY);
  ctx.lineTo(botX, botY);
  ctx.stroke();

  for (let i = 1; i <= 5; i++) {
    const nx = lerp(topX, botX, i / 6);
    const ny = lerp(topY, botY, i / 6);
    ctx.fillStyle = '#475569';
    ctx.fillRect(nx - 5, ny - 1.5, 5, 3);
  }

  ctx.beginPath();
  ctx.arc(barX, barY, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(barX, barY, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#e2e8f0';
  ctx.fill();
  ctx.restore();
}
