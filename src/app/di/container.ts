import {
  FirestoreCustomExerciseRepository,
  LocalCustomExerciseRepository,
  type CustomExerciseRepository,
} from '@/entities/exercise';
import {
  FirestorePersonalRecordRepository,
  LocalPersonalRecordRepository,
  type PersonalRecordRepository,
} from '@/entities/personal-record';
import {
  FirestoreWorkoutProfileRepository,
  FirestoreWorkoutSessionRepository,
  LocalWorkoutProfileRepository,
  LocalWorkoutSessionRepository,
  type WorkoutProfileRepository,
  type WorkoutSessionRepository,
} from '@/entities/workout';
import {
  FirebaseAuthRepository,
  LocalAuthRepository,
  type AuthRepository,
} from '@/features/auth-sync';
import { FinishWorkoutUseCase } from '@/features/workout-logging';
import { getFirebaseClients } from '@/shared';

export interface AppContainer {
  isCloudMode: boolean;
  authRepo: AuthRepository;
  profileRepo: WorkoutProfileRepository;
  sessionRepo: WorkoutSessionRepository;
  prRepo: PersonalRecordRepository;
  customExerciseRepo: CustomExerciseRepository;
  finishWorkoutUseCase: FinishWorkoutUseCase;
}

export function createAppContainer(): AppContainer {
  const clients = getFirebaseClients();

  if (clients) {
    const profileRepo = new FirestoreWorkoutProfileRepository(clients.db);
    const sessionRepo = new FirestoreWorkoutSessionRepository(clients.db);
    const prRepo = new FirestorePersonalRecordRepository(clients.db);
    const customExerciseRepo = new FirestoreCustomExerciseRepository(clients.db);

    return {
      isCloudMode: true,
      authRepo: new FirebaseAuthRepository(clients.auth),
      profileRepo,
      sessionRepo,
      prRepo,
      customExerciseRepo,
      finishWorkoutUseCase: new FinishWorkoutUseCase(profileRepo, sessionRepo, prRepo),
    };
  }

  const profileRepo = new LocalWorkoutProfileRepository();
  const sessionRepo = new LocalWorkoutSessionRepository();
  const prRepo = new LocalPersonalRecordRepository();
  const customExerciseRepo = new LocalCustomExerciseRepository();

  return {
    isCloudMode: false,
    authRepo: new LocalAuthRepository(),
    profileRepo,
    sessionRepo,
    prRepo,
    customExerciseRepo,
    finishWorkoutUseCase: new FinishWorkoutUseCase(profileRepo, sessionRepo, prRepo),
  };
}
