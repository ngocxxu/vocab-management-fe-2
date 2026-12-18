import type { TMasterySummary } from '@/types/statistics';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/libs/utils';
import { formatCount } from '../types';
import { ClockCircle, MedalRibbon } from '@solar-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';

type TFsrsSummaryCardProps = {
  summary: Pick<TMasterySummary, 'fsrsDueToday' | 'fsrsMastered'>;
  /** Layout only (the parent sets the row width). */
  className?: string;
};

/** Spaced repetition has its own numbers: they never mix into the mastery score above. */
export function FsrsSummaryCard({ summary, className }: TFsrsSummaryCardProps) {
  const t = useTranslations('dashboard.fsrs');
  const locale = useLocale();
  const { fsrsDueToday, fsrsMastered } = summary;

  // Someone who never used spaced repetition sees nothing here, so the dashboard stays as it was.
  if (!(fsrsDueToday > 0) && !(fsrsMastered > 0)) {
    return null;
  }

  return (
    <Card className={cn('overflow-hidden rounded-2xl border border-primary/15 bg-primary/5 shadow-sm max-md:rounded-xl max-md:py-0', className)}>
      <CardContent className="flex flex-col gap-4 px-6 py-4 max-md:flex-row max-md:items-center max-md:justify-between max-md:gap-3 max-md:px-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-md:min-w-0 max-md:flex-1">
          <p className="text-base font-semibold text-muted-foreground max-md:text-[15px] max-md:font-bold max-md:text-foreground sm:text-xl">{t('title')}</p>
          <div className="mt-2 flex flex-wrap gap-x-8 gap-y-2 max-md:mt-1 max-md:gap-x-3 max-md:gap-y-0 max-md:text-[13px]">
            <p className="flex items-center gap-2 max-md:gap-1">
              <ClockCircle size={24} weight="BoldDuotone" className="text-primary max-md:size-4" />
              <span className="text-3xl font-bold text-foreground max-md:text-[13px]">{formatCount(fsrsDueToday, locale)}</span>
              <span className="text-muted-foreground">{t('dueToday')}</span>
            </p>
            <p className="flex items-center gap-2 max-md:gap-1">
              <MedalRibbon size={24} weight="BoldDuotone" className="text-success max-md:size-4" />
              <span className="text-3xl font-bold text-foreground max-md:text-[13px]">{formatCount(fsrsMastered, locale)}</span>
              <span className="text-muted-foreground">{t('mastered')}</span>
            </p>
          </div>
        </div>
        <Button asChild className="max-md:h-8 max-md:shrink-0 max-md:rounded-full max-md:px-4 max-md:text-[12px] max-md:font-semibold">
          <Link href="/vocab-trainer">{fsrsDueToday > 0 ? t('reviewNow') : t('openTrainers')}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
