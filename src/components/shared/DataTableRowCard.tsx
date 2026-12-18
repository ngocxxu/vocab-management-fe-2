import type { ReactNode } from 'react';
import { cn } from '@/libs/utils';
import type { TRowCardField } from './row-card-cells';

type TDataTableRowCardProps = Readonly<{
  title: ReactNode;
  fields: TRowCardField[];
  actions?: ReactNode;
  leading?: ReactNode;
  /** Optional compact meta row (e.g. chips and date). Shown instead of the label/value lines when set. */
  meta?: ReactNode;
  /** Phone footer alignment, default justify-end. Pass e.g. justify-between to split actions. */
  actionsClassName?: string;
  /** Optional small content at the right of the title row (e.g. a date). */
  trailing?: ReactNode;
  /** Extra classes for the card surface (e.g. border or radius overrides). */
  className?: string;
}>;

/**
 * Phone card for one table row. Used as DataTable `renderCard`, shown below md only.
 * Title on top, label/value lines (or a meta row) in the middle, actions at the bottom with 44px tap targets.
 */
export function DataTableRowCard({ title, fields, actions, leading, meta, actionsClassName, trailing, className }: TDataTableRowCardProps) {
  return (
    <article className={cn('flex flex-col gap-3 rounded-xl border border-border bg-card p-4', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {leading && <div className="shrink-0 pt-0.5">{leading}</div>}
        <div className="min-w-0 flex-1 text-[16px] font-semibold break-words text-foreground">{title}</div>
        {trailing && <div className="shrink-0">{trailing}</div>}
      </div>

      {meta}

      {!meta && fields.length > 0 && (
        <dl className="flex flex-col gap-1.5 text-[13px] text-muted-foreground">
          {fields.map(field => (
            <div key={field.id} className="flex items-baseline justify-between gap-3">
              <dt className="shrink-0">{field.label}</dt>
              <dd className="min-w-0 text-right break-words text-foreground">{field.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {actions && (
        <div className={cn('flex flex-wrap items-center gap-2 border-t border-border pt-3 max-md:pt-1.5 max-md:[&_button]:min-h-11', actionsClassName ?? 'justify-end')}>
          {actions}
        </div>
      )}
    </article>
  );
}
