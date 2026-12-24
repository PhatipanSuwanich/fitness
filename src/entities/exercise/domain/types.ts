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
  | 'machine_shoulder_press'
  | 'triceps_pushdown'
  | 'overhead_cable_triceps'
  | 'lat_pulldown'
  | 'chest_supported_row'
  | 'seated_cable_row'
  | 'single_arm_cable_row'
  | 'smith_reverse_row'
  | 'straight_arm_pulldown'
  | 'face_pull'
  | 'machine_preacher_curl'
  | 'cable_bicep_curl'
  | 'goblet_squat'
  | 'rdl'
  | 'bulgarian_split'
  | 'leg_extension'
  | 'cable_leg_curl'
  | 'calf_raise'
  | 'hyperextension'
  | 'warmup_arm_circles'
  | 'warmup_external_rotation'
  | 'warmup_scapular_pushup'
  | 'warmup_cat_cow'
  | 'warmup_band_pull_apart'
  | 'warmup_scapular_pulldown'
  | 'warmup_ankle_rocks'
  | 'warmup_leg_swings'
  | 'warmup_worlds_greatest'
  | 'warmup_squat_bridge'
  | 'cooldown_chest_stretch'
  | 'cooldown_cross_body_shoulder'
  | 'cooldown_overhead_triceps'
  | 'cooldown_childs_pose'
  | 'cooldown_wall_bicep'
  | 'cooldown_knee_to_chest'
  | 'cooldown_quad_stretch'
  | 'cooldown_hamstring_stretch'
  | 'cooldown_figure4_glute'
  | 'cooldown_wall_calf'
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
  anim?: AnimType;
  actionLabel?: string;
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
