'use client';

import { useTranslations } from 'next-intl';
import React from 'react';
import { cn } from '@/libs/utils';

export type AutoNextSwitchProps = {
  checked: boolean;
  onToggle: () => void;
  /** Phone top bar: drop the ON/OFF word to save width. The switch track still shows the state. */
  compact?: boolean;
  className?: string;
};

/**
 * Auto-next switch. The name stays fixed; the track and ON/OFF word show the state.
 * At least 44px tall for touch. Screen readers hear the state once, from aria-checked.
 */
const AutoNextSwitch: React.FC<AutoNextSwitchProps> = ({ checked, onToggle, compact = false, className }) => {
  const t = useTranslations('trainer.header');

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      title={t('autoNextHint')}
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border font-semibold transition-colors',
        'focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none',
        compact ? 'px-2.5 text-xs' : 'px-4 text-sm',
        checked
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border bg-card text-muted-foreground hover:bg-muted',
        className,
      )}
    >
      <span>{t('autoNext')}</span>
      <span
        aria-hidden="true"
        className={cn('relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors', checked ? 'bg-primary' : 'bg-muted-foreground/40')}
      >
        <span
          className={cn(
            'absolute top-0.5 size-4 rounded-full bg-card shadow transition-transform',
            checked ? 'translate-x-[18px]' : 'translate-x-0.5',
          )}
        />
      </span>
      {!compact && (
        <span aria-hidden="true" className="w-7 text-xs font-bold">
          {checked ? t('autoNextOn') : t('autoNextOff')}
        </span>
      )}
    </button>
  );
};

export default AutoNextSwitch;
