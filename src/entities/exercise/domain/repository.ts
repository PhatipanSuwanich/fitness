import type { CustomExercisesByDay, Exercise } from './types';

export interface CustomExerciseRepository {
  subscribe(
    uid: string,
    onData: (byDay: CustomExercisesByDay) => void,
    onError: (err: Error) => void,
  ): () => void;
  save(uid: string, exercise: Exercise): Promise<void>;
  delete(uid: string, exerciseId: string): Promise<void>;
}
