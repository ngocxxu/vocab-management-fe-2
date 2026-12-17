import type { TLocale } from '@/i18n/config';
import type { TDocNavGroup, TDocPage, TDocSection, TDocSubgroup } from '../../nav';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_LOCALE, isLocale } from '@/i18n/config';
import { DOC_PAGES, DOC_SECTIONS, docHref, findDocPage } from '../../nav';

type TDocView = {
  title: string;
  markdown: string;
};

// process.cwd() is the app root under `next dev` and in the Docker image (WORKDIR /app).
const DOCS_ROOT = path.join(process.cwd(), 'src', 'content', 'docs');

export function docFilePath(locale: TLocale, page: TDocPage): string {
  return path.join(DOCS_ROOT, locale, page.section, `${page.slug}.md`);
}

export function extractDocTitle(markdown: string): string | null {
  const match = /^# (.+)$/m.exec(markdown);
  return match?.[1]?.trim() || null;
}

// next-intl types the locale as a plain string, so narrow it here.
function toLocale(locale: string): TLocale {
  return isLocale(locale) ? locale : DEFAULT_LOCALE;
}

async function readDocFile(locale: TLocale, page: TDocPage): Promise<string | null> {
  try {
    return await readFile(docFilePath(locale, page), 'utf8');
  } catch (error: unknown) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

// Falls back to English when a translation is missing. The docs test fails in that case, so this is only a safety net.
async function readDocSource(locale: TLocale, page: TDocPage): Promise<string | null> {
  return (await readDocFile(locale, page)) ?? readDocFile(DEFAULT_LOCALE, page);
}

export async function loadDocView(locale: string, section: string, slug: string): Promise<TDocView | null> {
  const page = findDocPage(section, slug);
  if (!page) {
    return null;
  }

  const markdown = await readDocSource(toLocale(locale), page);
  const title = markdown ? extractDocTitle(markdown) : null;
  if (!markdown || !title) {
    return null;
  }

  return { title, markdown };
}

export async function loadDocNav(
  locale: string,
  labels: Record<TDocSection, string>,
  subgroupLabels: Record<TDocSubgroup, string>,
): Promise<TDocNavGroup[]> {
  const docLocale = toLocale(locale);
  const titles = await Promise.all(
    DOC_PAGES.map(async (page) => {
      const markdown = await readDocSource(docLocale, page);
      return { page, title: markdown ? extractDocTitle(markdown) : null };
    }),
  );

  return DOC_SECTIONS
    .map(section => ({
      section,
      label: labels[section],
      items: titles.flatMap(({ page, title }) => (page.section === section && title
        ? [{
            href: docHref(page),
            title,
            subgroup: page.subgroup ? { key: page.subgroup, label: subgroupLabels[page.subgroup] } : undefined,
          }]
        : [])),
    }))
    .filter(group => group.items.length > 0);
}
