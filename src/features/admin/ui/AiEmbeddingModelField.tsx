'use client';

import type { TAdminEmbeddingStatus, TAdminEmbeddingStatusResult } from '@/types/admin';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Button } from '@/shared/ui/button';
import { Label } from '@/shared/ui/label';
import { ResponsiveSelect } from '@/shared/ui/responsive-select';
import { useAdminSystemActions } from '../hooks/useAdminSystemActions';
import { useEmbeddingStatus } from '../hooks/useEmbeddingStatus';

type TAiEmbeddingModelFieldProps = Readonly<{
  embedding: TAdminEmbeddingStatusResult;
}>;

type TEmbeddingModelCardProps = Readonly<{
  initial: TAdminEmbeddingStatus;
}>;

/** The embedding model card: the model search uses, the model being built, and the build progress. */
export function AiEmbeddingModelField({ embedding }: TAiEmbeddingModelFieldProps) {
  const t = useTranslations('admin.system.embedding');

  if (embedding.status === 'error') {
    return <p role="alert" className="text-sm text-foreground">{t('loadError')}</p>;
  }

  return <EmbeddingModelCard initial={embedding.embedding} />;
}

function EmbeddingModelCard({ initial }: TEmbeddingModelCardProps) {
  const t = useTranslations('admin.system.embedding');
  const status = useEmbeddingStatus(initial);
  const { isPending, saveEmbeddingTarget } = useAdminSystemActions();
  // The key the admin picked, or null to show the current target. Cleared once the pick is saved or cancelled.
  const [draft, setDraft] = useState<string | null>(null);
  const [confirmKey, setConfirmKey] = useState<string | null>(null);

  const selectedKey = draft ?? status.target.key;
  const pickingServing = selectedKey === status.serving.key;
  const canSwitch = selectedKey !== status.target.key && !pickingServing;
  const confirmModel = status.models.find(model => model.key === confirmKey);
  const progress = status.progress;
  const done = progress ? progress.total - progress.pending : 0;

  // Provider first, then the model. The model list only shows models of the chosen provider.
  const selectedModel = status.models.find(model => model.key === selectedKey);
  const providerOptions = Array.from(new Set(status.models.map(model => model.provider))).map(provider => ({ value: provider, label: provider }));
  const modelOptions = status.models
    .filter(model => model.provider === selectedModel?.provider)
    .map(model => ({
      value: model.key,
      label: t('modelDims', { model: model.model, dimensions: model.dimensions }),
    }));

  // A dropdown with one choice stays visible but disabled, so the admin sees what is in use.
  const providerDisabled = isPending || providerOptions.length <= 1;
  const modelDisabled = isPending || modelOptions.length <= 1;

  // Picking a provider selects its first model, so the pair always matches one registry entry.
  const handleProviderChange = (provider: string): void => {
    const first = status.models.find(model => model.provider === provider);
    if (first) {
      setDraft(first.key);
    }
  };

  const handleConfirm = (): void => {
    if (confirmKey !== null) {
      saveEmbeddingTarget(confirmKey, false);
    }
    setConfirmKey(null);
    setDraft(null);
  };

  // Picking the serving model as the target stops the build. Search already uses that model, so nothing else changes.
  const handleCancelBuild = (): void => {
    saveEmbeddingTarget(status.serving.key, true);
    setDraft(null);
  };

  return (
    <section aria-labelledby="admin-embedding-title" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-1">
        <h3 id="admin-embedding-title" className="text-base font-semibold text-foreground">{t('title')}</h3>
        <p className="text-sm text-muted-foreground">{t('description')}</p>
      </div>

      <dl className="flex flex-wrap gap-x-2 text-sm">
        <dt className="text-muted-foreground">{t('serving')}</dt>
        <dd className="font-medium text-foreground">{t('modelDims', { model: status.serving.model, dimensions: status.serving.dimensions })}</dd>
      </dl>

      {progress && status.isBuilding && (
        <div className="flex flex-col gap-2">
          <progress className="h-2 w-full" value={done} max={progress.total} aria-label={t('title')} />
          <p className="text-sm text-foreground">{t('building', { done, total: progress.total })}</p>
          {progress.failing > 0 && <p role="status" className="text-sm text-destructive">{t('failing', { count: progress.failing })}</p>}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="admin-embedding-provider">{t('provider')}</Label>
          <ResponsiveSelect
            id="admin-embedding-provider"
            value={selectedModel?.provider ?? ''}
            options={providerOptions}
            title={t('provider')}
            triggerClassName="w-full sm:w-48"
            disabled={providerDisabled}
            onValueChange={handleProviderChange}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="admin-embedding-model">{t('model')}</Label>
          <ResponsiveSelect
            id="admin-embedding-model"
            value={selectedKey}
            options={modelOptions}
            title={t('model')}
            triggerClassName="w-full sm:w-72"
            disabled={modelDisabled}
            onValueChange={setDraft}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {canSwitch && (
            <Button type="button" disabled={isPending} onClick={() => setConfirmKey(selectedKey)}>{t('switch')}</Button>
          )}
          {status.isBuilding && (
            <Button type="button" variant="outline" disabled={isPending} onClick={handleCancelBuild}>{t('cancel')}</Button>
          )}
        </div>
      </div>

      {!status.isBuilding && <p className="text-sm text-muted-foreground">{t('upToDate')}</p>}

      <AlertDialog
        open={confirmKey !== null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmKey(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirm.title')}</AlertDialogTitle>
            <AlertDialogDescription>{t('confirm.description', { model: confirmModel?.model ?? '' })}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>{t('confirm.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={isPending}
              onClick={(event) => {
                // Keep the dialog open until the save finishes; handleConfirm closes it.
                event.preventDefault();
                handleConfirm();
              }}
            >
              {t('confirm.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
