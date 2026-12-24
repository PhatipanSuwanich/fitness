import type {
  WorkoutSessionQueryOptions,
  WorkoutSessionRepository,
} from '../domain/repository';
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

function filterByOptions(
  sessions: WorkoutSession[],
  options?: WorkoutSessionQueryOptions,
): WorkoutSession[] {
  if (!options) return sessions;
  return sessions.filter((s) => {
    const ts = s.timestamp || 0;
    if (options.startTimestamp !== undefined && ts < options.startTimestamp) return false;
    if (options.endTimestamp !== undefined && ts >= options.endTimestamp) return false;
    return true;
  });
}

interface SessionSubscriber {
  onData: (sessions: WorkoutSession[]) => void;
  options?: WorkoutSessionQueryOptions;
}

export class LocalWorkoutSessionRepository implements WorkoutSessionRepository {
  private listeners = new Set<SessionSubscriber>();

  private emit(): void {
    const data = readSessions();
    this.listeners.forEach((sub) => sub.onData(filterByOptions(data, sub.options)));
  }

  subscribe(
    _uid: string,
    onData: (sessions: WorkoutSession[]) => void,
    _onError: (err: Error) => void,
    options?: WorkoutSessionQueryOptions,
  ): () => void {
    const sub: SessionSubscriber = { onData, options };
    this.listeners.add(sub);
    onData(filterByOptions(readSessions(), options));
    return () => {
      this.listeners.delete(sub);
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
