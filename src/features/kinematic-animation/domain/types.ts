export type AnimPhase = 'concentric' | 'squeeze' | 'eccentric';

export interface TempoState {
  u: number;
  p: number;
  phase: AnimPhase;
  squeeze: number;
}

export type AnimSpeed = 0.5 | 1 | 1.5;

export interface AnimPref {
  paused: boolean;
  speed: AnimSpeed;
  showVectors: boolean;
  phaseTime: number;
}

export interface IKResult {
  jx: number;
  jy: number;
  ex: number;
  ey: number;
}
