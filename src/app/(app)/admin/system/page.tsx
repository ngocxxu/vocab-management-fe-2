import { AdminSystemPanel, getAdminSystemPageData } from '@/features/admin';
import { verifyUser } from '@/actions';
import { logger } from '@/libs/Logger';
import { getExpiredSessionRedirect, isUnauthorizedError } from '@/utils/auth-error';
import { BackendRequestError } from '@/utils/backend-request-error';
import { DangerTriangle } from '@solar-icons/react/ssr';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

type TAdminSystemErrorProps = Readonly<{
  message: string;
}>;

/** A load error on this page. The text keeps the normal text colour, and the icon carries the red. */
function AdminSystemError({ message }: TAdminSystemErrorProps) {
  return (
    <p role="alert" className="flex items-center gap-2 text-foreground">
      <DangerTriangle weight="BoldDuotone" size={16} aria-hidden="true" className="shrink-0 text-destructive" />
      {message}
    </p>
  );
}

export default async function AdminSystemPage() {
  const user = await verifyUser();
  if (!user) {
    redirect(getExpiredSessionRedirect('/admin/system'));
  }

  try {
    const { aiSettings, gradingOverride, embedding, cacheRows } = await getAdminSystemPageData();

    return <AdminSystemPanel aiSettings={aiSettings} gradingOverride={gradingOverride} embedding={embedding} cacheRows={cacheRows} />;
  } catch (error) {
    if (isUnauthorizedError(error)) {
      redirect(getExpiredSessionRedirect('/admin/system'));
    }

    logger.error('Failed to load admin system settings:', { error });

    // The page reads several settings at once, so a burst can hit the rate limit. Say so instead of a generic error.
    if (error instanceof BackendRequestError && error.statusCode === 429) {
      const tErrors = await getTranslations('errors');
      return <AdminSystemError message={tErrors('status.tooManyRequests')} />;
    }

    const t = await getTranslations('admin.system');

    return <AdminSystemError message={t('loadError')} />;
  }
}
