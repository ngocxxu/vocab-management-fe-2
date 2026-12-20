import { AdminSystemPanel, getAdminSystemPageData } from '@/features/admin';
import { verifyUser } from '@/actions';
import { logger } from '@/libs/Logger';
import { getExpiredSessionRedirect, isUnauthorizedError } from '@/utils/auth-error';
import { BackendRequestError } from '@/utils/backend-request-error';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AdminSystemPage() {
  const user = await verifyUser();
  if (!user) {
    redirect(getExpiredSessionRedirect('/admin/system'));
  }

  try {
    const { aiSettings, cacheRows } = await getAdminSystemPageData();

    return <AdminSystemPanel aiSettings={aiSettings} cacheRows={cacheRows} />;
  } catch (error) {
    if (isUnauthorizedError(error)) {
      redirect(getExpiredSessionRedirect('/admin/system'));
    }

    logger.error('Failed to load admin system settings:', { error });

    // The page reads several settings at once, so a burst can hit the rate limit. Say so instead of a generic error.
    if (error instanceof BackendRequestError && error.statusCode === 429) {
      const tErrors = await getTranslations('errors');
      return <p role="alert" className="text-destructive">{tErrors('status.tooManyRequests')}</p>;
    }

    const t = await getTranslations('admin.system');

    return <p role="alert" className="text-destructive">{t('loadError')}</p>;
  }
}
