export type TDocSection = 'guide' | 'architecture';

export type TDocPage = {
  section: TDocSection;
  slug: string;
};

type TDocNavItem = {
  href: string;
  title: string;
};

export type TDocNavGroup = {
  section: TDocSection;
  label: string;
  items: TDocNavItem[];
};

export const DOC_SECTIONS: readonly TDocSection[] = ['guide', 'architecture'];

// Order here is the sidebar order. Titles come from each page's first H1, so this list holds no copy.
export const DOC_PAGES: readonly TDocPage[] = [
  { section: 'guide', slug: 'getting-started' },
  { section: 'guide', slug: 'dashboard' },
  { section: 'guide', slug: 'vocab-list' },
  { section: 'guide', slug: 'subjects' },
  { section: 'guide', slug: 'classic-trainer' },
  { section: 'guide', slug: 'spaced-repetition' },
  { section: 'guide', slug: 'library' },
  { section: 'guide', slug: 'notifications' },
  { section: 'guide', slug: 'profile' },
  { section: 'guide', slug: 'api-keys' },
  { section: 'guide', slug: 'connect-ai' },
  { section: 'guide', slug: 'ai-assistant' },
  { section: 'guide', slug: 'mobile-app' },
  { section: 'guide', slug: 'browser-extension' },
  { section: 'guide', slug: 'support' },
  { section: 'architecture', slug: 'overview' },
  { section: 'architecture', slug: 'frontend' },
  { section: 'architecture', slug: 'backend' },
  { section: 'architecture', slug: 'mobile' },
  { section: 'architecture', slug: 'extension' },
  { section: 'architecture', slug: 'infrastructure' },
  { section: 'architecture', slug: 'key-decisions' },
];

// Looks up the allowlist only, so URL input never becomes a file path.
export function findDocPage(section: string, slug: string): TDocPage | null {
  return DOC_PAGES.find(page => page.section === section && page.slug === slug) ?? null;
}

export function docHref(page: TDocPage): string {
  return `/docs/${page.section}/${page.slug}`;
}
