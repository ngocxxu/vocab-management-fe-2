'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { CloseCircle } from '@solar-icons/react/ssr';
import * as React from 'react';

import { PhoneLayerContext } from '@/components/ui/phone-layer-context';
import { cn } from '@/libs/utils';

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-foreground/50',
        className,
      )}
      {...props}
    />
  );
}

// Below md (768px) the opt-in `mobileSheet` variant becomes a bottom sheet.
// Sheet look and safe-area handling copied from drawer.tsx (side: bottom).
// `max-md:!max-w-none` uses ! because callers pass sm:max-w-* classes.
// eslint-disable-next-line react-refresh/only-export-components -- shared with alert-dialog.tsx
// --sheet-keyboard-offset is set by useKeyboardSheetOffset while the on-screen keyboard covers the bottom.
export const MOBILE_SHEET_CLASSES = 'max-md:top-auto max-md:right-0 max-md:bottom-[var(--sheet-keyboard-offset,0px)] max-md:left-0 max-md:translate-x-0 max-md:translate-y-0 max-md:w-full max-md:!max-w-none max-md:max-h-[90dvh] max-md:overflow-y-auto max-md:rounded-t-2xl max-md:rounded-b-none max-md:border-t max-md:pb-sheet-safe max-md:data-[state=closed]:slide-out-to-bottom max-md:data-[state=open]:slide-in-from-bottom';

// Below md the opt-in `mobileFullScreen` variant covers the whole viewport like a page.
// No radius, border or gap to the edges. The caller owns the padding and the top bar.
const MOBILE_FULL_SCREEN_CLASSES = 'max-md:top-0 max-md:right-0 max-md:bottom-0 max-md:left-0 max-md:h-dvh max-md:!max-h-none max-md:w-full max-md:!max-w-none max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-none max-md:border-0';

// iOS does not resize the layout viewport for the keyboard, so a fixed bottom sheet stays under it.
// The visual viewport shrinks instead; lift the sheet by the overlap.
function useKeyboardSheetOffset(enabled: boolean) {
  React.useEffect(() => {
    const viewport = window.visualViewport;
    if (!enabled || !viewport) {
      return;
    }
    const root = document.documentElement;
    const update = () => {
      const overlap = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      root.style.setProperty('--sheet-keyboard-offset', `${overlap}px`);
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
      root.style.removeProperty('--sheet-keyboard-offset');
    };
  }, [enabled]);
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  mobileSheet = false,
  mobileFullScreen = false,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean;
  mobileSheet?: boolean;
  mobileFullScreen?: boolean;
}) {
  useKeyboardSheetOffset(mobileSheet);
  return (
    <DialogPortal data-slot="dialog-portal">
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          'bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-1rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-4 shadow-lg duration-200 sm:max-w-lg sm:p-6',
          mobileSheet && MOBILE_SHEET_CLASSES,
          mobileFullScreen && MOBILE_FULL_SCREEN_CLASSES,
          className,
        )}
        {...props}
      >
        {mobileSheet && (
          <div
            aria-hidden="true"
            data-slot="dialog-grabber"
            className="absolute top-2 left-1/2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-muted md:hidden"
          />
        )}
        <PhoneLayerContext value={mobileSheet || mobileFullScreen}>
          {children}
        </PhoneLayerContext>
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            className={cn(
              `absolute top-4 right-4 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
              // Full-screen callers provide their own Cancel in the top bar, so the X would overlap Save.
              mobileFullScreen && 'max-md:hidden',
            )}
          >
            <CloseCircle size={16} weight="BoldDuotone" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-header"
      className={cn('flex flex-col gap-2 text-center sm:text-left', className)}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        'flex flex-col-reverse gap-2 sm:flex-row sm:justify-end',
        className,
      )}
      {...props}
    />
  );
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn('text-lg leading-none font-semibold', className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
