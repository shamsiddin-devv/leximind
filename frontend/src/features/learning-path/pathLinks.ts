import { routes } from '../../app/router';

const root = routes.learningPath;
const lab = root + '/word';

export const lessonStages = [
  { id: 'intro' },
  { id: 'vocabulary' },
  { id: 'grammar' },
  { id: 'word-analysis' },
  { id: 'practice' },
] as const;

export type LessonStage = (typeof lessonStages)[number]['id'];

export function readLessonStage(value: string | null, fallback: LessonStage = 'intro'): LessonStage {
  return lessonStages.find((stage) => stage.id === value)?.id ?? fallback;
}
export const pathLinks = {
  root, lab, lessons: root + '/lessons',
  lesson: (id: string, stage: LessonStage = 'intro') => root + '/lesson/' + id + (stage === 'intro' ? '' : '?step=' + stage),
  word: (id: string, lessonId?: string, stage: LessonStage = 'intro') => {
    const params = lessonId ? '?' + new URLSearchParams({ lesson: lessonId, step: stage }) : '';
    return lab + '/' + id + params;
  },
};
