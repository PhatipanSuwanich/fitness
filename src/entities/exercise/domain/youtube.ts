import type { Exercise } from './types';

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Returns a safe YouTube link for viewing a short form-tutorial video.
 * - Uses exercise.youtubeUrl directly if it is a valid http(s) URL.
 * - Otherwise builds a YouTube search URL filtered to short clips (< 4 min, sp=EgIYAQ%3D%3D) + #shorts.
 */
export function getExerciseYoutubeUrl(
  exercise: Pick<Exercise, 'name' | 'youtubeUrl' | 'youtubeQuery'>,
): string {
  const direct = exercise.youtubeUrl?.trim();
  if (direct && isSafeHttpUrl(direct)) {
    return direct;
  }

  const baseQuery =
    exercise.youtubeQuery?.trim() || `${exercise.name} proper form tutorial`;
  const searchQuery = `${baseQuery} #shorts`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}&sp=EgIYAQ%3D%3D`;
}
