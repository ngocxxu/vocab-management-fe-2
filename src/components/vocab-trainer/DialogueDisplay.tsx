'use client';

import type { DialogueDisplayProps, TDialogueMark } from '@/types/vocab-trainer';
import React, { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/libs/utils';

type TLineSegment = { start: number; text: string; isHint: boolean };

const NO_MARKS: TDialogueMark[] = [];

/** Splits one line into plain and hinted parts. Bad or overlapping marks are skipped, so a wrong mark never hides text. */
const splitLine = (text: string, marks: TDialogueMark[]): TLineSegment[] => {
  const valid = marks
    .filter(mark => mark.start >= 0 && mark.end <= text.length && mark.start < mark.end)
    .sort((a, b) => a.start - b.start);

  const segments: TLineSegment[] = [];
  let cursor = 0;
  for (const mark of valid) {
    if (mark.start < cursor) {
      continue;
    }
    if (mark.start > cursor) {
      segments.push({ start: cursor, text: text.slice(cursor, mark.start), isHint: false });
    }
    segments.push({ start: mark.start, text: text.slice(mark.start, mark.end), isHint: true });
    cursor = mark.end;
  }
  if (cursor < text.length) {
    segments.push({ start: cursor, text: text.slice(cursor), isHint: false });
  }
  return segments;
};

/** The dialogue script: one card per line, with optional hint underlines on the target phrases. */
const DialogueDisplay: React.FC<DialogueDisplayProps> = ({ dialogue, marks = NO_MARKS, hintsOn = false, answerLanguageName }) => {
  const t = useTranslations('trainer.audioExam');
  const tDialogue = useTranslations('trainer.dialogue');

  const marksByTurn = useMemo(() => {
    const map = new Map<number, TDialogueMark[]>();
    for (const mark of marks) {
      map.set(mark.turnIndex, [...(map.get(mark.turnIndex) ?? []), mark]);
    }
    return map;
  }, [marks]);

  if (!dialogue || dialogue.length === 0) {
    return (
      <Card className="border border-border bg-card">
        <CardContent className="p-8 text-center text-muted-foreground">
          {tDialogue('empty')}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 bg-transparent shadow-none sm:border sm:border-border sm:bg-card">
      <CardContent className="space-y-3 p-0 sm:space-y-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground sm:text-xl">{t('scriptTitle')}</h2>
            <p className="hidden text-sm text-muted-foreground sm:block">
              {t.rich('scriptDescription', {
                count: dialogue.length,
                language: answerLanguageName,
                em: chunks => <span className="font-semibold text-primary">{chunks}</span>,
              })}
            </p>
          </div>
          <span className="text-sm text-muted-foreground">
            {t('linesCount', { count: dialogue.length })}
            <span className="sm:hidden">{` · ${t('speakIn', { language: answerLanguageName })}`}</span>
          </span>
        </div>

        <ol className="space-y-2.5 sm:space-y-3">
          {dialogue.map((item, index) => {
            const segments = splitLine(item.text, marksByTurn.get(index) ?? []);
            // The first speaker gets the primary colour, the other speaker a neutral one, so the two are easy to tell apart.
            const isFirstSpeaker = item.speaker === dialogue[0]?.speaker;
            return (
              <li
                key={`${item.speaker}-${item.text}`}
                className="flex items-start gap-3 rounded-2xl border border-border bg-background p-3 sm:gap-4 sm:p-4"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold sm:size-10 sm:text-sm',
                    isFirstSpeaker ? 'bg-primary/10 text-primary' : 'bg-muted-foreground/15 text-foreground',
                  )}
                >
                  {item.speaker}
                </span>
                <div className="min-w-0 space-y-1">
                  <p className="text-xs text-muted-foreground sm:text-sm">{t('lineLabel', { number: index + 1 })}</p>
                  <p className="text-[15px] leading-normal text-foreground sm:text-base sm:leading-relaxed">
                    {segments.map(segment => (
                      <span
                        key={`${segment.start}-${segment.isHint ? 'hint' : 'text'}`}
                        className={cn(
                          segment.isHint && hintsOn && 'rounded bg-primary/10 px-0.5 font-medium text-foreground underline decoration-primary underline-offset-4',
                        )}
                      >
                        {segment.text}
                      </span>
                    ))}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
};

export default DialogueDisplay;
