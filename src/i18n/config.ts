export const LOCALES = ['en', 'vi'] as const;

export type TLocale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: TLocale = 'en';

export const LOCALE_COOKIE_NAME = 'NEXT_LOCALE';

// One year. The cookie holds no secret, so unlike the auth cookies it is readable by client JS.
export const LOCALE_COOKIE_OPTIONS = {
  path: '/',
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 60 * 60 * 24 * 365,
} as const;

export const LOCALE_LABELS: Record<TLocale, string> = {
  en: 'English',
  vi: 'Tiếng Việt',
};

export function isLocale(value: unknown): value is TLocale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}
