import { doc, onSnapshot, setDoc, type Firestore } from 'firebase/firestore';
import type { WorkoutProfileRepository } from '../domain/repository';
import type { WorkoutProfile } from '../domain/types';

export class FirestoreWorkoutProfileRepository implements WorkoutProfileRepository {
  constructor(private readonly db: Firestore) {}

  subscribe(
    uid: string,
    onData: (profile: WorkoutProfile | null) => void,
    onError: (err: Error) => void,
  ): () => void {
    const docRef = doc(this.db, 'users', uid);
    return onSnapshot(
      docRef,
      (snap) => {
        if (!snap.exists()) {
          onData(null);
          return;
        }
        const data = snap.data() as Partial<WorkoutProfile>;
        onData({
          activeLogs: data.activeLogs ?? { push: {}, pull: {}, legs: {} },
          previousLogs: data.previousLogs ?? {},
          updatedAt: Number(data.updatedAt) || Date.now(),
        });
      },
      (err) => onError(err),
    );
  }

  async save(uid: string, profile: WorkoutProfile): Promise<void> {
    const docRef = doc(this.db, 'users', uid);
    await setDoc(
      docRef,
      {
        activeLogs: profile.activeLogs,
        previousLogs: profile.previousLogs,
        updatedAt: profile.updatedAt,
      },
      { merge: true },
    );
  }
}
