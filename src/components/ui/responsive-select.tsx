'use client';

import type { ReactNode, Ref } from 'react';
import { AltArrowDown, CheckCircle } from '@solar-icons/react/ssr';
import { useId, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { usePhoneLayer } from '@/components/ui/phone-layer-context';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useIsBelowMd } from '@/hooks/useIsBelowMd';
import { cn } from '@/libs/utils';

export type TResponsiveSelectOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

type TResponsiveSelectProps = {
  'value': string;
  'onValueChange': (value: string) => void;
  'options': TResponsiveSelectOption[];
  'placeholder'?: string;
  /** Heading of the picker sheet below md. Defaults to the placeholder. */
  'title'?: string;
  /** Replaces the selected label in the trigger (for example an icon). */
  'valueContent'?: ReactNode;
  'id'?: string;
  /** Forwarded to the trigger (React 19 ref prop), so FormControl can reach it. */
  'ref'?: Ref<HTMLButtonElement>;
  'disabled'?: boolean;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  /** Classes for the trigger. The phone trigger is always 44px tall. */
  'triggerClassName'?: string;
};

const MOBILE_TRIGGER_CLASSES = 'border-input bg-card inline-flex w-fit items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50';

const MOBILE_OPTION_CLASSES = 'flex min-h-11 w-full items-center justify-between gap-2 rounded-md px-3 text-left text-sm hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:outline-none disabled:opacity-50';

/**
 * Radix Select from md up.
 * Below md, a button opens a picker sheet with role="option" rows.
 * Inside a phone layer (a sheet or full-screen dialog) the same rows open
 * inline below the button, so no second sheet stacks on top.
 * Only one branch is mounted at a time.
 */
export function ResponsiveSelect({
  value,
  onValueChange,
  options,
  placeholder,
  title,
  valueContent,
  id,
  ref,
  disabled,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  triggerClassName,
}: TResponsiveSelectProps) {
  const isBelowMd = useIsBelowMd();
  const isInPhoneLayer = usePhoneLayer();
  const [open, setOpen] = useState(false);
  const [inlineOpen, setInlineOpen] = useState(false);
  const listId = useId();
  const selectedOption = options.find(option => option.value === value);
  const sheetTitle = title ?? placeholder ?? '';

  if (isBelowMd) {
    const hasValueLabel = Boolean(valueContent ?? selectedOption);

    const renderMobileTrigger = (extra: { onClick?: () => void; expanded?: boolean; controls?: string }) => (
      <button
        ref={ref}
        type="button"
        id={id}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-expanded={extra.expanded}
        aria-controls={extra.controls}
        onClick={extra.onClick}
        className={cn(MOBILE_TRIGGER_CLASSES, triggerClassName, 'h-11')}
      >
        <span className={cn('line-clamp-1 text-left', !hasValueLabel && 'text-muted-foreground')}>
          {valueContent ?? selectedOption?.label ?? placeholder}
        </span>
        <AltArrowDown size={16} weight="BoldDuotone" className="shrink-0 opacity-50" aria-hidden="true" />
      </button>
    );

    const renderOptionButtons = (onPick: (nextValue: string) => void) =>
      options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={isSelected}
            disabled={option.disabled}
            onClick={() => onPick(option.value)}
            className={cn(MOBILE_OPTION_CLASSES, isSelected && 'font-medium')}
          >
            <span>{option.label}</span>
            {isSelected && <CheckCircle size={18} weight="BoldDuotone" className="shrink-0 text-primary" aria-hidden="true" />}
          </button>
        );
      });

    if (isInPhoneLayer) {
      return (
        <div className="flex flex-col gap-2">
          {renderMobileTrigger({
            expanded: inlineOpen,
            controls: listId,
            onClick: () => setInlineOpen(prev => !prev),
          })}
          {inlineOpen && (
            <div id={listId} role="listbox" aria-label={sheetTitle} className="flex flex-col gap-1">
              {renderOptionButtons((nextValue) => {
                onValueChange(nextValue);
                setInlineOpen(false);
              })}
            </div>
          )}
        </div>
      );
    }

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {renderMobileTrigger({})}
        </DialogTrigger>
        <DialogContent mobileSheet>
          <DialogHeader>
            <DialogTitle>{sheetTitle}</DialogTitle>
          </DialogHeader>
          <div role="listbox" aria-label={sheetTitle} className="flex flex-col gap-1">
            {renderOptionButtons((nextValue) => {
              onValueChange(nextValue);
              setOpen(false);
            })}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger
        ref={ref}
        id={id}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        className={triggerClassName}
      >
        <SelectValue placeholder={placeholder}>{valueContent}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map(option => (
          <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
