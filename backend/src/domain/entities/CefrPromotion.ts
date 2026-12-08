import type { ChallengePayload, Question } from './Challenge';
import {
  cefrQuestionBank,
  type PromotionQuestionEntry,
  type PromotionTarget,
} from './CefrQuestionBank';
import { CEFR_LEVELS, type CefrLevel } from './Word';
import { ConflictError } from '../errors/ConflictError';

const sections = ['grammar', 'vocabulary', 'reading'] as const;
export type PromotionSection = (typeof sections)[number];
export const promotionMinutes = 45;
const questionsPerSection = 4;

export function createPromotion(
  from: CefrLevel,
  random: (max: number) => number,
) {
  const target = CEFR_LEVELS[CEFR_LEVELS.indexOf(from) + 1] as
    PromotionTarget | undefined;
  if (!target)
    throw new ConflictError('The highest study level is already reached.');

  function shuffle<T>(items: readonly T[]) {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = random(i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  const bank = cefrQuestionBank[target];
  const questions: Question[] = [];
  const answers: string[] = [];
  for (const section of sections) {
    const entries: PromotionQuestionEntry[] =
      section === 'reading'
        ? bank.reading.flatMap(({ passage, questions }) =>
            questions.map((entry) => ({ entry, passage })),
          )
        : bank[section].map((entry) => ({ entry, passage: undefined }));

    // Keep questions for a passage together without making their selection predictable.
    const selected = shuffle(entries).slice(0, questionsPerSection);
    for (const {
      entry: [prompt, answer, ...distractors],
      passage,
    } of section === 'reading'
      ? entries.filter((entry) => selected.includes(entry))
      : selected) {
      questions.push({
        prompt,
        options: distractors.length ? shuffle([answer, ...distractors]) : [],
        ...(distractors.length ? {} : { input: 'text' }),
        section,
        passage,
      });
      answers.push(answer);
    }
  }
  const payload: ChallengePayload = { questions, promotion: { from, target } };
  return { payload, answers };
}

export function scorePromotion(
  questions: readonly Question[],
  correct: readonly boolean[],
) {
  const results = sections.map((section) => {
    const matching = correct.filter(
      (_, index) => questions[index]?.section === section,
    );
    return {
      section,
      correctCount: matching.filter(Boolean).length,
      total: matching.length,
    };
  });
  return {
    passed:
      correct.filter(Boolean).length >= 10 &&
      results.every(
        ({ total, correctCount }) =>
          total === questionsPerSection && correctCount >= 3,
      ),
    sections: results,
  };
}
