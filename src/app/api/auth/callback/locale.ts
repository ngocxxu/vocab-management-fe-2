import type { NextRequest } from 'next/server';
import type { TLocale } from '@/i18n/config';
import { isLocale, LOCALE_COOKIE_NAME } from '@/i18n/config';
import { logger } from '@/libs/Logger';
import { API_METHODS } from '@/utils/api-config';
import { fetchBackendWithBearer } from '../session-response';

/** Saves the locale on the account. Best effort: a failed save must not block the sign-in. */
async function saveLocale(accessToken: string, locale: TLocale): Promise<void> {
  const config = API_METHODS.auth.updateLocale(locale);
  try {
    const response = await fetchBackendWithBearer(config.endpoint, accessToken, { method: 'PATCH', body: config.data });
    if (!response.ok) {
      logger.warn('Saving locale after sign-in was rejected:', { status: response.status });
    }
  } catch (error) {
    logger.warn('Saving locale after sign-in failed:', { error });
  }
}

/**
 * Picks the UI language right after sign-in. The saved account value wins, so a new browser gets it.
 * A browser that has a cookie but no saved value (users from before this change) copies it to the account.
 */
export async function resolveLoginLocale(request: NextRequest, savedLocale: string | null | undefined, accessToken: string): Promise<TLocale | null> {
  if (isLocale(savedLocale)) {
    return savedLocale;
  }

  const cookieLocale = request.cookies.get(LOCALE_COOKIE_NAME)?.value;
  if (!isLocale(cookieLocale)) {
    return null;
  }

  await saveLocale(accessToken, cookieLocale);
  return cookieLocale;
}
