import type { TLocale } from '@/i18n/config';
import type { TDocPage } from '../../nav';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LOCALES } from '@/i18n/config';
import { DOC_PAGES, findDocPage } from '../../nav';
import { docFilePath, extractDocTitle } from './load-doc';

function readSource(locale: TLocale, page: TDocPage): string | null {
  const file = docFilePath(locale, page);
  return existsSync(file) ? readFileSync(file, 'utf8') : null;
}

function pageLabel(locale: TLocale, page: TDocPage): string {
  return `${locale}/${page.section}/${page.slug}.md`;
}

describe('docs content', () => {
  it('has an English and a Vietnamese file for every page', () => {
    const missing = DOC_PAGES.flatMap(page =>
      LOCALES.filter(locale => readSource(locale, page) === null).map(locale => pageLabel(locale, page)),
    );

    expect(missing).toEqual([]);
  });

  it('gives every page an H1 title', () => {
    const untitled = DOC_PAGES.flatMap(page =>
      LOCALES.filter((locale) => {
        const source = readSource(locale, page);
        return source !== null && extractDocTitle(source) === null;
      }).map(locale => pageLabel(locale, page)),
    );

    expect(untitled).toEqual([]);
  });
});

describe('findDocPage', () => {
  it('returns the page for a listed section and slug', () => {
    expect(findDocPage('guide', 'dashboard')).toEqual({ section: 'guide', slug: 'dashboard', subgroup: 'learn' });
  });

  it('rejects unlisted slugs, other sections and path tricks', () => {
    expect(findDocPage('guide', 'missing')).toBeNull();
    expect(findDocPage('admin', 'dashboard')).toBeNull();
    expect(findDocPage('guide', '../../../package')).toBeNull();
  });
});

describe('extractDocTitle', () => {
  it('returns the text of the first H1', () => {
    expect(extractDocTitle('# Dashboard\n\nSome text.\n\n## Section')).toBe('Dashboard');
  });

  it('returns null when the markdown has no H1', () => {
    expect(extractDocTitle('## Only a section')).toBeNull();
  });
});
