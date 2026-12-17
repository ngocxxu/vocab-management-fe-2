'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import LandingLocaleSwitch from '@/components/landing/LandingLocaleSwitch';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/useTheme';

export function DocsHeader() {
  const t = useTranslations('docs');
  const { theme, mounted } = useTheme();
  const logoSrc = !mounted || theme !== 'dark'
    ? '/assets/logo/logo-light-mode.png'
    : '/assets/logo/logo-dark-mode.png';

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className="container mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:h-16 sm:flex-nowrap sm:py-0">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src={logoSrc} alt="Vocab" width={32} height={32} className="h-8 w-8 object-contain" />
            <span className="font-bold text-foreground">Vocab</span>
          </Link>
          <span className="hidden h-4 w-px bg-border sm:block" aria-hidden />
          <span className="hidden text-xs font-semibold tracking-wider text-primary uppercase sm:inline">{t('title')}</span>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <LandingLocaleSwitch />
          <Button asChild className="rounded-xl shadow-sm">
            <Link href="/dashboard" prefetch={false}>{t('openApp')}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
