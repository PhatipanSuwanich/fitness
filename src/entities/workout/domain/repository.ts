import type { WorkoutProfile, WorkoutSession } from './types';

export interface WorkoutSessionQueryOptions {
  startTimestamp?: number;
  endTimestamp?: number;
}

export interface WorkoutProfileRepository {
  subscribe(
    uid: string,
    onData: (profile: WorkoutProfile | null) => void,
    onError: (err: Error) => void,
  ): () => void;
  save(uid: string, profile: WorkoutProfile): Promise<void>;
}

export interface WorkoutSessionRepository {
  subscribe(
    uid: string,
    onData: (sessions: WorkoutSession[]) => void,
    onError: (err: Error) => void,
    options?: WorkoutSessionQueryOptions,
  ): () => void;
  add(uid: string, session: Omit<WorkoutSession, 'docId'>): Promise<string>;
  setWithId(
    uid: string,
    sessionId: string,
    session: Omit<WorkoutSession, 'docId'>,
  ): Promise<void>;
  delete(uid: string, sessionId: string): Promise<void>;
}
