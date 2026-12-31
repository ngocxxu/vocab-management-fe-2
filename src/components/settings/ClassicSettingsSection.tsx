'use client';

import type { TClassicSettings } from '@/types/classic-settings';
import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { updateClassicSettings } from '@/actions/classic-settings';
import { Button } from '@/components/ui/button';
import DirectionRadioGroup from '@/components/vocab-trainer/DirectionRadioGroup';
import { EFillInBlankDirection } from '@/enum/classic-settings';
import { toDisplayMessage } from '@/i18n/validation';
import { classicSettingsFormSchema } from '@/libs/validations/classic-settings';
import { SettingRow, SettingsSection } from './SettingsSection';

type ClassicSettingsSectionProps = {
  settings: TClassicSettings;
};

// labelKey and hintKey are translation keys under `settings.classic`.
const DIRECTION_OPTIONS: { value: EFillInBlankDirection; labelKey: string; hintKey: string }[] = [
  { value: EFillInBlankDirection.SOURCE_TO_TARGET, labelKey: 'options.sourceToTarget.label', hintKey: 'options.sourceToTarget.hint' },
  { value: EFillInBlankDirection.TARGET_TO_SOURCE, labelKey: 'options.targetToSource.label', hintKey: 'options.targetToSource.hint' },
  { value: EFillInBlankDirection.MIXED, labelKey: 'options.mixed.label', hintKey: 'options.mixed.hint' },
];

const EXAMPLES: Record<EFillInBlankDirection, string> = {
  [EFillInBlankDirection.SOURCE_TO_TARGET]: 'apple → quả táo',
  [EFillInBlankDirection.TARGET_TO_SOURCE]: 'quả táo → apple',
  [EFillInBlankDirection.MIXED]: 'apple ⇄ quả táo',
};

export const ClassicSettingsSection: React.FC<ClassicSettingsSectionProps> = ({ settings }) => {
  const t = useTranslations('settings.classic');
  const tRoot = useTranslations();
  const tErrors = useTranslations('errors');
  const [saved, setSaved] = useState(settings);
  const [direction, setDirection] = useState(settings.direction);
  const [isSaving, setIsSaving] = useState(false);

  const isDirty = direction !== saved.direction;
  // Same radio row as the trainer form, so the copy and layout match.
  const directionOptions = DIRECTION_OPTIONS.map(option => ({
    value: option.value,
    title: t(option.labelKey),
    help: t(option.hintKey),
    example: EXAMPLES[option.value],
  }));

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = classicSettingsFormSchema.safeParse({ direction });
    if (!parsed.success) {
      toast.error(toDisplayMessage(parsed.error.issues[0]?.message ?? 'validation.checkValues', tRoot));
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateClassicSettings({ direction: parsed.data.direction });
      setSaved(result);
      setDirection(result.direction);
      toast.success(t('savedToast'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : tErrors('saveClassicSettings'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SettingsSection id="classic-settings" title={t('title')} description={t('description')}>
      <form onSubmit={handleSave}>
        <SettingRow label={t('directionLabel')}>
          <DirectionRadioGroup
            label={t('directionLabel')}
            options={directionOptions}
            value={direction}
            onChange={setDirection}
          />
        </SettingRow>
        <div className="mt-4 flex justify-end">
          <Button type="submit" disabled={!isDirty || isSaving}>{t('save')}</Button>
        </div>
      </form>
    </SettingsSection>
  );
};
