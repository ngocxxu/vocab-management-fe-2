import Link from 'next/link';
import React from 'react';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/shared/ui/breadcrumb';
import { cn } from '@/libs/utils';

export type PhoneBreadcrumbItem = {
  label: string;
  href: string;
};

type PhoneBreadcrumbProps = {
  /** Parent pages, in order. The current page is passed as `current`. */
  items: PhoneBreadcrumbItem[];
  current: string;
  className?: string;
};

/** Small breadcrumb shown above the title on phones only. Hidden from md up, so desktop is unchanged. */
export const PhoneBreadcrumb: React.FC<PhoneBreadcrumbProps> = ({ items, current, className }) => (
  <Breadcrumb className={cn('mb-3 md:hidden', className)}>
    <BreadcrumbList className="text-[13px]">
      {items.map(item => (
        <React.Fragment key={item.href}>
          <BreadcrumbItem>
            <BreadcrumbLink asChild className="-my-3 inline-flex items-center py-3">
              <Link href={item.href}>{item.label}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
        </React.Fragment>
      ))}
      <BreadcrumbItem>
        <BreadcrumbPage>{current}</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
);
