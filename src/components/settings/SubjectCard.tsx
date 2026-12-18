'use client';

import type { SubjectCardProps } from '@/types/subject';
import { AltArrowDown, AltArrowUp, Pen, TrashBin2 } from '@solar-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';
import React from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { formatCreatedDate, getSubjectColor, getSubjectInitials } from '@/utils/subject';

/**
 * Phone version of one subject row (below md). Same data and actions as the table row.
 * Drag reorder is desktop only; on phone the up and down buttons move the subject by one place.
 */
export const SubjectCard: React.FC<SubjectCardProps> = ({
  subject,
  index,
  canMoveUp,
  canMoveDown,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
}) => {
  const t = useTranslations('subjects');
  const locale = useLocale();

  return (
    <li className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[15px] font-bold ${getSubjectColor(index)}`}
          >
            {getSubjectInitials(subject.name)}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-foreground max-md:text-[17px]">{subject.name}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground max-md:text-[12px]">
              {t('list.cardMeta', {
                count: subject.vocabCount ?? 0,
                date: formatCreatedDate(subject.createdAt, locale),
              })}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="outline"
            className="relative h-8 w-8 p-0 before:absolute before:-inset-1.5 before:content-['']"
            disabled={!canMoveUp}
            onClick={onMoveUp}
            aria-label={t('list.moveUpAria')}
          >
            <AltArrowUp size={16} weight="BoldDuotone" />
          </Button>
          <Button
            variant="outline"
            className="relative h-8 w-8 p-0 before:absolute before:-inset-1.5 before:content-['']"
            disabled={!canMoveDown}
            onClick={onMoveDown}
            aria-label={t('list.moveDownAria')}
          >
            <AltArrowDown size={16} weight="BoldDuotone" />
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-2.5 max-md:pt-1.5">
        <span className="text-[13px] font-medium text-muted-foreground">{t('list.orderLabel', { order: subject.order })}</span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            className="h-11 w-11 p-0 max-md:rounded-lg max-md:hover:bg-accent"
            onClick={() => onEdit(subject)}
            aria-label={t('table.editAria')}
          >
            <Pen size={16} weight="BoldDuotone" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                className="h-11 w-11 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive max-md:rounded-lg"
                aria-label={t('table.deleteAria')}
              >
                <TrashBin2 size={16} weight="BoldDuotone" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t('table.deleteTitle')}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t('table.deleteDescription', { name: subject.name })}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onDelete(subject.id)}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {t('delete')}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </li>
  );
};
