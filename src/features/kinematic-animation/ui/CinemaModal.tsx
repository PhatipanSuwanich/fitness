import { useEffect, useRef, useState } from 'react';
import { ExternalLink, MoveUpRight, Pause, Play, Sparkles, X, Youtube } from 'lucide-react';
import { getExerciseYoutubeUrl, type Exercise } from '@/entities/exercise';
import { computeHypertrophyTempo } from '../domain/tempo';
import type { AnimSpeed } from '../domain/types';
import { renderExerciseCanvas } from '../lib/renderExerciseCanvas';

interface CinemaModalProps {
  open: boolean;
  exercise: Exercise | null;
  accentColor: string;
  initialPhaseTime: number;
  initialSpeed: AnimSpeed;
  initialShowVectors: boolean;
  onClose: () => void;
}

export function CinemaModal({
  open,
  exercise,
  accentColor,
  initialPhaseTime,
  initialSpeed,
  initialShowVectors,
  onClose,
}: CinemaModalProps) {
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<AnimSpeed>(initialSpeed);
  const [showVectors, setShowVectors] = useState(initialShowVectors);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseTextRef = useRef<HTMLSpanElement | null>(null);
  const phaseDotRef = useRef<HTMLSpanElement | null>(null);
  const tempoBarRef = useRef<HTMLDivElement | null>(null);
  const runtimeRef = useRef({
    paused: false,
    speed: initialSpeed,
    showVectors: initialShowVectors,
    phaseTime: initialPhaseTime,
  });

  useEffect(() => {
    if (open) {
      setPaused(false);
      setSpeed(initialSpeed);
      setShowVectors(initialShowVectors);
      runtimeRef.current = {
        paused: false,
        speed: initialSpeed,
        showVectors: initialShowVectors,
        phaseTime: initialPhaseTime,
      };
    }
  }, [open, initialPhaseTime, initialSpeed, initialShowVectors]);

  useEffect(() => {
    runtimeRef.current.paused = paused;
    runtimeRef.current.speed = speed;
    runtimeRef.current.showVectors = showVectors;
  }, [paused, speed, showVectors]);

  useEffect(() => {
    if (!open || !exercise) return;
    let rafId = 0;
    let lastTs = 0;

    const loop = (ts: number) => {
      const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
      lastTs = ts;

      const canvas = canvasRef.current;
      if (canvas) {
        if (!runtimeRef.current.paused) {
          runtimeRef.current.phaseTime += dt * runtimeRef.current.speed;
        }
        const tempo = computeHypertrophyTempo(runtimeRef.current.phaseTime);
        renderExerciseCanvas(
          canvas,
          exercise.anim,
          accentColor,
          tempo,
          runtimeRef.current.showVectors,
          ts / 1000,
        );

        if (tempoBarRef.current) {
          tempoBarRef.current.style.width = `${(tempo.u * 100).toFixed(1)}%`;
        }
        if (phaseTextRef.current && phaseDotRef.current) {
          if (tempo.phase === 'concentric') {
            phaseTextRef.current.textContent = exercise.actionLabel || 'ออกแรง';
            phaseTextRef.current.className = 'text-white';
            phaseDotRef.current.className = 'w-2 h-2 rounded-full accent-bg';
          } else if (tempo.phase === 'squeeze') {
            phaseTextRef.current.textContent = 'บีบเกร็งค้าง 1 วิ';
            phaseTextRef.current.className = 'text-amber-300';
            phaseDotRef.current.className =
              'w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]';
          } else {
            phaseTextRef.current.textContent = 'ผ่อนต้านช้าๆ';
            phaseTextRef.current.className = 'text-sky-300';
            phaseDotRef.current.className = 'w-2 h-2 rounded-full bg-sky-400';
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [open, exercise, accentColor]);

  if (!open || !exercise) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3.5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cinema-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg glass-card border border-slate-700/80 rounded-3xl p-4 sm:p-5 shadow-2xl space-y-3.5 animate-modal max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full accent-soft-bg accent-text border accent-border mb-1">
              {exercise.badge} • {exercise.repsTarget}
            </span>
            <h3
              id="cinema-modal-title"
              className="font-display text-base sm:text-lg font-extrabold text-white leading-snug"
            >
              {exercise.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 bg-[#060c18]">
          <canvas ref={canvasRef} className="w-full h-[250px] sm:h-[290px] block" />

          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-slate-950/85 border border-slate-700/80 backdrop-blur text-[11px] font-bold flex items-center gap-1.5 shadow-lg">
            <span ref={phaseDotRef} className="w-2 h-2 rounded-full accent-bg" />
            <span ref={phaseTextRef} className="text-white">
              {exercise.actionLabel || 'ออกแรง'}
            </span>
          </div>

          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-xl bg-slate-950/85 border border-slate-700/70 text-[10px] font-bold accent-text">
            🎯 {exercise.muscleLabel || exercise.badge}
          </div>

          <div className="absolute bottom-0 inset-x-0 bg-slate-950/85 px-3 py-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between text-[9px] text-slate-400 font-semibold mb-1">
              <span>ออกแรง 1.0 วิ</span>
              <span className="text-amber-300">บีบค้าง 0.8 วิ</span>
              <span className="text-sky-300">ผ่อนต้านช้าๆ 2.2 วิ</span>
            </div>
            <div className="relative h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="absolute inset-y-0 left-0 w-[25%] bg-white/10 border-r border-slate-950" />
              <div className="absolute inset-y-0 left-[25%] w-[20%] bg-amber-400/15 border-r border-slate-950" />
              <div ref={tempoBarRef} className="h-full accent-bg rounded-full" style={{ width: '0%' }} />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/85 border border-slate-800 rounded-2xl p-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaused((prev) => !prev)}
              className="px-3 py-1.5 rounded-xl accent-bg text-white text-xs font-bold flex items-center gap-1.5 active:scale-95 transition"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{paused ? 'เล่นต่อ' : 'หยุด'}</span>
            </button>
            <div className="flex items-center bg-slate-950/90 rounded-xl p-0.5 border border-slate-800">
              {([0.5, 1, 1.5] as AnimSpeed[]).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setSpeed(spd)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold tabular-nums transition ${
                    speed === spd ? 'accent-bg text-white' : 'text-slate-400'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowVectors((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 active:scale-95 transition ${
              showVectors
                ? 'accent-soft-bg accent-border accent-text'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            <MoveUpRight className="w-3.5 h-3.5" />
            <span>Vectors: {showVectors ? 'เปิด' : 'ปิด'}</span>
          </button>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
          <div className="space-y-1.5">
            <div className="text-xs font-bold accent-text flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>คิวเทคนิคทางชีวกลศาสตร์</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{exercise.technique}</p>
          </div>
          <a
            href={getExerciseYoutubeUrl(exercise)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition shadow-lg"
          >
            <Youtube className="w-4 h-4" />
            <span>ดูท่าจริง (คลิปสั้น YouTube)</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>
      </div>
    </div>
  );
}
