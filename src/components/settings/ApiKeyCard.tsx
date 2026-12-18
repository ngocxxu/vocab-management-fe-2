'use client';

import type { ApiKeyCardProps } from '@/types/api-key';
import { TrashBin2 } from '@solar-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';
import React from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getFolderLabel, SCOPE_LABEL_KEYS } from '@/components/settings/api-key-labels';
import { formatCreatedDate } from '@/utils/subject';

/**
 * Phone version of one API key row (below md). Same data and delete action as the table row.
 * Shows only the key prefix, never the full key.
 */
export const ApiKeyCard: React.FC<ApiKeyCardProps> = ({ apiKey, onDelete }) => {
  const t = useTranslations('settings.apiKeys');
  const locale = useLocale();

  return (
    <li className="rounded-xl border border-border bg-card p-4">
      <div className="min-w-0">
        <div className="font-semibold break-words text-foreground">{apiKey.name}</div>
        <div className="font-mono text-sm break-all text-muted-foreground">{apiKey.keyPrefix}</div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1">
        {apiKey.scopes.map(scope => (
          <Badge key={scope} variant="secondary" className="font-normal">
            {SCOPE_LABEL_KEYS[scope] ? t(SCOPE_LABEL_KEYS[scope]) : scope}
          </Badge>
        ))}
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <dt className="text-[13px] text-muted-foreground">{t('colFolder')}</dt>
        <dd className="min-w-0 break-words text-foreground">{getFolderLabel(apiKey)}</dd>
        <dt className="text-[13px] text-muted-foreground">{t('colCreated')}</dt>
        <dd className="text-foreground">{formatCreatedDate(apiKey.createdAt, locale)}</dd>
        <dt className="text-[13px] text-muted-foreground">{t('colLastUsed')}</dt>
        <dd className="text-foreground">
          {apiKey.lastUsedAt ? formatCreatedDate(apiKey.lastUsedAt, locale) : t('never')}
        </dd>
      </dl>

      <div className="mt-3 flex justify-end border-t border-border pt-3">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              className="h-11 w-11 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
              aria-label={t('deleteLabel')}
            >
              <TrashBin2 size={16} weight="BoldDuotone" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('deleteTitle')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('deleteDescription', { name: apiKey.name })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => onDelete(apiKey.id)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {t('delete')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </li>
  );
};
