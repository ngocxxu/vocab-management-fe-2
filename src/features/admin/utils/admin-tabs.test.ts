import en from '@/locales/en.json';
import vi from '@/locales/vi.json';
import { describe, expect, it } from 'vitest';
import { ADMIN_TABS } from './admin-tabs';

// Every tab's label and description must exist in both languages. A missing key shows the raw key path in the UI.
function readKey(messages: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined), messages.admin);
}

describe('admin tabs', () => {
  it.each(['en', 'vi'] as const)('resolves every tab label and description in %s', (locale) => {
    const messages = locale === 'en' ? en : vi;
    const missing = ADMIN_TABS.flatMap(tab =>
      [tab.labelKey, tab.descriptionKey].filter(key => typeof readKey(messages, key) !== 'string'),
    );

    expect(missing).toEqual([]);
  });
});
