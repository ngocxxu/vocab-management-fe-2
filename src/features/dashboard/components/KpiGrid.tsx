import { Card, CardContent } from '@/components/ui/card';
import { formatCount } from '../types';
import { getMasteryTextClass } from '../utils/masteryThresholds';
import type { TMasterySummary } from '@/types/statistics';
import {
  Book,
  CheckCircle,
  DangerTriangle,
  Star,
} from '@solar-icons/react/ssr';
import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';

type TKpiGridProps = {
  summary: TMasterySummary;
};

type TMetricCardProps = {
  title: string;
  value: ReactNode;
  icon: ReactNode;
  cardClassName: string;
  iconBgClass: string;
  valueClassName?: string;
  trend: TMetricTrend | null;
};

type TMetricTrend = { text: string; className: string };

function formatTrend(value: number | null, suffix = '', inverse = false): TMetricTrend | null {
  if (value === null) {
    return null;
  }

  if (value === 0) {
    return { text: '', className: 'text-muted-foreground' };
  }

  const isPositive = value > 0;
  const isImprovement = inverse ? !isPositive : isPositive;

  return {
    text: `${isPositive ? '↑ +' : '↓ '}${value}${suffix}`,
    className: isImprovement ? 'text-success' : 'text-destructive',
  };
}

function MetricCard({ title, value, icon, cardClassName, iconBgClass, valueClassName, trend }: TMetricCardProps) {
  return (
    <Card className={`h-full overflow-hidden rounded-2xl border shadow-sm max-md:rounded-xl max-md:border-border max-md:bg-card max-md:py-0 ${cardClassName}`}>
      <CardContent className="flex items-center gap-5 px-6 py-2 max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:items-center max-md:gap-x-2 max-md:px-4 max-md:py-4">
        <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl max-md:col-start-2 max-md:row-start-1 max-md:h-8 max-md:w-8 max-md:rounded-lg [&>svg]:max-md:size-[18px] ${iconBgClass}`}>
          {icon}
        </div>
        <div className="min-w-0 max-md:contents">
          <p className="text-base font-semibold text-muted-foreground max-md:col-start-1 max-md:row-start-1 max-md:self-center max-md:text-[12px] sm:text-xl">
            {title}
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 max-md:col-start-1 max-md:row-start-2 max-md:mt-2">
            <div className={`text-3xl font-bold tracking-tight max-md:text-[26px] max-md:leading-none sm:text-4xl ${valueClassName ?? 'text-foreground'}`}>
              {value}
            </div>
            {trend && <span className={`text-base font-semibold max-md:text-[11px] sm:text-lg ${trend.className}`}>{trend.text}</span>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function KpiGrid({ summary }: TKpiGridProps) {
  const t = useTranslations('dashboard.kpi');
  const locale = useLocale();
  const totalAnswers = summary.totalCorrect + summary.totalIncorrect;
  const accuracyPct = totalAnswers > 0 ? Math.round((summary.totalCorrect / totalAnswers) * 100) : 0;
  const needReview = summary.criticalCount + summary.warningCount;

  const masteryValueClass = getMasteryTextClass(summary.averageMastery);
  const needReviewClass = needReview > 0 ? 'text-warning' : 'text-success';
  const accuracyClass = getMasteryTextClass((accuracyPct / 100) * 10);

  return (
    <div className="grid grid-cols-2 gap-6 max-md:gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        title={t('totalWords')}
        value={formatCount(summary.totalVocabs, locale)}
        icon={<Book size={32} weight="BoldDuotone" className="text-primary" />}
        cardClassName="border-primary/15 bg-primary/5"
        iconBgClass="bg-primary/15"
        trend={formatTrend(summary.trends.totalVocabsPercentDelta, '%')}
      />
      <MetricCard
        title={t('avgMastery')}
        value={(
          <span className="inline-flex items-baseline gap-0.5">
            <span>{summary.averageMastery.toFixed(1)}</span>
            <span className="text-base font-normal text-muted-foreground max-md:text-[12px] max-md:font-semibold min-[1600px]:text-xl">/10</span>
          </span>
        )}
        valueClassName={masteryValueClass}
        icon={<Star size={32} weight="BoldDuotone" className="text-warning" />}
        cardClassName="border-warning/30 bg-warning/5"
        iconBgClass="bg-warning/20"
        trend={formatTrend(summary.trends.averageMasteryDelta)}
      />
      <MetricCard
        title={t('accuracy')}
        value={`${accuracyPct}%`}
        valueClassName={accuracyClass}
        icon={<CheckCircle size={32} weight="BoldDuotone" className="text-success" />}
        cardClassName="border-success/30 bg-success/5"
        iconBgClass="bg-success/15"
        trend={formatTrend(summary.trends.accuracyPercentDelta, '%')}
      />
      <MetricCard
        title={t('needReview')}
        value={formatCount(needReview, locale)}
        valueClassName={needReviewClass}
        icon={<DangerTriangle size={32} weight="BoldDuotone" className="text-destructive" />}
        cardClassName="border-destructive/20 bg-destructive/5"
        iconBgClass="bg-destructive/15"
        trend={formatTrend(summary.trends.needReviewDelta, '', true)}
      />
    </div>
  );
}
