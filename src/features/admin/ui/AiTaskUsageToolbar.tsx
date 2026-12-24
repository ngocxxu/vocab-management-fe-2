import type { TAiTaskUsageLabels } from '../services/server/getAiTaskUsageLabels';
import type { TAiUsageFilter } from '@/types/admin';
import Form from 'next/form';
import Link from 'next/link';
import { AI_USAGE_FILTERS } from '@/constants/admin';
import { cn } from '@/libs/utils';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';

const PAGE_PATH = '/admin/ai-usage';
const SEARCH_ID = 'admin-ai-usage-search';

type TAiTaskUsageToolbarProps = Readonly<{
  days: number;
  filter: TAiUsageFilter;
  query: string;
  /** How many tasks each filter matches, for the chip counts. */
  counts: Readonly<Record<TAiUsageFilter, number>>;
  labels: TAiTaskUsageLabels;
}>;

/** A link to the page with the given filter. The window and the search text stay in the URL. */
function buildFilterHref(days: number, filter: TAiUsageFilter, query: string): string {
  const params = new URLSearchParams({ days: String(days), status: filter });
  if (query !== '') {
    params.set('q', query);
  }

  return `${PAGE_PATH}?${params.toString()}`;
}

/** The filter chips and the search box. Both live in the URL, so a filtered view can be shared and reloads keep it. */
export function AiTaskUsageToolbar({ days, filter, query, counts, labels }: TAiTaskUsageToolbarProps) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-wrap gap-2">
        {AI_USAGE_FILTERS.map((option) => {
          const isActive = option === filter;

          return (
            <Link
              key={option}
              href={buildFilterHref(days, option, query)}
              prefetch={false}
              scroll={false}
              aria-current={isActive ? 'true' : undefined}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
                isActive ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground',
              )}
            >
              {labels.filterLabel(option, counts[option])}
            </Link>
          );
        })}
      </div>
      <Form action={PAGE_PATH} scroll={false} role="search" className="flex items-center gap-2">
        <input type="hidden" name="days" value={days} />
        <input type="hidden" name="status" value={filter} />
        <Label htmlFor={SEARCH_ID} className="sr-only">{labels.searchLabel}</Label>
        <Input
          id={SEARCH_ID}
          name="q"
          type="search"
          defaultValue={query}
          placeholder={labels.searchPlaceholder}
          className="w-full md:w-80"
        />
      </Form>
    </div>
  );
}
