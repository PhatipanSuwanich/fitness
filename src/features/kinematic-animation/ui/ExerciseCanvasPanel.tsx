import { useEffect, useRef, useState } from 'react';
import { Maximize2, MoveUpRight, Pause, Play, Youtube } from 'lucide-react';
import { getExerciseYoutubeUrl, type Exercise } from '@/entities/exercise';
import { computeHypertrophyTempo } from '../domain/tempo';
import type { AnimSpeed } from '../domain/types';
import { renderExerciseCanvas } from '../lib/renderExerciseCanvas';

interface ExerciseCanvasPanelProps {
  exercise: Exercise;
  accentColor: string;
  suspendLoop?: boolean;
  mode?: 'workout' | 'warmup' | 'cooldown';
  onOpenCinema: (phaseTime: number, speed: AnimSpeed, showVectors: boolean) => void;
}

export function ExerciseCanvasPanel({
  exercise,
  accentColor,
  suspendLoop = false,
  mode = 'workout',
  onOpenCinema,
}: ExerciseCanvasPanelProps) {
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<AnimSpeed>(1);
  const [showVectors, setShowVectors] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseTextRef = useRef<HTMLSpanElement | null>(null);
  const phaseDotRef = useRef<HTMLSpanElement | null>(null);
  const tempoBarRef = useRef<HTMLDivElement | null>(null);

  const prefRef = useRef({
    paused: false,
    speed: 1 as AnimSpeed,
    showVectors: true,
    suspendLoop: false,
    phaseTime: Math.random() * 1.2,
  });

  useEffect(() => {
    prefRef.current.paused = paused;
    prefRef.current.speed = speed;
    prefRef.current.showVectors = showVectors;
    prefRef.current.suspendLoop = suspendLoop;
  }, [paused, speed, showVectors, suspendLoop]);

  useEffect(() => {
    let rafId = 0;
    let lastTs = 0;

    const loop = (ts: number) => {
      const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
      lastTs = ts;

      const canvas = canvasRef.current;
      if (canvas && !prefRef.current.suspendLoop) {
        const rect = canvas.getBoundingClientRect();
        if (rect.bottom >= -60 && rect.top <= window.innerHeight + 60) {
          if (!prefRef.current.paused) {
            prefRef.current.phaseTime += dt * prefRef.current.speed;
          }
          const tempo = computeHypertrophyTempo(prefRef.current.phaseTime);
          renderExerciseCanvas(
            canvas,
            exercise.anim,
            accentColor,
            tempo,
            prefRef.current.showVectors,
            ts / 1000,
          );

          if (tempoBarRef.current) {
            tempoBarRef.current.style.width = `${(tempo.u * 100).toFixed(1)}%`;
          }
          if (phaseTextRef.current && phaseDotRef.current) {
            if (tempo.phase === 'concentric') {
              phaseTextRef.current.textContent =
                exercise.actionLabel ||
                (mode === 'cooldown'
                  ? 'ค่อยๆ ยืดเข้าท่า'
                  : mode === 'warmup'
                    ? 'ขยับเปิดข้อต่อ'
                    : 'ออกแรง');
              phaseTextRef.current.className = 'text-white';
              phaseDotRef.current.className =
                mode === 'cooldown' ? 'w-2 h-2 rounded-full bg-cyan-400' : 'w-2 h-2 rounded-full accent-bg';
            } else if (tempo.phase === 'squeeze') {
              phaseTextRef.current.textContent =
                mode === 'cooldown'
                  ? 'ค้างหายใจลึกๆ'
                  : mode === 'warmup'
                    ? 'ยืดสุด / ค้างเบาๆ'
                    : 'บีบเกร็งค้าง 1 วิ';
              phaseTextRef.current.className =
                mode === 'cooldown' ? 'text-cyan-300' : 'text-amber-300';
              phaseDotRef.current.className =
                mode === 'cooldown'
                  ? 'w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]'
                  : 'w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]';
            } else {
              phaseTextRef.current.textContent =
                mode === 'cooldown'
                  ? 'ผ่อนคลายเบาๆ'
                  : mode === 'warmup'
                    ? 'คลายกลับช้าๆ'
                    : 'ผ่อนต้านช้าๆ';
              phaseTextRef.current.className = 'text-sky-300';
              phaseDotRef.current.className = 'w-2 h-2 rounded-full bg-sky-400';
            }
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [accentColor, exercise.actionLabel, exercise.anim, mode]);

  return (
    <div className="mt-3 rounded-2xl overflow-hidden border border-slate-700/75 bg-[#060c18] shadow-inner">
      <div
        className="relative cursor-pointer group"
        onClick={() =>
          onOpenCinema(prefRef.current.phaseTime, prefRef.current.speed, prefRef.current.showVectors)
        }
      >
        <canvas
          ref={canvasRef}
          className={`w-full block ${
            mode === 'workout' ? 'h-[158px] sm:h-[176px]' : 'h-[138px] sm:h-[154px]'
          }`}
        />

        <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-xl bg-slate-950/85 border border-slate-700/80 backdrop-blur text-[10px] font-bold flex items-center gap-1.5 shadow">
          <span ref={phaseDotRef} className="w-2 h-2 rounded-full accent-bg" />
          <span ref={phaseTextRef} className="text-white">
            {exercise.actionLabel || 'ออกแรง'}
          </span>
        </div>

        <div className="absolute top-2.5 right-2.5 px-2 py-1 rounded-xl bg-slate-950/80 border border-slate-700/70 text-[10px] font-bold accent-text">
          🎯 {exercise.muscleLabel || exercise.badge}
        </div>

        <div className="absolute bottom-0 inset-x-0 h-1 bg-slate-900/90">
          <div ref={tempoBarRef} className="h-full accent-bg" style={{ width: '0%' }} />
        </div>
      </div>

      <div className="px-2.5 py-1.5 bg-slate-950/90 border-t border-slate-800/90 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center active:scale-90 transition"
            title="เล่น/หยุด"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
          <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-800">
            {([0.5, 1, 1.5] as AnimSpeed[]).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setSpeed(spd)}
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums transition ${
                  speed === spd ? 'accent-bg text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowVectors((prev) => !prev)}
            className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition active:scale-95 ${
              showVectors
                ? 'accent-soft-bg accent-text accent-border'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            <MoveUpRight className="w-3 h-3" />
            <span>Vectors</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenCinema(
                prefRef.current.phaseTime,
                prefRef.current.speed,
                prefRef.current.showVectors,
              )
            }
            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[10px] font-bold text-slate-200 flex items-center gap-1 active:scale-95 transition"
          >
            <Maximize2 className="w-3 h-3" />
            <span>เต็มจอ</span>
          </button>
          <a
            href={getExerciseYoutubeUrl(exercise)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-[10px] font-bold text-rose-300 flex items-center gap-1 active:scale-95 transition"
            title="ดูคลิปสอนท่าจริงสั้นๆ ใน YouTube"
          >
            <Youtube className="w-3.5 h-3.5 text-rose-400" />
            <span>คลิปสั้น</span>
          </a>
        </div>
      </div>
    </div>
  );
}
