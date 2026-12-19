import { useMemo } from 'react';
import { TrackerPage } from '@/pages/tracker';
import { createAppContainer } from './di/container';

export function App() {
  const container = useMemo(() => createAppContainer(), []);

  return (
    <TrackerPage
      isCloudMode={container.isCloudMode}
      authRepo={container.authRepo}
      workoutRepos={{
        profileRepo: container.profileRepo,
        sessionRepo: container.sessionRepo,
        prRepo: container.prRepo,
        customExerciseRepo: container.customExerciseRepo,
        finishWorkoutUseCase: container.finishWorkoutUseCase,
      }}
    />
  );
}
