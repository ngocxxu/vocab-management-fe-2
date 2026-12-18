import { Card, CardContent } from '@/components/ui/card';
import { buildHeroCtaContent } from '../utils/heroCtaContent';
import { Danger } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';

type THeroCTAProps = {
  criticalCount: number;
  warningCount: number;
  lastPracticeAt: string | null;
};

export function HeroCTA({ criticalCount, warningCount, lastPracticeAt }: THeroCTAProps) {
  const t = useTranslations('dashboard.hero');
  const content = buildHeroCtaContent({ criticalCount, warningCount, lastPracticeAt });
  const iconBgClass = content.priority === 'critical'
    ? 'bg-destructive/15'
    : content.priority === 'warning'
      ? 'bg-warning/15'
      : 'bg-success/15';

  const iconFgClass = content.priority === 'critical'
    ? 'text-destructive'
    : content.priority === 'warning'
      ? 'text-warning'
      : 'text-success';

  return (
    <Card
      className={[
        'flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card py-0 shadow-sm max-md:rounded-xl max-md:bg-none',
        'bg-[linear-gradient(to_right,color-mix(in_oklch,var(--border)_30%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--border)_30%,transparent)_1px,transparent_1px)]',
        'bg-[size:28px_28px]',
      ].join(' ')}
    >
      <CardContent className="flex flex-1 flex-col p-6 max-md:p-4">
        <div className="flex items-start justify-between gap-4 max-md:items-center max-md:gap-2">
          <div className={`rounded-2xl p-3 max-md:flex max-md:size-8 max-md:items-center max-md:justify-center max-md:rounded-lg max-md:p-0 ${iconBgClass}`}>
            <Danger aria-hidden="true" size={22} weight="BoldDuotone" className={`${iconFgClass} max-md:size-[18px]`} />
          </div>
          <span
            className={[
              'rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide max-md:px-2.5 max-md:py-0.5 max-md:text-[11px] max-md:font-bold',
              content.badge.className,
            ].join(' ')}
          >
            {t(content.badge.labelKey)}
          </span>
        </div>

        <h2 className="mt-5 text-2xl leading-tight font-extrabold text-pretty text-foreground max-md:mt-2.5 max-md:text-[20px] max-md:font-bold sm:text-3xl">
          {t.rich(content.title.messageKey, {
            count: content.title.count ?? 0,
            hl: chunks => <span className="text-destructive">{chunks}</span>,
          })}
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-muted-foreground max-md:mt-2.5 max-md:text-[13px]">
          {content.body.kind === 'noSessions'
            ? t('noSessions')
            : t.rich('daysSince', {
                days: content.body.days,
                strong: chunks => <strong className="font-semibold text-foreground">{chunks}</strong>,
              })}
        </p>
      </CardContent>
    </Card>
  );
}
