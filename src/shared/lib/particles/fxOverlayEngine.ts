interface SparkParticle {
  kind: 'spark';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  decay: number;
}

interface ConfettiParticle {
  kind: 'confetti';
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vRot: number;
  color: string;
  life: number;
  decay: number;
}

type FxParticle = SparkParticle | ConfettiParticle;

let particles: FxParticle[] = [];
let attachedCanvas: HTMLCanvasElement | null = null;
let rafId: number | null = null;

function resizeCanvas(): void {
  if (!attachedCanvas || typeof window === 'undefined') return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  attachedCanvas.width = Math.round(window.innerWidth * dpr);
  attachedCanvas.height = Math.round(window.innerHeight * dpr);
  attachedCanvas.style.width = `${window.innerWidth}px`;
  attachedCanvas.style.height = `${window.innerHeight}px`;
  const ctx = attachedCanvas.getContext('2d');
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}

function tick(): void {
  rafId = null;
  if (!attachedCanvas) return;
  const ctx = attachedCanvas.getContext('2d');
  if (!ctx) return;

  if (particles.length === 0) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    return;
  }

  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;

    if (p.kind === 'spark') {
      p.vy += 0.14;
      p.vx *= 0.94;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      p.vy += 0.32;
      p.vx *= 0.99;
      p.rot += p.vRot;
      if (p.life <= 0 || p.y > window.innerHeight + 30) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 1.3);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
  }

  if (particles.length > 0) {
    rafId = requestAnimationFrame(tick);
  } else {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function ensureLoop(): void {
  if (rafId === null && attachedCanvas) {
    rafId = requestAnimationFrame(tick);
  }
}

export function attachFxCanvas(canvas: HTMLCanvasElement): () => void {
  attachedCanvas = canvas;
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  if (particles.length > 0) {
    ensureLoop();
  }
  return () => {
    window.removeEventListener('resize', resizeCanvas);
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    attachedCanvas = null;
  };
}

export function spawnMicroSparks(x: number, y: number, accentColor: string): void {
  const palette = [accentColor, '#ffffff', '#fde047', accentColor];
  for (let i = 0; i < 18; i++) {
    const ang = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.4;
    const spd = 2.2 + Math.random() * 4.5;
    particles.push({
      kind: 'spark',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 1.2,
      size: 2.2 + Math.random() * 2.5,
      color: palette[i % palette.length],
      life: 1,
      decay: 0.032 + Math.random() * 0.02,
    });
  }
  ensureLoop();
}

function launchConfettiWave(originX: number, originY: number, count = 65): void {
  const colors = ['#F97316', '#0EA5E9', '#10B981', '#FACC15', '#A855F7', '#F43F5E', '#FFFFFF'];
  for (let i = 0; i < count; i++) {
    particles.push({
      kind: 'confetti',
      x: originX + (Math.random() - 0.5) * 90,
      y: originY,
      vx: (Math.random() - 0.5) * 14,
      vy: -(Math.random() * 11 + 6),
      w: 6 + Math.random() * 6,
      h: 3.5 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.28,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
      decay: 0.0085 + Math.random() * 0.004,
    });
  }
  ensureLoop();
}

export function launchMultiWaveConfetti(): void {
  if (typeof window === 'undefined') return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  launchConfettiWave(w * 0.5, h * 0.48, 75);
  setTimeout(() => launchConfettiWave(w * 0.22, h * 0.58, 55), 320);
  setTimeout(() => launchConfettiWave(w * 0.78, h * 0.58, 55), 620);
}
