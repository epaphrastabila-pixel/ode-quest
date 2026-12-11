// Placeholder for a future AI tutor served from a backend. It is NOT active: the app sends no lesson data
// anywhere, and the Study helper in the lesson workspace uses only this course's own notes, hints and cards.
export const TUTOR_ENABLED = false;
export async function askTutor(/* { course, world, level, step, question } */) {
  throw new Error('The AI tutor is not available yet.');
}
