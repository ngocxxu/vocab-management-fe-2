'use client';

import type { TSrsDefaults, TSrsQuestionType, TSrsSettings } from '@/types/srs-settings';
import React, { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { updateSrsSettings } from '@/actions/srs-settings';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ResponsiveSelect } from '@/components/ui/responsive-select';
import { Slider } from '@/components/ui/slider';
import { FSRS_QUESTION_TYPE_OPTIONS } from '@/constants/vocab-trainer';
import DirectionRadioGroup from '@/components/vocab-trainer/DirectionRadioGroup';
import SeparateCardsSwitch from '@/components/vocab-trainer/SeparateCardsSwitch';
import type { TDirectionChoice } from '@/utils/fsrs-directions';
import { choiceFromDirections, directionsFromChoice, isSeparateCards } from '@/utils/fsrs-directions';
import { toDisplayMessage } from '@/i18n/validation';
import { formatRecallPerTen, SRS_MAX_RETENTION, SRS_MIN_RETENTION, srsSettingsFormSchema } from '@/libs/validations/srs-settings';
import { SettingRow, SettingsGroup, SettingsSection } from './SettingsSection';

type SrsDefaultsSectionProps = {
  settings: TSrsSettings;
  /** Lets the page mark the Spaced repetition tab while there are unsaved changes. */
  onDirtyChange?: (isDirty: boolean) => void;
};

const PERCENT = 100;

