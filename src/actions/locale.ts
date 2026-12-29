'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import type { TLocale } from '@/i18n/config';
import { isLocale, LOCALE_COOKIE_NAME, LOCALE_COOKIE_OPTIONS } from '@/i18n/config';
import { logger } from '@/libs/Logger';
import { getAccessToken } from '@/utils/auth-cookies';
import { authApi } from '@/utils/server-api';

/** Stores the chosen UI language. Unknown values are rejected instead of being written to the cookie. */
export async function setLocale(locale: TLocale): Promise<void> {
  if (!isLocale(locale)) {
    throw new Error('Unsupported locale');
  }

  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE_NAME, locale, LOCALE_COOKIE_OPTIONS);

  // A signed-in user also saves the choice on the account, so other devices and the next sign-in use it.
  // If the save fails, the cookie still applies in this browser.
  if (await getAccessToken()) {
    try {
      await authApi.updateLocale(locale);
    } catch (error) {
      logger.warn('Saving locale to the account failed:', { error });
    }
  }

  // The layout reads the cookie, so the whole tree re-renders in the new language.
  revalidatePath('/', 'layout');
}
