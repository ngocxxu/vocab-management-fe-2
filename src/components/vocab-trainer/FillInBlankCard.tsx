'use client';

import type { FillInBlankCardProps } from '@/types/vocab-trainer';
import { useTranslations } from 'next-intl';
import React, { useMemo } from 'react';
import { Input } from '@/components/ui/input';

function parseContentWithQuotedHighlight(content: string): React.ReactNode {
  const parts = content.split('"');
  if (parts.length === 1) {
    return content;
  }
  return parts.map((segment, i) => {
    if (i % 2 === 1) {
      return (
        <span key={i} className="text-primary">
          &quot;
          {segment}
          &quot;
        </span>
      );
    }
    return segment;
  });
}

/**
 * The server sets each question's direction in `type`: textSource asks for the translation of the source word,
 * textTarget asks for the source word. The Classic setting picks it (MIXED picks per question).
 */
const DIRECTION_LABEL_KEY: Record<string, 'sourceToTarget' | 'targetToSource'> = {
  textSource: 'sourceToTarget',
  textTarget: 'targetToSource',
};

/** Question text and the answer input. The number pill and Mark unsure sit in ExamQuestionPanel. */
const FillInBlankCard: React.FC<FillInBlankCardProps> = ({
  question,
  selectedAnswer,
  onAnswerSelect,
  handleKeyDown,
}) => {
  const t = useTranslations('trainer.fillIn');
  const tDirection = useTranslations('trainer.fsrs.direction');
  const answer = selectedAnswer || '';

  const questionContent = useMemo(
    () => parseContentWithQuotedHighlight(question.content),
    [question.content],
  );

  const directionKey = DIRECTION_LABEL_KEY[question.type];

  return (
    <div className="space-y-6 sm:space-y-8">
      {directionKey && (
        <div className="flex justify-center">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary">
            {tDirection(directionKey)}
          </span>
        </div>
      )}

      <h2 className="text-center text-xl leading-snug font-bold text-foreground sm:text-3xl lg:text-4xl">
        {questionContent}
      </h2>

      <div className="space-y-4">
        <label htmlFor="fill-in-blank-answer" className="block text-center text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {t('typeAnswer')}
        </label>
        <Input
          id="fill-in-blank-answer"
          type="text"
          value={answer}
          onChange={e => onAnswerSelect(e.target.value)}
          placeholder={t('placeholder')}
          className="h-14 rounded-2xl border-2 border-border bg-card px-5 text-center text-lg font-semibold text-foreground placeholder:font-normal placeholder:text-muted-foreground placeholder:italic focus-visible:border-primary focus-visible:ring-ring/30 sm:h-16 sm:text-xl"
          onKeyDown={handleKeyDown}
        />
      </div>
    </div>
  );
};

export default FillInBlankCard;
