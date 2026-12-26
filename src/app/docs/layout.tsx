import type { ReactNode } from 'react';
import { getLocale, getTranslations } from 'next-intl/server';
import { DocsHeader, DocsSidebar, loadDocNav } from '@/features/docs';

export default async function DocsLayout({ children }: Readonly<{ children: ReactNode }>) {
  const locale = await getLocale();
  const t = await getTranslations('docs');
  const groups = await loadDocNav(locale, {
    guide: t('guide'),
    architecture: t('architecture'),
  }, {
    'start': t('groups.start'),
    'learn': t('groups.learn'),
    'account': t('groups.account'),
    'apps': t('groups.apps'),
    'help': t('groups.help'),
    'foundations': t('groups.foundations'),
    'rules-data': t('groups.rules-data'),
    'background': t('groups.background'),
    'vocab-training': t('groups.vocab-training'),
    'ai-integrations': t('groups.ai-integrations'),
  });

  return (
    <div className="min-h-screen bg-background">
      <DocsHeader />
      <div className="container mx-auto flex flex-col gap-10 px-4 py-10 max-md:pb-24 lg:flex-row lg:gap-16">
        <DocsSidebar groups={groups} label={t('sidebarLabel')} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
