import type { WorkoutProfileRepository } from '../domain/repository';
import type { WorkoutProfile } from '../domain/types';

const STORAGE_KEY = 'ppl_workout_profile_v1';

function readProfile(): WorkoutProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as WorkoutProfile;
  } catch {
    return null;
  }
}

export class LocalWorkoutProfileRepository implements WorkoutProfileRepository {
  private listeners = new Set<(profile: WorkoutProfile | null) => void>();

  subscribe(
    _uid: string,
    onData: (profile: WorkoutProfile | null) => void,
    _onError: (err: Error) => void,
  ): () => void {
    this.listeners.add(onData);
    onData(readProfile());
    return () => {
      this.listeners.delete(onData);
    };
  }

  async save(_uid: string, profile: WorkoutProfile): Promise<void> {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    this.listeners.forEach((fn) => fn(profile));
  }
}
