import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  where,
  type Firestore,
  type QueryConstraint,
} from 'firebase/firestore';
import type {
  WorkoutSessionQueryOptions,
  WorkoutSessionRepository,
} from '../domain/repository';
import type { WorkoutSession } from '../domain/types';

export class FirestoreWorkoutSessionRepository implements WorkoutSessionRepository {
  constructor(private readonly db: Firestore) {}

  subscribe(
    uid: string,
    onData: (sessions: WorkoutSession[]) => void,
    onError: (err: Error) => void,
    options?: WorkoutSessionQueryOptions,
  ): () => void {
    const colRef = collection(this.db, 'users', uid, 'workoutSessions');
    const constraints: QueryConstraint[] = [];

    if (options?.startTimestamp !== undefined) {
      constraints.push(where('timestamp', '>=', options.startTimestamp));
    }
    if (options?.endTimestamp !== undefined) {
      constraints.push(where('timestamp', '<', options.endTimestamp));
    }
    constraints.push(orderBy('timestamp', 'desc'));

    const q = query(colRef, ...constraints);
    return onSnapshot(
      q,
      (snapshot) => {
        const list: WorkoutSession[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Omit<WorkoutSession, 'docId'>;
          list.push({
            docId: docSnap.id,
            ...data,
          });
        });
        onData(list);
      },
      (err) => onError(err),
    );
  }

  async add(uid: string, session: Omit<WorkoutSession, 'docId'>): Promise<string> {
    const colRef = collection(this.db, 'users', uid, 'workoutSessions');
    const ref = await addDoc(colRef, session);
    return ref.id;
  }

  async setWithId(
    uid: string,
    sessionId: string,
    session: Omit<WorkoutSession, 'docId'>,
  ): Promise<void> {
    const docRef = doc(this.db, 'users', uid, 'workoutSessions', sessionId);
    await setDoc(docRef, session);
  }

  async delete(uid: string, sessionId: string): Promise<void> {
    const docRef = doc(this.db, 'users', uid, 'workoutSessions', sessionId);
    await deleteDoc(docRef);
  }
}
