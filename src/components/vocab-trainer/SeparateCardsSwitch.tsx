'use client';

import { cn } from '@/libs/utils';

type SeparateCardsSwitchProps = Readonly<{
  label: string;
  helpText: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}>;

/** Shown under the direction choice when Mixed is picked: on means one card per direction for each word. */
export default function SeparateCardsSwitch({ label, helpText, checked, onCheckedChange, disabled = false }: SeparateCardsSwitchProps) {
  return (
    <div className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-3">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{helpText}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          checked ? 'bg-primary' : 'bg-muted',
        )}
      >
        <span className={cn('absolute top-0.5 left-0.5 size-5 rounded-full bg-background shadow transition-transform', checked && 'translate-x-5')} />
      </button>
    </div>
  );
}
