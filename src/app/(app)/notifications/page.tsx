import { PAGE_CONTAINER_CLASS } from '@/components/shared/page-layout';
import { PhoneBreadcrumb } from '@/components/shared/PhoneBreadcrumb';
import { NotificationsPageContent } from '@/components/notifications/NotificationsPageContent';
import { getNotificationsPageData } from '@/features/notifications/services/server/getNotificationsPageData';
import { getExpiredSessionRedirect, isUnauthorizedError } from '@/utils/auth-error';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  const t = await getTranslations('notifications');
  const tShell = await getTranslations('shell');
  const tNav = await getTranslations('shell.nav');
  const { notificationsWithRead, error } = await getNotificationsPageData();
  if (isUnauthorizedError(error)) {
    redirect(getExpiredSessionRedirect('/notifications'));
  }

  return (
    <div className="min-h-screen bg-background">
      <div className={`${PAGE_CONTAINER_CLASS} max-md:pt-2`}>
        <PhoneBreadcrumb
          items={[{ label: tNav('dashboard'), href: '/dashboard' }]}
          current={tNav('notifications')}
        />
        <h1 className="text-2xl font-bold text-foreground max-md:text-[26px] sm:text-3xl">{t('title')}</h1>
        <p className="mt-2 text-muted-foreground max-md:text-[13px]">
          {t('subtitle')}
        </p>
        <NotificationsPageContent
          notificationsWithRead={notificationsWithRead}
          loadError={error ? tShell('errors.loadNotifications') : null}
        />
      </div>
    </div>
  );
}
