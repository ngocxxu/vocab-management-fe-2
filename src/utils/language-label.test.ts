import { describe, expect, it } from 'vitest';
import { languageName } from './language-label';

describe('languageName', () => {
  it('names the code in the UI locale', () => {
    expect(languageName('vi', 'en')).toBe('Vietnamese');
    expect(languageName('en', 'en')).toBe('English');
  });

  it('returns "?" for a missing code', () => {
    expect(languageName(null, 'en')).toBe('?');
    expect(languageName(undefined, 'en')).toBe('?');
    expect(languageName('', 'en')).toBe('?');
  });

  it('falls back to the upper-case code when it cannot be named', () => {
    expect(languageName('!!', 'en')).toBe('!!');
  });
});
