import { describe, expect, it } from '@jest/globals';
import { createPromotion } from './CefrPromotion';
import { Challenge } from './Challenge';
import { CEFR_LEVELS, type CefrLevel } from './Word';

function round(from: CefrLevel = 'A1') {
  const content = createPromotion(from, (upper) => upper - 1);
  return new Challenge({
    id: 'challenge',
    userId: 'learner',
    kind: 'assessment',
    ...content,
    expiresAt: new Date(120_000),
    completedAt: null,
    result: null,
  });
}

describe('CEFR promotions', () => {
  it.each(CEFR_LEVELS.slice(0, -1))(
    'assesses %s only for its next level',
    (from) => {
      const test = round(from);
      const next = CEFR_LEVELS[CEFR_LEVELS.indexOf(from) + 1];
      expect(test.data.payload.promotion).toEqual({ from, target: next });
      expect(test.data.payload.questions).toHaveLength(12);
      expect(
        test.data.payload.questions?.some(({ input }) => input === 'text'),
      ).toBe(true);
      expect(
        test.data.payload.questions?.filter(({ passage }) => passage),
      ).toHaveLength(4);
      expect(test.submit(test.data.answers, new Date(0))).toMatchObject({
        resultingLevel: next,
        promotion: { passed: true },
      });
    },
  );

  it.each([
    [0, 1],
    [0, 4, 8],
  ])('keeps the current level when the score is insufficient', (...misses) => {
    const test = round();
    const answers = test.data.answers.map((answer, index) =>
      misses.includes(index) ? '' : answer,
    );
    expect(test.submit(answers, new Date(0))).toMatchObject({
      resultingLevel: 'A1',
      promotion: { passed: false },
    });
  });

  it('passes with ten correct answers across all sections', () => {
    const test = round();
    const answers = test.data.answers.map((answer, index) =>
      index === 0 || index === 4 ? '' : answer,
    );
    expect(test.submit(answers, new Date(0))).toMatchObject({
      resultingLevel: 'A2',
      promotion: { passed: true },
    });
  });

  it('rejects expired rounds and a promotion beyond C2', () => {
    const test = round('C1');
    expect(() => test.submit(test.data.answers, new Date(120_001))).toThrow(
      'expired',
    );
    expect(() => round('C2')).toThrow('highest study level');
  });
});
