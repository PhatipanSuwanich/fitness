import { describe, expect, it } from 'vitest';
import { DEFAULT_PROGRAMS } from './defaultPrograms';
import { getExerciseYoutubeUrl } from './youtube';

describe('getExerciseYoutubeUrl', () => {
  it('generates short-video YouTube search URLs for all 22 default exercises', () => {
    const allExercises = [
      ...DEFAULT_PROGRAMS.push.exercises,
      ...DEFAULT_PROGRAMS.pull.exercises,
      ...DEFAULT_PROGRAMS.legs.exercises,
    ];
    expect(allExercises).toHaveLength(22);

    for (const ex of allExercises) {
      const url = getExerciseYoutubeUrl(ex);
      expect(url.startsWith('https://www.youtube.com/results?search_query=')).toBe(true);
      expect(url).toContain('%23shorts');
      expect(url).toContain('&sp=EgIYAQ%3D%3D');
    }
  });

  it('falls back to exercise name when youtubeQuery and youtubeUrl are absent', () => {
    const url = getExerciseYoutubeUrl({ name: 'Dumbbell Incline Fly' });
    expect(url).toContain('Dumbbell%20Incline%20Fly');
    expect(url).toContain('%23shorts');
    expect(url).toContain('&sp=EgIYAQ%3D%3D');
  });

  it('returns direct youtubeUrl when it uses https or http', () => {
    const direct = 'https://www.youtube.com/shorts/abc123XYZ';
    expect(getExerciseYoutubeUrl({ name: 'Custom Move', youtubeUrl: direct })).toBe(direct);
  });

  it('rejects unsafe javascript: URLs and falls back to safe YouTube search URL', () => {
    const url = getExerciseYoutubeUrl({
      name: 'Safe Move',
      youtubeUrl: 'javascript:alert(1)',
    });
    expect(url.startsWith('https://www.youtube.com/results?search_query=')).toBe(true);
    expect(url).not.toContain('javascript:');
  });

  it('generates short-video YouTube search URLs for all warmup and cooldown steps', () => {
    for (const day of ['push', 'pull', 'legs'] as const) {
      const program = DEFAULT_PROGRAMS[day];
      expect(program.warmup.length).toBeGreaterThan(0);
      expect(program.cooldown.length).toBeGreaterThan(0);

      for (const step of [...program.warmup, ...program.cooldown]) {
        const url = getExerciseYoutubeUrl({ name: step.name, youtubeQuery: step.youtubeQuery });
        expect(url.startsWith('https://www.youtube.com/results?search_query=')).toBe(true);
        expect(url).toContain('%23shorts');
        expect(url).toContain('&sp=EgIYAQ%3D%3D');
      }
    }
  });
});
