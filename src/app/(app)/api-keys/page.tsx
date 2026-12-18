import { verifyUser } from '@/actions/auth';
import { ApiKeySection } from '@/components/settings';
import { PhoneBreadcrumb } from '@/components/shared/PhoneBreadcrumb';
import { getTranslations } from 'next-intl/server';
import { getApiKeysPageData } from '@/features/api-keys/services/server/getApiKeysPageData';
import { getExpiredSessionRedirect, isUnauthorizedError } from '@/utils/auth-error';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function ApiKeysPage() {
  const user = await verifyUser();
  if (!user) {
    redirect(getExpiredSessionRedirect('/api-keys'));
  }
  if (user.role === 'GUEST') {
    redirect('/dashboard');
  }

  const { initialApiKeysData, error } = await getApiKeysPageData();
  if (isUnauthorizedError(error)) {
    redirect(getExpiredSessionRedirect('/api-keys'));
  }

  const tNav = await getTranslations('shell.nav');

  return (
    <>
      <div className="bg-background px-4 pt-2 md:hidden">
        <PhoneBreadcrumb
          className="mb-1"
          items={[{ label: tNav('dashboard'), href: '/dashboard' }]}
          current={tNav('apiKeys')}
        />
      </div>
      <ApiKeySection initialApiKeysData={initialApiKeysData} />
    </>
  );
}
