'use client';

import type { MenuItem } from '@/types';
import type { TUser } from '@/types/auth';
import {
  Bell,
  Book,
  Bookmark,
  HomeSmile,
  Key,
  Library,
  LinkRound,
  MenuDots,
  Power,
  ShieldUser,
  SquareAcademicCap,
  User,
} from '@solar-icons/react/ssr';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { signoutClient } from '@/utils/auth-utils';
import { isAdmin } from '@/utils/is-admin';
import { logger } from '@/libs/Logger';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';

const tabItems: MenuItem[] = [
  { id: 'dashboard', path: '/dashboard', labelKey: 'nav.dashboard', icon: <HomeSmile size={22} weight="BoldDuotone" /> },
  { id: 'library', path: '/library', labelKey: 'nav.library', icon: <Library size={22} weight="BoldDuotone" /> },
  { id: 'vocab-trainer', path: '/vocab-trainer', labelKey: 'nav.trainer', icon: <SquareAcademicCap size={22} weight="BoldDuotone" /> },
  { id: 'profile', path: '/profile', labelKey: 'nav.profile', icon: <User size={22} weight="BoldDuotone" /> },
];

const moreItems: MenuItem[] = [
  { id: 'subjects', path: '/subjects', labelKey: 'nav.subjects', icon: <Bookmark size={20} weight="BoldDuotone" /> },
  { id: 'notifications', path: '/notifications', labelKey: 'nav.notifications', icon: <Bell size={20} weight="BoldDuotone" /> },
  { id: 'api-keys', path: '/api-keys', labelKey: 'nav.apiKeys', icon: <Key size={20} weight="BoldDuotone" /> },
  { id: 'connect-ai', path: '/connect-ai', labelKey: 'nav.connectAi', icon: <LinkRound size={20} weight="BoldDuotone" /> },
  { id: 'docs', path: '/docs', labelKey: 'nav.docs', icon: <Book size={20} weight="BoldDuotone" /> },
  { id: 'admin', path: '/admin', labelKey: 'nav.admin', icon: <ShieldUser size={20} weight="BoldDuotone" /> },
];

// ponytail: exam routes get full-screen real estate, tab bar would eat the tight mobile viewport
const HIDDEN_PATH_PATTERN = /^\/vocab-trainer\/[^/]+\/exam/;

const tabClassName = 'flex min-h-11 min-w-16 flex-col items-center justify-center rounded-xl px-3 py-1.5 whitespace-nowrap transition-all duration-150';

type MobileBottomNavProps = {
  user?: TUser | null;
};

export function MobileBottomNav({ user }: MobileBottomNavProps) {
  const t = useTranslations('shell');
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  if (HIDDEN_PATH_PATTERN.test(pathname)) {
    return null;
  }

  const isActivePath = (path: string) => {
    if (path === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/';
    }
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  const isMoreActive = moreItems.some(item => isActivePath(item.path));

  const visibleMoreItems = moreItems.filter(item => (item.id !== 'api-keys' || user?.role !== 'GUEST') && (item.id !== 'admin' || isAdmin(user)));

  const handleSignOut = () => {
    signoutClient('/').catch(error => logger.error('Sign out failed:', { error }));
  };

  return (
    <nav
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 shadow-lg backdrop-blur-md md:hidden"
      aria-label={t('nav.primary')}
    >
      <div className="mx-auto flex max-w-md items-center justify-around px-2 py-1.5">
        {tabItems.map((item) => {
          const isActive = isActivePath(item.path);
          return (
            <Link
              key={item.id}
              href={item.path}
              aria-current={isActive ? 'page' : undefined}
              className={`${tabClassName} ${
                isActive ? 'bg-accent font-semibold text-primary' : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              {item.icon}
              <span className="sr-only">{t(item.labelKey)}</span>
            </Link>
          );
        })}

        <Drawer open={moreOpen} onOpenChange={setMoreOpen}>
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-current={isMoreActive ? 'page' : undefined}
            className={`${tabClassName} ${
              isMoreActive ? 'bg-accent font-semibold text-primary' : 'text-muted-foreground hover:bg-muted'
            }`}
          >
            <MenuDots size={22} weight="BoldDuotone" />
            <span className="sr-only">{t('nav.more')}</span>
          </button>
          <DrawerContent side="bottom">
            <DrawerHeader>
              <DrawerTitle>{t('nav.more')}</DrawerTitle>
            </DrawerHeader>
            <div className="space-y-1 px-4 pb-4">
              {visibleMoreItems.map(item => (
                <DrawerClose key={item.id} asChild>
                  <Link
                    href={item.path}
                    className={`flex min-h-[48px] items-center gap-3 rounded-xl px-4 text-base font-medium ${
                      isActivePath(item.path) ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-muted'
                    }`}
                  >
                    {item.icon}
                    {t(item.labelKey)}
                  </Link>
                </DrawerClose>
              ))}
              <button
                type="button"
                onClick={handleSignOut}
                className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-4 text-base font-medium text-destructive hover:bg-destructive/10"
              >
                <Power size={20} weight="BoldDuotone" />
                {t('sidebar.signOut')}
              </button>
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </nav>
  );
}
