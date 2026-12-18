'use client';

import type { TDocNavGroup } from '../nav';
import { useId, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AltArrowDown } from '@solar-icons/react/ssr';
import { cn } from '@/libs/utils';

type TNavItem = TDocNavGroup['items'][number];

type TRun = {
  subgroup?: NonNullable<TNavItem['subgroup']>;
  items: TNavItem[];
};

// Joins neighbouring items that share a subgroup, so each subgroup becomes one collapsible block.
function toRuns(items: readonly TNavItem[]): TRun[] {
  return items.reduce<TRun[]>((runs, item) => {
    const last = runs.at(-1);
    if (last && last.subgroup?.key === item.subgroup?.key) {
      return [...runs.slice(0, -1), { ...last, items: [...last.items, item] }];
    }

    return [...runs, { subgroup: item.subgroup, items: [item] }];
  }, []);
}

export function DocsSidebar({ groups, label }: Readonly<{ groups: readonly TDocNavGroup[]; label: string }>) {
  const pathname = usePathname();
  const listId = useId();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const currentTitle = groups.flatMap(group => group.items).find(item => item.href === pathname)?.title ?? label;

  const renderLink = (item: TNavItem) => {
    const isActive = pathname === item.href;
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          aria-current={isActive ? 'page' : undefined}
          className={cn(
            'block rounded-lg px-3 py-2 text-sm transition-colors max-md:flex max-md:min-h-11 max-md:items-center',
            isActive
              ? 'bg-accent font-semibold text-primary'
              : 'text-muted-foreground hover:bg-accent hover:text-foreground',
          )}
        >
          {item.title}
        </Link>
      </li>
    );
  };

  return (
    <nav aria-label={label} className="lg:sticky lg:top-24 lg:w-64 lg:shrink-0 lg:self-start">
      <button
        type="button"
        aria-expanded={isMobileOpen}
        aria-controls={listId}
        onClick={() => setIsMobileOpen(open => !open)}
        className="mb-4 flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 text-left text-sm font-semibold text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:hidden"
      >
        <span className="truncate">{currentTitle}</span>
        <AltArrowDown aria-hidden="true" className={cn('size-4 shrink-0 text-muted-foreground transition-transform', isMobileOpen && 'rotate-180')} />
      </button>
      <div id={listId} className={cn(isMobileOpen ? 'block' : 'hidden', 'md:block')}>
        {groups.map(group => (
          <div key={group.section} className="mb-8">
            <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{group.label}</p>
            {toRuns(group.items).map((run) => {
              if (!run.subgroup) {
                return <ul key={run.items[0]?.href} className="space-y-1">{run.items.map(renderLink)}</ul>;
              }

              const isOpen = run.items.some(item => item.href === pathname);
              return (
                <details key={`${run.subgroup.key}-${run.items[0]?.href}`} open={isOpen} className="group mb-2">
                  <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:min-h-11 [&::-webkit-details-marker]:hidden">
                    {run.subgroup.label}
                    <AltArrowDown aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="mt-1 space-y-1">{run.items.map(renderLink)}</ul>
                </details>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
