import React from 'react';
import { PAGE_CONTAINER_CLASS } from '@/components/shared/page-layout';
import { cn } from '@/libs/utils';

type SettingsPageShellProps = {
  title: string;
  description?: string;
  headerAction?: React.ReactNode;
  breadcrumb?: React.ReactNode;
  children: React.ReactNode;
};

export const SettingsPageShell: React.FC<SettingsPageShellProps> = ({
  title,
  description,
  headerAction,
  breadcrumb,
  children,
}) => (
  <div className="min-h-screen bg-background">
    <div className={cn(PAGE_CONTAINER_CLASS, 'max-md:pt-2')}>
      {breadcrumb}
      <div className="mb-4 flex items-start justify-between gap-4 max-md:flex-col max-md:items-stretch max-md:gap-4 sm:mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground max-md:text-[26px] sm:text-3xl">{title}</h1>
          {description && (
            <p className="mt-2 text-muted-foreground max-md:text-[13px] max-md:leading-relaxed">{description}</p>
          )}
        </div>
        {headerAction}
      </div>
      <div className="space-y-6 max-md:space-y-4">{children}</div>
    </div>
  </div>
);
