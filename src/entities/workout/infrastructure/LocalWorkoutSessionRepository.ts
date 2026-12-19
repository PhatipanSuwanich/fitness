import type { WorkoutSessionRepository } from '../domain/repository';
import type { WorkoutSession } from '../domain/types';

const STORAGE_KEY = 'ppl_workout_sessions_v1';

function readSessions(): WorkoutSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as WorkoutSession[];
    return Array.isArray(parsed)
      ? parsed.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
      : [];
  } catch {
    return [];
  }
}

export class LocalWorkoutSessionRepository implements WorkoutSessionRepository {
  private listeners = new Set<(sessions: WorkoutSession[]) => void>();

  private emit(): void {
    const data = readSessions();
    this.listeners.forEach((fn) => fn(data));
  }

  subscribe(
    _uid: string,
    onData: (sessions: WorkoutSession[]) => void,
    _onError: (err: Error) => void,
  ): () => void {
    this.listeners.add(onData);
    onData(readSessions());
    return () => {
      this.listeners.delete(onData);
    };
  }

  async add(_uid: string, session: Omit<WorkoutSession, 'docId'>): Promise<string> {
    const id = `local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const next = [{ docId: id, ...session }, ...readSessions()];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    this.emit();
    return id;
  }

  async setWithId(
    _uid: string,
    sessionId: string,
    session: Omit<WorkoutSession, 'docId'>,
  ): Promise<void> {
    const filtered = readSessions().filter((s) => s.docId !== sessionId);
    const next = [{ docId: sessionId, ...session }, ...filtered].sort(
      (a, b) => (b.timestamp || 0) - (a.timestamp || 0),
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    this.emit();
  }

  async delete(_uid: string, sessionId: string): Promise<void> {
    const next = readSessions().filter((s) => s.docId !== sessionId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    this.emit();
  }
}
