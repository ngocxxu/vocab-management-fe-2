import { getAdminGradingState } from '@/actions/admin-grading';
import { verifyUser } from '@/actions/auth';
import { AdminGradingPanel } from '@/features/admin';
import { logger } from '@/libs/Logger';
import { getExpiredSessionRedirect, isUnauthorizedError } from '@/utils/auth-error';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

type TPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstValue(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;

  return raw?.trim() ?? '';
}

export default async function AdminGradingPage({ searchParams }: TPageProps) {
  const user = await verifyUser();
  if (!user) {
    redirect(getExpiredSessionRedirect('/admin/grading'));
  }

  const params = await searchParams;
  const userId = firstValue(params.userId);
  const trainerId = firstValue(params.trainerId);
  const t = await getTranslations('admin.grading');

  // A plain GET form, so the lookup works without any client code.
  const lookup = (
    <form method="get" className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-sm text-foreground">
        {t('lookupUserId')}
        <input name="userId" defaultValue={userId} required className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground" />
      </label>
      <label className="flex flex-col gap-1 text-sm text-foreground">
        {t('lookupTrainerId')}
        <input name="trainerId" defaultValue={trainerId} required className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground" />
      </label>
      <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">{t('lookup')}</button>
    </form>
  );

  if (!userId || !trainerId) {
    return <div className="flex flex-col gap-6">{lookup}</div>;
  }

  try {
    const state = await getAdminGradingState(userId, trainerId);

    return (
      <div className="flex flex-col gap-6">
        {lookup}
        <AdminGradingPanel userId={userId} trainerId={trainerId} state={state} />
      </div>
    );
  } catch (error) {
    if (isUnauthorizedError(error)) {
      redirect(getExpiredSessionRedirect('/admin/grading'));
    }

    logger.error('Failed to load admin grading state:', { error });

    return (
      <div className="flex flex-col gap-6">
        {lookup}
        <p className="text-destructive">{t('lookupError')}</p>
      </div>
    );
  }
}
