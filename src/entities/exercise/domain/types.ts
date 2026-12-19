export type WorkoutDay = 'push' | 'pull' | 'legs';
export type TabKey = WorkoutDay | 'history';

export type AnimType =
  | 'incline_press'
  | 'flat_press'
  | 'low_to_high_fly'
  | 'high_to_low_fly'
  | 'mid_crossover'
  | 'pec_deck'
  | 'cable_lateral'
  | 'triceps_pushdown'
  | 'lat_pulldown'
  | 'chest_supported_row'
  | 'seated_cable_row'
  | 'smith_reverse_row'
  | 'straight_arm_pulldown'
  | 'face_pull'
  | 'cable_bicep_curl'
  | 'goblet_squat'
  | 'rdl'
  | 'bulgarian_split'
  | 'leg_extension'
  | 'cable_leg_curl'
  | 'calf_raise'
  | 'hyperextension'
  | 'custom';

export interface Exercise {
  id: string;
  day?: WorkoutDay;
  name: string;
  defaultSets: number;
  repsTarget: string;
  defaultReps: number;
  restSec: number;
  badge: string;
  badgeStyle: string;
  muscleLabel: string;
  actionLabel: string;
  anim: AnimType;
  technique: string;
  youtubeQuery?: string;
  youtubeUrl?: string;
  hidden?: boolean;
  isCustom?: boolean;
  createdAt?: number;
}

export interface RoutineStep {
  id: string;
  name: string;
  duration: string;
  timerSec?: number;
  focus: string;
  cue: string;
  youtubeQuery: string;
}

export interface DayProgram {
  title: string;
  subtitle: string;
  color: string;
  rgb: string;
  warmup: RoutineStep[];
  cooldown: RoutineStep[];
  exercises: Exercise[];
}

export type CustomExercisesByDay = Record<WorkoutDay, Exercise[]>;
