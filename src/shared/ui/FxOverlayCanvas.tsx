import { useEffect, useRef } from 'react';
import { attachFxCanvas } from '../lib/particles/fxOverlayEngine';

export function FxOverlayCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return attachFxCanvas(canvas);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[110]"
      aria-hidden="true"
    />
  );
}
