'use client';

import type { SubjectsPaginationProps } from '@/types/subject';
import { AltArrowLeft, AltArrowRight } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { ResponsiveSelect } from '@/shared/ui/responsive-select';
import { PAGE_SIZE_OPTIONS } from '@/constants/pagination';

export function SubjectsPagination({ currentPage, totalItems, pageSize, onPageChange, onPageSizeChange, pageSizeOptions = PAGE_SIZE_OPTIONS as unknown as number[] }: SubjectsPaginationProps) {
  const t = useTranslations('subjects.pagination');
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);
  const showing = totalItems === 0 ? 0 : end - start + 1;

  return (
    <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
      <div className="flex items-center gap-3">
        <div className="text-[13px] text-muted-foreground">
          {t('showing', { shown: showing, total: totalItems })}
        </div>
        {onPageSizeChange && (
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] text-muted-foreground">{t('rowsPerPage')}</span>
            <ResponsiveSelect
              value={String(pageSize)}
              onValueChange={v => onPageSizeChange(Number(v))}
              triggerClassName="h-7 w-[70px] border-border bg-background text-[13px] max-md:h-11"
              options={pageSizeOptions.map(size => ({
                value: String(size),
                label: <span className="text-[13px]">{size}</span>,
              }))}
            />
          </div>
        )}
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="h-8 gap-1 text-[13px] text-muted-foreground hover:bg-accent hover:text-accent-foreground max-md:h-11"
        >
          <AltArrowLeft size={16} weight="BoldDuotone" />
        </Button>
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          const pageNum = i + 1;
          const isActive = currentPage === pageNum;
          return (
            <Button
              key={pageNum}
              variant={isActive ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onPageChange(pageNum)}
              className={`h-8 w-8 rounded-full p-0 text-[13px] font-medium max-md:h-11 max-md:w-11 ${
                isActive
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              {pageNum}
            </Button>
          );
        })}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="h-8 gap-1 text-[13px] text-muted-foreground hover:bg-accent hover:text-accent-foreground max-md:h-11"
        >
          <AltArrowRight size={16} weight="BoldDuotone" />
        </Button>
      </div>
    </div>
  );
}
