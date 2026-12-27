/**
 * Name of a language code in the given UI locale: "vi" → "Vietnamese" in English, "tiếng Việt" in Vietnamese.
 * Uses the runtime's own language data, so no list has to be kept in sync. Returns the upper-case code when the code
 * cannot be named, and "?" when the code is missing.
 */
export function languageName(code: string | null | undefined, locale: string): string {
  if (!code) {
    return '?';
  }
  try {
    return new Intl.DisplayNames([locale], { type: 'language' }).of(code) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}
