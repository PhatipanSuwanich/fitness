import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import type { CustomExerciseRepository } from '../domain/repository';
import type { CustomExercisesByDay, Exercise, WorkoutDay } from '../domain/types';

function emptyByDay(): CustomExercisesByDay {
  return { push: [], pull: [], legs: [] };
}

export class FirestoreCustomExerciseRepository implements CustomExerciseRepository {
  constructor(private readonly db: Firestore) {}

  subscribe(
    uid: string,
    onData: (byDay: CustomExercisesByDay) => void,
    onError: (err: Error) => void,
  ): () => void {
    const colRef = collection(this.db, 'users', uid, 'customExercises');
    return onSnapshot(
      colRef,
      (snapshot) => {
        const grouped = emptyByDay();
        snapshot.forEach((docSnap) => {
          const raw = docSnap.data() as Partial<Exercise> & { day?: WorkoutDay };
          const day: WorkoutDay =
            raw.day === 'pull' || raw.day === 'legs' ? raw.day : 'push';
          grouped[day].push({
            id: docSnap.id,
            day,
            name: raw.name ?? 'Custom Exercise',
            defaultSets: Number(raw.defaultSets) || 3,
            repsTarget: raw.repsTarget ?? '10-12 ครั้ง',
            defaultReps: Number(raw.defaultReps) || 10,
            restSec: Number(raw.restSec) || 60,
            badge: raw.badge ?? 'ปานกลาง',
            badgeStyle: raw.badgeStyle ?? 'bg-slate-700/60 text-slate-200 border-slate-600',
            muscleLabel: raw.muscleLabel ?? raw.badge ?? 'เฉพาะจุด',
            actionLabel: raw.actionLabel ?? 'ออกแรงโฟกัส',
            anim: raw.anim ?? 'custom',
            technique: raw.technique ?? 'โฟกัสจังหวะต้านช้าและบีบกล้ามเนื้อเป้าหมาย',
            youtubeQuery: raw.youtubeQuery,
            youtubeUrl: raw.youtubeUrl,
            isCustom: true,
            createdAt: Number(raw.createdAt) || 0,
          });
        });

        (['push', 'pull', 'legs'] as WorkoutDay[]).forEach((d) => {
          grouped[d].sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
        });

        onData(grouped);
      },
      (err) => onError(err),
    );
  }

  async save(uid: string, exercise: Exercise): Promise<void> {
    const docRef = doc(this.db, 'users', uid, 'customExercises', exercise.id);
    const payload = Object.fromEntries(
      Object.entries({
        ...exercise,
        hidden: undefined,
        isCustom: true,
        createdAt: exercise.createdAt ?? Date.now(),
      }).filter(([, value]) => value !== undefined),
    );
    await setDoc(docRef, payload);
  }

  async delete(uid: string, exerciseId: string): Promise<void> {
    const docRef = doc(this.db, 'users', uid, 'customExercises', exerciseId);
    await deleteDoc(docRef);
  }
}
