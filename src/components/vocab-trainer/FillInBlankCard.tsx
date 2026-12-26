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

/** Question text and the answer input. The number pill and Mark unsure sit in ExamQuestionPanel. */
const FillInBlankCard: React.FC<FillInBlankCardProps> = ({
  question,
  selectedAnswer,
  onAnswerSelect,
  handleKeyDown,
}) => {
  const t = useTranslations('trainer.fillIn');
  const answer = selectedAnswer || '';

  const questionContent = useMemo(
    () => parseContentWithQuotedHighlight(question.content),
    [question.content],
  );

  return (
    <div className="space-y-6 sm:space-y-8">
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
