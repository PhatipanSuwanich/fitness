import type { PersonalRecord, PersonalRecordMap } from './types';

export interface PersonalRecordRepository {
  subscribe(
    uid: string,
    onData: (prs: PersonalRecordMap) => void,
    onError: (err: Error) => void,
  ): () => void;
  upsertMany(uid: string, records: PersonalRecord[]): Promise<void>;
}