function listTimezones(current: string): string[] {
  const supported = (Intl as unknown as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf?.('timeZone') ?? [];

  return supported.includes(current) || current === '' ? supported : [current, ...supported];
}

// The browser timezone never changes while the page is open, so there is nothing to subscribe to.
const subscribeToNothing = (): (() => void) => () => undefined;
const readBrowserTimezone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;
// On the server there is no browser timezone: the snapshot is empty there, so the first render matches the server's.
const readServerTimezone = (): string => '';

export const SrsDefaultsSection: React.FC<SrsDefaultsSectionProps> = ({ settings, onDirtyChange }) => {
  const t = useTranslations();
  const tSrs = useTranslations('settings.srs');
  const tTrainer = useTranslations('trainer.settings');
  const tErrors = useTranslations('errors');
  const [saved, setSaved] = useState(settings);
  const [defaults, setDefaults] = useState<TSrsDefaults>(settings.defaults);
  // null until the user picks one: until then the timezone is the saved one, or the browser's the first time.
  const [chosenTimezone, setChosenTimezone] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const browserTimezone = useSyncExternalStore(subscribeToNothing, readBrowserTimezone, readServerTimezone);
  const timezone = chosenTimezone ?? saved.timezone ?? browserTimezone;
  const isTimezoneFromBrowser = chosenTimezone === null && saved.timezone === null && browserTimezone !== '';

  const timezones = useMemo(() => listTimezones(timezone), [timezone]);
  const parsed = srsSettingsFormSchema.safeParse({ ...defaults, timezone });
  const isDirty = JSON.stringify(defaults) !== JSON.stringify(saved.defaults) || (timezone !== '' && timezone !== saved.timezone);
  const retentionPercent = Math.round(defaults.desiredRetention * PERCENT);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  // Radix reports '' when the value it is given is not an option yet (the first render, before the browser timezone is read).
  const handleTimezoneChange = (value: string) => {
    if (value !== '') {
      setChosenTimezone(value);
    }
  };

  // Same one-choice picker as the trainer forms. The stored value is still the list of directions.
  const choice = choiceFromDirections(defaults.directions);
  const separateCards = isSeparateCards(defaults.directions);
  const directionOptions = [
    { value: 'sourceToTarget' as const, title: tTrainer('directionSourceToTarget'), example: 'apple → quả táo', help: tTrainer('directionSourceToTargetHelp') },
    { value: 'targetToSource' as const, title: tTrainer('directionTargetToSource'), example: 'quả táo → apple', help: tTrainer('directionTargetToSourceHelp') },
    { value: 'mixed' as const, title: tTrainer('directionMixed'), example: 'apple ⇄ quả táo', help: tTrainer('directionMixedHelp') },
  ];

  const pickChoice = (next: TDirectionChoice) => {
    if (next !== choice) {
      setDefaults({ ...defaults, directions: directionsFromChoice(next, false) });
    }
  };

  const setSeparateCards = (on: boolean) => {
    setDefaults({ ...defaults, directions: directionsFromChoice('mixed', on) });
  };

  const discardChanges = () => {
    setDefaults(saved.defaults);
    setChosenTimezone(null);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!parsed.success) {
      toast.error(toDisplayMessage(parsed.error.issues[0]?.message ?? 'validation.checkValues', t));
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateSrsSettings({ defaults, timezone });
      setSaved(result);
      setDefaults(result.defaults);
      setChosenTimezone(null);
      toast.success(tSrs('savedToast'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : tErrors('saveSpacedRepetitionSettings'));
    } finally {
      setIsSaving(false);
    }
  };

  // Shown only while there are unsaved changes; it stays at the bottom of the section while the page scrolls.
  const saveBar = isDirty
    ? (
        <div className="sticky bottom-4 z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 shadow-lg">
          <div>
            <p className={parsed.success ? 'text-sm text-foreground' : 'text-sm text-destructive'}>
              {parsed.success ? tSrs('unsaved') : toDisplayMessage(parsed.error.issues[0]?.message ?? 'validation.checkValues', t)}
            </p>
            {parsed.success && (
              <p className="text-xs text-muted-foreground">{tSrs('saveFootnote')}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={discardChanges} disabled={isSaving}>
              {tSrs('discard')}
            </Button>
            <Button type="submit" disabled={isSaving || !parsed.success}>
              {isSaving ? tSrs('saving') : tSrs('save')}
            </Button>
          </div>
        </div>
      )
    : null;

  return (
    <form onSubmit={handleSave}>
      <SettingsSection
        id="spaced-repetition"
        title={tSrs('title')}
        description={tSrs('description')}
        footer={saveBar}
      >
        <SettingsGroup
          title={tSrs('newTrainersTitle')}
          description={tSrs('newTrainersDescription')}
        >
          <SettingRow
            label={tSrs('targetRecall')}
            htmlFor="srs-retention"
            description={tSrs('recallSentence', { percent: retentionPercent, recall: formatRecallPerTen(defaults.desiredRetention) })}
          >
            <div className="space-y-2">
              <p className="text-right text-sm font-semibold text-foreground">
                {retentionPercent}
                %
              </p>
              <Slider
                id="srs-retention"
                min={Math.round(SRS_MIN_RETENTION * PERCENT)}
                max={Math.round(SRS_MAX_RETENTION * PERCENT)}
                step={1}
                value={[retentionPercent]}
                onValueChange={([value]) => setDefaults({ ...defaults, desiredRetention: (value ?? retentionPercent) / PERCENT })}
                aria-label={tSrs('targetRecall')}
              />
            </div>
          </SettingRow>

          <SettingRow
            label={tTrainer('directions')}
            description={tSrs('directionsDescription')}
          >
            <DirectionRadioGroup
              label={tTrainer('directions')}
              options={directionOptions}
              value={choice}
              onChange={pickChoice}
            />
            {choice === 'mixed' && (
              <SeparateCardsSwitch
                label={tTrainer('separateCards')}
                helpText={tTrainer('separateCardsHelp')}
                checked={separateCards}
                onCheckedChange={setSeparateCards}
              />
            )}
          </SettingRow>

          <SettingRow label={tSrs('questionType')} htmlFor="srs-question-type">
            <ResponsiveSelect
              id="srs-question-type"
              value={defaults.questionType}
              onValueChange={value => setDefaults({ ...defaults, questionType: value as TSrsQuestionType })}
              triggerClassName="w-full"
              options={FSRS_QUESTION_TYPE_OPTIONS.map(option => ({ value: option.value, label: t(option.labelKey) }))}
            />
          </SettingRow>

          <SettingRow
            label={tSrs('emailReminders')}
            description={tSrs('emailRemindersDescription')}
          >
            <div className="flex items-start gap-2">
              <Checkbox
                id="srs-reminder"
                checked={defaults.reminderEnabled}
                onCheckedChange={checked => setDefaults({ ...defaults, reminderEnabled: checked === true })}
              />
              <Label htmlFor="srs-reminder" className="font-normal">{tSrs('emailReminderLabel')}</Label>
            </div>
          </SettingRow>
        </SettingsGroup>

        <SettingsGroup
          title={tSrs('allTrainersTitle')}
          description={tSrs('allTrainersDescription')}
        >
          <SettingRow
            label={tSrs('timezone')}
            htmlFor="srs-timezone"
            description={(
              <>
                {tSrs('timezoneHint')}
                {isTimezoneFromBrowser && tSrs('timezoneDetected')}
              </>
            )}
          >
            <ResponsiveSelect
              id="srs-timezone"
              value={timezone}
              onValueChange={handleTimezoneChange}
              placeholder={tSrs('selectTimezone')}
              triggerClassName="w-full"
              options={timezones.map(zone => ({ value: zone, label: zone }))}
            />
          </SettingRow>
        </SettingsGroup>
      </SettingsSection>
    </form>
  );
};
