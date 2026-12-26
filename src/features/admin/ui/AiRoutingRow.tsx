'use client';

import type { TAiCatalogKind } from '@/types/admin';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { Button } from '@/components/ui/button';
import { AI_PROVIDERS } from '@/constants/admin';
import { AI_MODEL_MAX_LENGTH } from '@/libs/validations/ai-settings';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { ResponsiveSelect } from '@/shared/ui/responsive-select';
import { useAiModelCatalog } from '../hooks/useAiModelCatalog';
import { getCatalogHint, toCatalogProvider } from '../utils/ai-model-catalog';
import { fromSelectValue, toSelectValue } from '../utils/ai-setting-draft';
import type { TRoutingDraft } from '../utils/ai-routing';

type TAiRoutingRowProps = Readonly<{
  label: string;
  badge: string;
  description: string;
  kind: TAiCatalogKind;
  draft: TRoutingDraft;
  isPending: boolean;
  onChange: (draft: TRoutingDraft) => void;
}>;

/**
 * One capability in Model routing: its provider and model drafts, and a reset to the env default.
 * Nothing is saved here. The card's Save button writes every row at once.
 */
export function AiRoutingRow({ label, badge, description, kind, draft, isPending, onChange }: TAiRoutingRowProps) {
  const t = useTranslations('admin.system.ai');
  const providerId = useId();
  const modelId = useId();
  const listId = useId();
  const hintId = useId();
  const titleId = useId();

  // An empty provider means the env default, so there is no provider to suggest models for.
  const provider = draft.provider === '' ? null : draft.provider;
  const catalogProvider = toCatalogProvider(provider);
  const suggestions = useAiModelCatalog(catalogProvider, kind);
  const hint = provider === null ? null : getCatalogHint(provider, catalogProvider, suggestions.status);
  const isEmpty = draft.provider === '' && draft.model === '';

  return (
    <div role="group" aria-labelledby={titleId} className="grid gap-4 px-5 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,12rem)_minmax(0,1.4fr)_auto] md:items-start">
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h4 id={titleId} className="text-base font-semibold text-foreground">{label}</h4>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{badge}</span>
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={providerId}>{t('routing.provider')}</Label>
        <ResponsiveSelect
          id={providerId}
          value={toSelectValue(draft.provider)}
          options={[
            { value: toSelectValue(''), label: t('envDefault') },
            ...AI_PROVIDERS.map(value => ({ value, label: t(`providers.${value}`) })),
          ]}
          title={t('routing.provider')}
          triggerClassName="w-full"
          disabled={isPending}
          onValueChange={value => onChange({ provider: fromSelectValue(value), model: draft.model })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={modelId}>{t('routing.model')}</Label>
        <Input
          id={modelId}
          list={listId}
          value={draft.model}
          placeholder={t('envDefault')}
          maxLength={AI_MODEL_MAX_LENGTH}
          disabled={isPending}
          aria-describedby={hint ? hintId : undefined}
          onChange={event => onChange({ provider: draft.provider, model: event.target.value })}
        />
        <datalist id={listId}>
          {suggestions.models.map(model => (
            <option key={model.id} value={model.id}>{model.name}</option>
          ))}
        </datalist>
        {hint && <p id={hintId} className="text-xs text-muted-foreground">{t(`modelList.${hint}`)}</p>}
      </div>

      <Button type="button" variant="ghost" size="sm" disabled={isPending || isEmpty} onClick={() => onChange({ provider: '', model: '' })}>
        {t('routing.resetRow')}
      </Button>
    </div>
  );
}
