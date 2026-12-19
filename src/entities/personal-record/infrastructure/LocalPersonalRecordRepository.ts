import type { PersonalRecordRepository } from '../domain/repository';
import type { PersonalRecord, PersonalRecordMap } from '../domain/types';

const STORAGE_KEY = 'ppl_personal_records_v1';

function readPRs(): PersonalRecordMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as PersonalRecordMap;
  } catch {
    return {};
  }
}

export class LocalPersonalRecordRepository implements PersonalRecordRepository {
  private listeners = new Set<(prs: PersonalRecordMap) => void>();

  subscribe(
    _uid: string,
    onData: (prs: PersonalRecordMap) => void,
    _onError: (err: Error) => void,
  ): () => void {
    this.listeners.add(onData);
    onData(readPRs());
    return () => {
      this.listeners.delete(onData);
    };
  }

  async upsertMany(_uid: string, records: PersonalRecord[]): Promise<void> {
    if (records.length === 0) return;
    const current = readPRs();
    records.forEach((rec) => {
      current[rec.exerciseId] = rec;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    this.listeners.forEach((fn) => fn({ ...current }));
  }
}
