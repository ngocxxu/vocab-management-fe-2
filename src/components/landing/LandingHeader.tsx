'use client';

import { LOGIN_PATH, SIGNUP_PATH } from '@/constants/auth';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import LandingLocaleSwitch from '@/components/landing/LandingLocaleSwitch';

export default function LandingHeader({ logoSrc }: Readonly<{ logoSrc: string }>) {
  const t = useTranslations('landing.header');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  const navLinks = [
    { href: '#features', label: t('features') },
    { href: '#methodology', label: t('solutions') },
    { href: '#pricing', label: t('pricing') },
    { href: '/docs', label: t('docs') },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between gap-2 px-4">
        <Link href="/" aria-label="Vocab Intelligence" className="flex items-center gap-3">
          <Image
            src={logoSrc}
            alt="Vocab"
            width={40}
            height={40}
            priority
            className="h-9 w-9 object-contain"
          />
          <div className="hidden flex-col sm:flex">
            <span className="font-bold text-foreground">Vocab</span>
            <span className="text-xs font-medium tracking-wider text-primary uppercase">
              Intelligence
            </span>
          </div>
        </Link>
        <nav className="flex items-center gap-2 md:gap-8">
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className="hidden text-sm font-medium text-muted-foreground hover:text-foreground md:inline"
            >
              {link.label}
            </Link>
          ))}
          <span className="hidden h-4 w-px bg-border md:block" aria-hidden />
          <LandingLocaleSwitch />
          <a
            href={LOGIN_PATH}
            className="hidden text-sm font-medium whitespace-nowrap text-foreground hover:text-primary md:inline"
          >
            {t('signIn')}
          </a>
          <a href={SIGNUP_PATH} className="hidden md:block">
            <Button className="rounded-xl shadow-sm">{t('getStarted')}</Button>
          </a>
          <button
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="landing-mobile-menu"
            onClick={() => setIsMenuOpen(open => !open)}
            className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground md:hidden"
          >
            {t('menu')}
          </button>
        </nav>
        {isMenuOpen && (
          <div
            id="landing-mobile-menu"
            className="absolute inset-x-0 top-full border-b border-border bg-background px-4 py-4 shadow-md md:hidden"
          >
            <nav aria-label={t('menu')} className="flex flex-col gap-1">
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                >
                  {link.label}
                </Link>
              ))}
              <a
                href={LOGIN_PATH}
                className="rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
              >
                {t('signIn')}
              </a>
              <a href={SIGNUP_PATH} className="mt-2">
                <Button className="w-full rounded-xl shadow-sm">{t('getStarted')}</Button>
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
