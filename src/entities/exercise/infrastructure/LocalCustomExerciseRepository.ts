import type { CustomExerciseRepository } from '../domain/repository';
import type { CustomExercisesByDay, Exercise, WorkoutDay } from '../domain/types';

const STORAGE_KEY = 'ppl_custom_exercises_v1';

function readStore(): CustomExercisesByDay {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { push: [], pull: [], legs: [] };
    const parsed = JSON.parse(raw) as Partial<CustomExercisesByDay>;
    return {
      push: Array.isArray(parsed.push) ? parsed.push : [],
      pull: Array.isArray(parsed.pull) ? parsed.pull : [],
      legs: Array.isArray(parsed.legs) ? parsed.legs : [],
    };
  } catch {
    return { push: [], pull: [], legs: [] };
  }
}

export class LocalCustomExerciseRepository implements CustomExerciseRepository {
  private listeners = new Set<(byDay: CustomExercisesByDay) => void>();

  private emit(): void {
    const data = readStore();
    this.listeners.forEach((fn) => fn(data));
  }

  subscribe(
    _uid: string,
    onData: (byDay: CustomExercisesByDay) => void,
    _onError: (err: Error) => void,
  ): () => void {
    this.listeners.add(onData);
    onData(readStore());
    return () => {
      this.listeners.delete(onData);
    };
  }

  async save(_uid: string, exercise: Exercise): Promise<void> {
    const store = readStore();
    const day: WorkoutDay = exercise.day ?? 'push';
    const nextList = store[day].filter((e) => e.id !== exercise.id);
    nextList.push({ ...exercise, day, isCustom: true, createdAt: exercise.createdAt ?? Date.now() });
    store[day] = nextList;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    this.emit();
  }

  async delete(_uid: string, exerciseId: string): Promise<void> {
    const store = readStore();
    (['push', 'pull', 'legs'] as WorkoutDay[]).forEach((d) => {
      store[d] = store[d].filter((e) => e.id !== exerciseId);
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    this.emit();
  }
}
