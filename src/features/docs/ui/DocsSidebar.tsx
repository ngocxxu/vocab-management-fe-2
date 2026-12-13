'use client';

import type { TDocNavGroup } from '../nav';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/libs/utils';

export function DocsSidebar({ groups, label }: Readonly<{ groups: readonly TDocNavGroup[]; label: string }>) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className="lg:sticky lg:top-24 lg:w-64 lg:shrink-0 lg:self-start">
      {groups.map(group => (
        <div key={group.section} className="mb-8">
          <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{group.label}</p>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'block rounded-lg px-3 py-2 text-sm transition-colors',
                      isActive
                        ? 'bg-accent font-semibold text-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                    )}
                  >
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
