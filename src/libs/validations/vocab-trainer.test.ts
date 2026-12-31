import { describe, expect, it } from 'vitest';
import { EFillInBlankDirection } from '@/enum/classic-settings';
import { EFsrsDirection, EQuestionType, ETrainerMode } from '@/enum/vocab-trainer';
import {
  countCards,
  createCloneFormSchema,
  createTrainerFormSchema,
  dateInputToEndsAt,
  endsAtToDateInput,
  suggestNewPerDay,
} from './vocab-trainer';

const NOW = new Date(2026, 9, 4, 10, 0, 0);

const fsrsForm = {
  name: 'Exam words',
  mode: ETrainerMode.FSRS,
  questionType: EQuestionType.FLIP_CARD,
  setCountTime: 900,
  reminderDisabled: false,
  vocabAssignmentIds: ['v1'],
  reminderSpacingDays: 2,
  reminderMaxRepeat: 6,
  classicDirection: EFillInBlankDirection.SOURCE_TO_TARGET,
  fsrsDirections: [EFsrsDirection.SOURCE_TO_TARGET, EFsrsDirection.TARGET_TO_SOURCE],
  fsrsDesiredRetention: 0.9,
  fsrsMaximumInterval: 36500,
  fsrsNewPerDay: null,
  fsrsEndsAt: '',
};

const classicForm = {
  ...fsrsForm,
  mode: ETrainerMode.CLASSIC,
  questionType: EQuestionType.MULTIPLE_CHOICE,
  fsrsDirections: [],
};

