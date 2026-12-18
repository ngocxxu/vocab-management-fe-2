import type { TMasterySummary } from '@/types/statistics';
import { Card, CardContent } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';
import { getExamUrl } from '@/constants/vocab-trainer';
import { cn } from '@/libs/utils';
import { formatCount } from '../types';
import { Stopwatch } from '@solar-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';

type TClassicSummaryCardProps = {
  summary: Pick<TMasterySummary, 'classicDueCount' | 'classicDueTrainer'>;
  /** Layout only (the parent sets the row width). */
  className?: string;
};

/** Classic exams with an open reminder. One due trainer opens its exam; more than one opens the trainer list. */
export function ClassicSummaryCard({ summary, className }: TClassicSummaryCardProps) {
  const t = useTranslations('dashboard.classic');
  const locale = useLocale();
  // Older backends do not send these fields: a missing count reads as 0, a missing trainer as null.
  const count = summary.classicDueCount ?? 0;
  const trainer = summary.classicDueTrainer ?? null;

  // Nothing is due, so the dashboard stays as it was. Only a whole number counts: NaN and fractions read as none.
  if (!Number.isInteger(count) || count < 1) {
    return null;
  }

  const examHref = count === 1 && trainer ? getExamUrl(trainer.trainerId, trainer.questionType) : null;

  return (
    <Card className={cn('overflow-hidden rounded-2xl border border-primary/15 bg-primary/5 shadow-sm max-md:rounded-xl max-md:py-0', className)}>
      <CardContent className="flex flex-col gap-4 px-6 py-4 max-md:flex-row max-md:items-center max-md:justify-between max-md:gap-3 max-md:px-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-md:min-w-0 max-md:flex-1">
          <p className="text-base font-semibold text-muted-foreground max-md:text-[15px] max-md:font-bold max-md:text-foreground sm:text-xl">{t('title')}</p>
          <p className="mt-2 flex items-center gap-2 text-muted-foreground max-md:mt-1 max-md:gap-1 max-md:text-[13px]">
            <Stopwatch size={24} weight="BoldDuotone" className="text-primary max-md:size-4" aria-hidden="true" />
            {t.rich('dueCount', {
              count: formatCount(count, locale),
              hl: chunks => <span className="text-3xl font-bold text-foreground max-md:text-[13px]">{chunks}</span>,
            })}
          </p>
        </div>
        <Button asChild className="max-md:h-8 max-md:shrink-0 max-md:rounded-full max-md:px-4 max-md:text-[12px] max-md:font-semibold">
          {examHref
            ? <Link href={examHref}>{t('startExam')}</Link>
            : <Link href="/vocab-trainer">{t('openTrainers')}</Link>}
        </Button>
      </CardContent>
    </Card>
  );
}
