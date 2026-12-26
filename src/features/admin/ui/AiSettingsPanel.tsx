'use client';

import type { TAiCatalogKind, TAiSettings, TAiTaskOverride } from '@/types/admin';
import { Diskette } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAdminSystemActions } from '../hooks/useAdminSystemActions';
import { isRoutingDirty, planRoutingSave, toEnvDefaultDrafts, toRoutingDrafts } from '../utils/ai-routing';
import type { TRoutingDraft, TRoutingDrafts, TRoutingRowId } from '../utils/ai-routing';
import { AiRoutingRow } from './AiRoutingRow';

type TAiSettingsPanelProps = Readonly<{
  settings: TAiSettings;
  gradingOverride: TAiTaskOverride | null;
}>;

// Row order and the model list each row draws its suggestions from. Audio asks for transcription models.
const ROWS: readonly { id: TRoutingRowId; kind: TAiCatalogKind }[] = [
  { id: 'default', kind: 'text' },
  { id: 'chat', kind: 'text' },
  { id: 'audio', kind: 'audio' },
  { id: 'grading', kind: 'text' },
];

/**
 * The Model routing card. Edits stay as drafts until Save writes the changed rows in one request.
 * The parent gives it a key built from the stored values, so the drafts restart from the server after each save.
 */
export function AiSettingsPanel({ settings, gradingOverride }: TAiSettingsPanelProps) {
  const t = useTranslations('admin.system.ai');
  const { isPending, saveAiRouting } = useAdminSystemActions();
  const [drafts, setDrafts] = useState<TRoutingDrafts>(() => toRoutingDrafts(settings, gradingOverride));

  const plan = planRoutingSave(drafts, settings, gradingOverride);
  const isDirty = isRoutingDirty(plan);
  const isSaveDisabled = isPending || !isDirty || plan.isInvalid;
  const isAllEnvDefault = ROWS.every(({ id }) => drafts[id].provider === '' && drafts[id].model === '');

  const setRow = (id: TRoutingRowId, draft: TRoutingDraft): void => {
    setDrafts(current => ({ ...current, [id]: draft }));
  };

  const handleSave = (): void => {
    saveAiRouting(plan.grading === undefined ? { settings: plan.settings } : { settings: plan.settings, grading: plan.grading });
  };

  return (
    <section aria-labelledby="admin-ai-routing-title" className="rounded-xl border border-border bg-card">
      <header className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h3 id="admin-ai-routing-title" className="text-base font-semibold text-foreground">{t('routing.title')}</h3>
          <p className="text-sm text-muted-foreground">{t('routing.description')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={isPending || isAllEnvDefault} onClick={() => setDrafts(toEnvDefaultDrafts())}>
            {t('routing.resetAll')}
          </Button>
          <Button type="button" disabled={isSaveDisabled} onClick={handleSave}>
            <Diskette weight="BoldDuotone" size={16} aria-hidden="true" />
            {isDirty ? t('save') : t('routing.saved')}
          </Button>
        </div>
      </header>

      {plan.isInvalid && <p role="status" className="px-5 pt-3 text-sm text-muted-foreground">{t('routing.incomplete')}</p>}

      <div className="divide-y divide-border">
        {ROWS.map(({ id, kind }) => (
          <AiRoutingRow
            key={id}
            label={t(`routing.rows.${id}.label`)}
            badge={t(`routing.rows.${id}.badge`)}
            description={t(`routing.rows.${id}.description`)}
            kind={kind}
            draft={drafts[id]}
            isPending={isPending}
            onChange={draft => setRow(id, draft)}
          />
        ))}
      </div>
    </section>
  );
}