function messages(form: object, options = {}) {
  const result = createTrainerFormSchema({ now: NOW, ...options }).safeParse(form);

  return result.success ? [] : result.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`);
}

describe('createTrainerFormSchema', () => {
  it('accepts a valid FSRS trainer', () => {
    expect(messages(fsrsForm)).toEqual([]);
  });

  it('ignores the FSRS fields of a Classic trainer', () => {
    const classic = { ...fsrsForm, mode: ETrainerMode.CLASSIC, questionType: EQuestionType.MULTIPLE_CHOICE, fsrsDirections: [], fsrsDesiredRetention: 5 };

    expect(messages(classic)).toEqual([]);
  });

  it('rejects out-of-range values with a message per field', () => {
    const form = { ...fsrsForm, fsrsDesiredRetention: 0.99, fsrsMaximumInterval: 0, fsrsNewPerDay: 0, fsrsDirections: [] };

    expect(messages(form).map(m => m.split(':')[0]).sort()).toEqual(['fsrsDesiredRetention', 'fsrsDirections', 'fsrsMaximumInterval', 'fsrsNewPerDay']);
  });

  it('accepts Random on its own', () => {
    expect(messages({ ...fsrsForm, fsrsDirections: [EFsrsDirection.RANDOM] })).toEqual([]);
  });

  it('rejects Random together with Recognise or Recall', () => {
    expect(messages({ ...fsrsForm, fsrsDirections: [EFsrsDirection.RANDOM, EFsrsDirection.SOURCE_TO_TARGET] })).toEqual([
      'fsrsDirections: validation.directionRandomExclusive',
    ]);
  });

  it('rejects a Classic-only question type for FSRS', () => {
    expect(messages({ ...fsrsForm, questionType: EQuestionType.MULTIPLE_CHOICE })).toEqual(['questionType: validation.questionTypeNotFsrs']);
  });

  it('rejects a deadline in the past but allows today', () => {
    expect(messages({ ...fsrsForm, fsrsEndsAt: '2026-10-03' })).toEqual(['fsrsEndsAt: validation.deadlinePast']);
    expect(messages({ ...fsrsForm, fsrsEndsAt: '2026-10-04' })).toEqual([]);
  });

  it('keeps an unchanged deadline valid after it has passed, so the rest of an ended trainer can still be edited', () => {
    expect(messages({ ...fsrsForm, fsrsEndsAt: '2026-09-01' }, { originalEndsAt: '2026-09-01' })).toEqual([]);
  });

  it('rejects a date that does not exist', () => {
    expect(messages({ ...fsrsForm, fsrsEndsAt: '2026-02-31' })).toEqual(['fsrsEndsAt: validation.dateInvalid']);
  });
});

describe('createTrainerFormSchema, classic reminder settings', () => {
  it('accepts spacing and max passes at both ends of their ranges', () => {
    expect(messages({ ...classicForm, reminderSpacingDays: 2, reminderMaxRepeat: 3 })).toEqual([]);
    expect(messages({ ...classicForm, reminderSpacingDays: 30, reminderMaxRepeat: 20 })).toEqual([]);
  });

  it('rejects spacing outside 2 to 30 whole days', () => {
    expect(messages({ ...classicForm, reminderSpacingDays: 1 })).toEqual(['reminderSpacingDays: validation.spacingOutOfRange']);
    expect(messages({ ...classicForm, reminderSpacingDays: 31 })).toEqual(['reminderSpacingDays: validation.spacingOutOfRange']);
    expect(messages({ ...classicForm, reminderSpacingDays: 2.5 })).toEqual(['reminderSpacingDays: validation.spacingOutOfRange']);
  });

  it('rejects max passes outside 3 to 20', () => {
    expect(messages({ ...classicForm, reminderMaxRepeat: 2 })).toEqual(['reminderMaxRepeat: validation.maxRepeatOutOfRange']);
    expect(messages({ ...classicForm, reminderMaxRepeat: 21 })).toEqual(['reminderMaxRepeat: validation.maxRepeatOutOfRange']);
  });

  it('rejects max passes below the passes already earned, and allows them equal', () => {
    expect(messages({ ...classicForm, reminderMaxRepeat: 3 }, { earnedPasses: 4 })).toEqual(['reminderMaxRepeat: validation.maxRepeatBelowEarned']);
    expect(messages({ ...classicForm, reminderMaxRepeat: 4 }, { earnedPasses: 4 })).toEqual([]);
  });

  it('does not check the classic reminder fields of an FSRS trainer', () => {
    expect(messages({ ...fsrsForm, reminderSpacingDays: 99, reminderMaxRepeat: 1 })).toEqual([]);
  });
});

describe('suggestNewPerDay', () => {
  it('spreads the cards over the days left', () => {
    expect(suggestNewPerDay(24, '2026-10-10', NOW)).toBe(4);
    expect(suggestNewPerDay(25, '2026-10-10', NOW)).toBe(5);
  });

  it('puts everything on one day when the deadline is today', () => {
    expect(suggestNewPerDay(24, '2026-10-04', NOW)).toBe(24);
  });

  it('gives nothing without cards or a valid deadline', () => {
    expect(suggestNewPerDay(0, '2026-10-10', NOW)).toBeNull();
    expect(suggestNewPerDay(24, '', NOW)).toBeNull();
  });
});

describe('countCards', () => {
  it('is words times directions', () => {
    expect(countCards(12, 2)).toBe(24);
    expect(countCards(12, 0)).toBe(0);
  });
});

describe('deadline conversion', () => {
  it('round-trips a date through the end of that local day', () => {
    const endsAt = dateInputToEndsAt('2026-10-10');

    expect(endsAt).not.toBeNull();
    expect(endsAtToDateInput(endsAt)).toBe('2026-10-10');
    expect(new Date(endsAt!).getHours()).toBe(23);
  });

  it('maps no deadline both ways', () => {
    expect(dateInputToEndsAt('')).toBeNull();
    expect(endsAtToDateInput(null)).toBe('');
  });
});

describe('createCloneFormSchema', () => {
  const messagesOf = (form: object) => {
    const result = createCloneFormSchema({ now: NOW }).safeParse(form);

    return result.success ? [] : result.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`);
  };

  it('accepts a name with or without a deadline', () => {
    expect([messagesOf({ name: 'Round 2', endsAt: '' }), messagesOf({ name: 'Round 2', endsAt: '2026-12-01' })]).toEqual([[], []]);
  });

  it('needs a name and keeps it short', () => {
    expect(messagesOf({ name: '   ', endsAt: '' })).toEqual(['name: validation.nameRequired']);
    expect(messagesOf({ name: 'x'.repeat(201), endsAt: '' })).toEqual(['name: validation.trainerNameTooLong']);
  });

  it('refuses a deadline in the past but allows today', () => {
    expect(messagesOf({ name: 'Round 2', endsAt: '2026-10-03' })).toEqual(['endsAt: validation.deadlinePast']);
    expect(messagesOf({ name: 'Round 2', endsAt: '2026-10-04' })).toEqual([]);
  });

  it('refuses a date that does not exist', () => {
    expect(messagesOf({ name: 'Round 2', endsAt: '2026-02-31' })).toEqual(['endsAt: validation.dateInvalid']);
  });
});
