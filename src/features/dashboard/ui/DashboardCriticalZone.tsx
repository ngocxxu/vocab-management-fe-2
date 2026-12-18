import { ClassicSummaryCard } from '../components/ClassicSummaryCard';
import { FsrsSummaryCard } from '../components/FsrsSummaryCard';
import { KpiGrid } from '../components/KpiGrid';
import { SectionLabel } from '../components/SectionLabel';
import { getDashboardCriticalData } from '../services/server/getDashboardCriticalData';
import { getExpiredSessionRedirect, isUnauthorizedError } from '@/utils/auth-error';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';

export async function DashboardCriticalZone() {
  try {
    const t = await getTranslations('dashboard');
    const { user, summary } = await getDashboardCriticalData();
    const firstName = user?.firstName ?? t('welcomeFallbackName');

    return (
      <>
        <header className="space-y-1 max-md:space-y-1.5">
          <h1 className="text-2xl font-bold text-foreground max-md:text-[26px] max-md:tracking-tight sm:text-3xl">
            {t('welcome', { name: firstName })}
          </h1>
          <p className="text-sm text-muted-foreground max-md:text-[13px] max-md:leading-relaxed sm:text-base">
            {t('subtitle')}
          </p>
        </header>

        <div className="space-y-6 max-md:space-y-0.5">
          <SectionLabel>{t('section.overview')}</SectionLabel>
          <KpiGrid summary={summary} />
        </div>
        {/* Each card renders nothing without data, so the row is hidden when neither card shows. */}
        {/* Side by side only from lg: at md, two cards plus the sidebar widen the page past the window. */}
        <div className="flex flex-col gap-6 empty:hidden max-md:gap-4 lg:flex-row">
          <FsrsSummaryCard summary={summary} className="lg:flex-1" />
          <ClassicSummaryCard summary={summary} className="lg:flex-1" />
        </div>
      </>
    );
  } catch (error) {
    if (isUnauthorizedError(error)) {
      redirect(getExpiredSessionRedirect('/dashboard'));
    }
    throw error;
  }
}
