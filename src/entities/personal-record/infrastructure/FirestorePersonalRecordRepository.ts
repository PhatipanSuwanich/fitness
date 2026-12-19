import { collection, doc, onSnapshot, writeBatch, type Firestore } from 'firebase/firestore';
import type { PersonalRecordRepository } from '../domain/repository';
import type { PersonalRecord, PersonalRecordMap } from '../domain/types';

export class FirestorePersonalRecordRepository implements PersonalRecordRepository {
  constructor(private readonly db: Firestore) {}

  subscribe(
    uid: string,
    onData: (prs: PersonalRecordMap) => void,
    onError: (err: Error) => void,
  ): () => void {
    const colRef = collection(this.db, 'users', uid, 'personalRecords');
    return onSnapshot(
      colRef,
      (snapshot) => {
        const map: PersonalRecordMap = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Omit<PersonalRecord, 'exerciseId'>;
          map[docSnap.id] = {
            exerciseId: docSnap.id,
            ...data,
          };
        });
        onData(map);
      },
      (err) => onError(err),
    );
  }

  async upsertMany(uid: string, records: PersonalRecord[]): Promise<void> {
    if (records.length === 0) return;
    const batch = writeBatch(this.db);
    records.forEach((rec) => {
      const docRef = doc(this.db, 'users', uid, 'personalRecords', rec.exerciseId);
      batch.set(docRef, {
        name: rec.name,
        day: rec.day,
        maxWeight: rec.maxWeight,
        repsAtMax: rec.repsAtMax,
        est1RM: rec.est1RM,
        date: rec.date,
      });
    });
    await batch.commit();
  }
}
