import { getSignInMethods, verifyUser } from '@/actions';
import { getPlans } from '@/actions/plans';
import { getClassicSettings } from '@/actions/classic-settings';
import { getSrsSettings } from '@/actions/srs-settings';
import { ProfilePage } from '@/components/settings';
import { logger } from '@/libs/Logger';
import { getExpiredSessionRedirect, isUnauthorizedError } from '@/utils/auth-error';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function ProfileRoutePage() {
  try {
    const user = await verifyUser();
    const currentPlan = user?.role ? (await getPlans(user.role))[0] ?? null : null;
    // Independent of each other, so they run together.
    const [srsSettings, classicSettings, signInMethods] = await Promise.all([
      getSrsSettings().catch((error: unknown) => {
        if (isUnauthorizedError(error)) {
          throw error;
        }
        // The rest of the profile still works without this section.
        logger.error('Failed to load spaced repetition settings:', { error });
        return null;
      }),
      getClassicSettings().catch((error: unknown) => {
        if (isUnauthorizedError(error)) {
          throw error;
        }
        logger.error('Failed to load classic settings:', { error });
        return null;
      }),
      getSignInMethods(),
    ]);
    return <ProfilePage currentUser={user} currentPlan={currentPlan} srsSettings={srsSettings} classicSettings={classicSettings} signInMethods={signInMethods} />;
  } catch (error) {
    if (isUnauthorizedError(error)) {
      redirect(getExpiredSessionRedirect('/profile'));
    }

    throw error;
  }
}
