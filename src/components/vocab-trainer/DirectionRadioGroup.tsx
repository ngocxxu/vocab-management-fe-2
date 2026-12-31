'use client';

import React from 'react';
import { cn } from '@/libs/utils';

export type TDirectionOption<T extends string> = Readonly<{
  value: T;
  title: string;
  example: string;
  help: string;
}>;

type DirectionRadioGroupProps<T extends string> = Readonly<{
  label: string;
  options: readonly TDirectionOption<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  disabled?: boolean;
}>;

const ARROW_STEPS: Readonly<Record<string, number>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

/**
 * One choice among the directions, shown as a row of radio cards. Used by the Classic and FSRS trainer forms so both
 * look and behave the same. The help text of the selected card is shown under the row, not in a tooltip.
 */
export default function DirectionRadioGroup<T extends string>({ label, options, value, onChange, disabled = false }: DirectionRadioGroupProps<T>) {
  const selected = options.find(option => option.value === value);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = ARROW_STEPS[event.key];
    if (step === undefined || disabled) {
      return;
    }

    event.preventDefault();
    const nextIndex = (index + step + options.length) % options.length;
    const next = options[nextIndex];
    if (!next) {
      return;
    }

    onChange(next.value);
    const siblings = event.currentTarget.parentElement?.children;
    (siblings?.[nextIndex] as HTMLElement | undefined)?.focus();
  };

  return (
    <div>
      <div role="radiogroup" aria-label={label} className="mt-1 grid grid-cols-3 gap-2">
        {options.map((option, index) => {
          const isSelected = option.value === value;
          // Roving tabindex: only the selected card is in the tab order (the first card when nothing is selected yet).
          const isTabStop = isSelected || (!selected && index === 0);
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isTabStop ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              onKeyDown={event => handleKeyDown(event, index)}
              className={cn(
                'rounded-xl border p-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed',
                isSelected ? 'border-primary bg-primary/10' : 'border-border bg-card hover:bg-muted',
                disabled && !isSelected && 'opacity-50',
              )}
            >
              <span className="block text-sm font-semibold text-foreground">{option.title}</span>
              <span className="mt-0.5 block text-xs text-primary">{option.example}</span>
            </button>
          );
        })}
      </div>
      {selected && (
        <p className="mt-2 text-xs text-muted-foreground">{selected.help}</p>
      )}
    </div>
  );
}
