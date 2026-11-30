import { BadRequestError } from '../../../domain/errors/BadRequestError';
import type {
  ILearningPathRepository,
  StudyVocabularyFilters,
} from '../../../domain/repositories/ILearningPathRepository';

export class LearningPath {
  constructor(private readonly repository: ILearningPathRepository) {}
  progress(userId: string) {
    return this.repository.getProgress(userId);
  }
  complete(userId: string, lessonIds: readonly string[], attemptId?: string) {
    if (attemptId && lessonIds.length !== 1)
      throw new BadRequestError('An attempt must identify exactly one lesson.');
    return this.repository.completeLessons(userId, lessonIds, attemptId);
  }
  vocabulary(userId: string, filters: StudyVocabularyFilters) {
    return this.repository.listVocabulary(userId, filters);
  }
  word(userId: string, wordId: string) {
    return this.repository.getVocabularyWord(userId, wordId);
  }
}
