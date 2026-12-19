export { calculateEpley1RM, evaluateExercisePR, type EvaluatedPRResult } from './domain/epley';
export type { PersonalRecordRepository } from './domain/repository';
export type { NewPRSummary, PersonalRecord, PersonalRecordMap } from './domain/types';
export { FirestorePersonalRecordRepository } from './infrastructure/FirestorePersonalRecordRepository';
export { LocalPersonalRecordRepository } from './infrastructure/LocalPersonalRecordRepository';
