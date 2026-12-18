'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import { useCallback, useState } from 'react';
import { useIsBelowMd } from '@/hooks/useIsBelowMd';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

type TResponsivePopoverProps = {
  /** One element, rendered with `asChild` (for example a Button). */
  trigger: ReactNode;
  /** Visible heading of the bottom sheet below md. */
  title: string;
  children: ReactNode;
  align?: 'start' | 'center' | 'end';
  /** Classes for the popover panel (md and up only). */
  contentClassName?: string;
  /** DOM event handlers for the panel, for example to stop row clicks. */
  contentProps?: HTMLAttributes<HTMLDivElement>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/**
 * Popover from md up. Bottom sheet (mobileSheet dialog) below md.
 * Only one branch is mounted, so the children are rendered once.
 */
export function ResponsivePopover({
  trigger,
  title,
  children,
  align = 'center',
  contentClassName,
  contentProps,
  open: controlledOpen,
  onOpenChange,
}: TResponsivePopoverProps) {
  const isBelowMd = useIsBelowMd();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  if (isBelowMd) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent mobileSheet {...contentProps}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          {children}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align={align} className={contentClassName} {...contentProps}>
        {children}
      </PopoverContent>
    </Popover>
  );
}
