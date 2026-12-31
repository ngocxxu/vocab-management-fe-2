'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useFormContext } from 'react-hook-form';
import DirectionRadioGroup from '@/components/vocab-trainer/DirectionRadioGroup';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form';
import { Slider } from '@/shared/ui/slider';
import { EFillInBlankDirection } from '@/enum/classic-settings';
import { EQuestionType } from '@/enum/vocab-trainer';

const SECONDS_PER_MINUTE = 60;

// Same radio row as the FSRS direction picker. The copy comes from settings.classic.
const DIRECTION_OPTIONS = [
  { value: EFillInBlankDirection.SOURCE_TO_TARGET, titleKey: 'options.sourceToTarget.label', hintKey: 'options.sourceToTarget.hint', example: 'apple → quả táo' },
  { value: EFillInBlankDirection.TARGET_TO_SOURCE, titleKey: 'options.targetToSource.label', hintKey: 'options.targetToSource.hint', example: 'quả táo → apple' },
  { value: EFillInBlankDirection.MIXED, titleKey: 'options.mixed.label', hintKey: 'options.mixed.hint', example: 'apple ⇄ quả táo' },
];

/** Shown in the dialog footer for Classic trainers, so both modes summarise the same way. */
export const ClassicCardSummary: React.FC<{ wordCount: number }> = ({ wordCount }) => {
  const t = useTranslations('trainer.classic');
  const form = useFormContext();
  const seconds = form.watch('setCountTime') as number;

  return (
    <p className="text-sm text-muted-foreground">
      {t.rich('cardSummary', {
        count: wordCount,
        time: t('minutes', { count: Math.floor(seconds / SECONDS_PER_MINUTE) }),
        strong: chunks => <span className="font-semibold text-foreground">{chunks}</span>,
      })}
    </p>
  );
};

const ClassicSettingsFields: React.FC = () => {
  const t = useTranslations('trainer.classic');
  const tSettings = useTranslations('settings.classic');
  const form = useFormContext();
  const questionType = form.watch('questionType');
  // Translation audio does not use the direction (the backend never reads it for that type), so the picker is not shown.
  const showDirection = questionType !== EQuestionType.TRANSLATION_AUDIO;
  const directionOptions = DIRECTION_OPTIONS.map(option => ({
    value: option.value,
    title: tSettings(option.titleKey),
    example: option.example,
    help: tSettings(option.hintKey),
  }));

  return (
    <div className="space-y-5">
      {showDirection && (
        <FormField
          control={form.control}
          name="classicDirection"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{tSettings('directionLabel')}</FormLabel>
              <DirectionRadioGroup
                label={tSettings('directionLabel')}
                options={directionOptions}
                value={field.value as EFillInBlankDirection | undefined}
                onChange={field.onChange}
              />
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {t('timedTest')}
      </h3>

      <FormField
        control={form.control}
        name="setCountTime"
        render={({ field }) => (
          <FormItem>
            <div className="flex items-center justify-between gap-3">
              <FormLabel>{t('timeLimit')}</FormLabel>
              <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-sm font-medium text-primary">
                {t('minutes', { count: Math.floor(field.value / SECONDS_PER_MINUTE) })}
              </span>
            </div>
            <FormControl>
              <Slider
                min={60}
                max={1800}
                step={60}
                value={[field.value]}
                onValueChange={(value) => {
                  field.onChange(value[0]);
                  form.clearErrors('setCountTime');
                }}
                aria-label={t('timeLimitAria')}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export default ClassicSettingsFields;
