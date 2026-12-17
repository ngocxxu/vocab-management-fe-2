export type TDocSection = 'guide' | 'architecture';

// Collapsible groups inside the guide section. A page without one stays in the flat list.
export type TDocSubgroup = 'start' | 'learn' | 'account' | 'apps' | 'help';

export type TDocPage = {
  section: TDocSection;
  slug: string;
  subgroup?: TDocSubgroup;
};

type TDocNavSubgroup = {
  key: TDocSubgroup;
  label: string;
};

type TDocNavItem = {
  href: string;
  title: string;
  subgroup?: TDocNavSubgroup;
};

export type TDocNavGroup = {
  section: TDocSection;
  label: string;
  items: TDocNavItem[];
};

export const DOC_SECTIONS: readonly TDocSection[] = ['guide', 'architecture'];

// Order here is the sidebar order. Titles come from each page's first H1, so this list holds no copy.
export const DOC_PAGES: readonly TDocPage[] = [
  { section: 'guide', slug: 'getting-started', subgroup: 'start' },
  { section: 'guide', slug: 'dashboard', subgroup: 'learn' },
  { section: 'guide', slug: 'vocab-list', subgroup: 'learn' },
  { section: 'guide', slug: 'subjects', subgroup: 'learn' },
  { section: 'guide', slug: 'classic-trainer', subgroup: 'learn' },
  { section: 'guide', slug: 'spaced-repetition', subgroup: 'learn' },
  { section: 'guide', slug: 'library', subgroup: 'learn' },
  { section: 'guide', slug: 'notifications', subgroup: 'account' },
  { section: 'guide', slug: 'profile', subgroup: 'account' },
  { section: 'guide', slug: 'api-keys', subgroup: 'account' },
  { section: 'guide', slug: 'connect-ai', subgroup: 'account' },
  { section: 'guide', slug: 'ai-assistant', subgroup: 'account' },
  { section: 'guide', slug: 'mobile-app', subgroup: 'apps' },
  { section: 'guide', slug: 'browser-extension', subgroup: 'apps' },
  { section: 'guide', slug: 'support', subgroup: 'help' },
  { section: 'architecture', slug: 'overview' },
  { section: 'architecture', slug: 'frontend' },
  { section: 'architecture', slug: 'backend' },
  { section: 'architecture', slug: 'mobile' },
  { section: 'architecture', slug: 'extension' },
  { section: 'architecture', slug: 'infrastructure' },
];

// Looks up the allowlist only, so URL input never becomes a file path.
export function findDocPage(section: string, slug: string): TDocPage | null {
  return DOC_PAGES.find(page => page.section === section && page.slug === slug) ?? null;
}

export function docHref(page: TDocPage): string {
  return `/docs/${page.section}/${page.slug}`;
}
