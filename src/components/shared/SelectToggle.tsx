'use client';

import { CheckCircle, Record } from '@solar-icons/react/ssr';
import { cn } from '@/libs/utils';

type TSelectToggleProps = Readonly<{
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  className?: string;
  disabled?: boolean;
}>;

/**
 * Shared select toggle for rows and headers (phone and desktop).
 * 22px icon: solid primary check-circle when checked, muted grey outline circle when not (matches Stitch).
 * 44px tap area.
 * Negative margin keeps the 44px area from adding height to the row or card it sits in.
 */
export function SelectToggle({ checked, onCheckedChange, label, className, disabled = false }: TSelectToggleProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        '-m-3 flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        checked ? 'text-primary' : 'text-muted-foreground/50',
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
    >
      {checked
        ? <CheckCircle size={22} weight="Bold" />
        : <Record size={22} weight="Linear" />}
    </button>
  );
}
