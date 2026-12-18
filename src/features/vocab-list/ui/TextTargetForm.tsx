'use client';

import type { TextTargetFormProps, WordTypeItem } from '@/types/vocab-list';
import React from 'react';
import { useTranslations } from 'next-intl';
import { useFormContext } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/shared/ui/form';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { ResponsiveSelect } from '@/shared/ui/responsive-select';
import type { TResponsiveSelectOption } from '@/shared/ui/responsive-select';
import { Textarea } from '@/shared/ui/textarea';
import ExamplesSection from './ExamplesSection';
import SubjectsSection from './SubjectsSection';

const TextTargetForm: React.FC<TextTargetFormProps> = ({
  targetIndex,
  target,
  wordTypes,
  isLoading,
  isError,
  subjects,
  subjectsLoading,
  subjectsError,
  targetLanguageCode,
  onInputChange,
  onExampleChange,
  onAddExample,
  onRemoveExample,
}) => {
  const t = useTranslations('vocabList.textTargetForm');
  const form = useFormContext();

  const wordTypeOptions: TResponsiveSelectOption[] = isLoading
    ? [{ value: 'loading', label: t('loadingWordTypes'), disabled: true }]
    : isError
      ? [{ value: 'error', label: t('errorLoadingWordTypes'), disabled: true }]
      : [
          { value: '__none__', label: t('none') },
          ...wordTypes.map((wordType: WordTypeItem) => ({ value: wordType.id, label: wordType.name })),
        ];

  return (
    <div className="space-y-6">
      <section>
        <div className="space-y-4">
          <FormField
            control={form.control}
            name={`textTargets.${targetIndex}.textTarget`}
            render={() => (
              <FormItem>
                <Label htmlFor={`textTarget-${targetIndex}`}>{t('targetText')}</Label>
                <FormControl>
                  <Input
                    id={`textTarget-${targetIndex}`}
                    placeholder={t('targetTextPlaceholder')}
                    value={target.textTarget}
                    onChange={e => onInputChange('textTarget', e.target.value, targetIndex)}
                    className="mt-1 w-full"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor={`wordType-${targetIndex}`}>{t('wordType')}</Label>
              <ResponsiveSelect
                value={target.wordTypeId || ''}
                onValueChange={(value: string) => onInputChange('wordTypeId', value === '__none__' ? '' : value, targetIndex)}
                options={wordTypeOptions}
                placeholder={t('selectWordType')}
                triggerClassName="mt-1 w-full"
              />
            </div>
            <div>
              <Label htmlFor={`grammar-${targetIndex}`}>{t('grammarNotes')}</Label>
              <Input
                id={`grammar-${targetIndex}`}
                placeholder={t('grammarPlaceholder')}
                value={target.grammar}
                onChange={e => onInputChange('grammar', e.target.value, targetIndex)}
                className="mt-1"
              />
            </div>
          </div>
          <SubjectsSection
            targetId={target.id}
            targetIndex={targetIndex}
            subjectIds={target.subjectIds}
            subjects={subjects}
            subjectsLoading={subjectsLoading}
            subjectsError={subjectsError}
            targetLanguageCode={targetLanguageCode}
            textTarget={target.textTarget}
          />
        </div>
      </section>

      <section>
        <div className="mb-3 border-b pb-2">
          <h4 className="text-sm font-medium">{t('explanationUsage')}</h4>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor={`explanationSource-${targetIndex}`} className="text-xs tracking-wide uppercase">
              {t('explanationSource')}
            </Label>
            <Textarea
              id={`explanationSource-${targetIndex}`}
              placeholder={t('explanationSourcePlaceholder')}
              value={target.explanationSource}
              onChange={e => onInputChange('explanationSource', e.target.value, targetIndex)}
              className="mt-1"
              rows={2}
            />
          </div>
          <div>
            <Label htmlFor={`explanationTarget-${targetIndex}`} className="text-xs tracking-wide uppercase">
              {t('explanationTarget')}
            </Label>
            <Textarea
              id={`explanationTarget-${targetIndex}`}
              placeholder={t('explanationTargetPlaceholder')}
              value={target.explanationTarget}
              onChange={e => onInputChange('explanationTarget', e.target.value, targetIndex)}
              className="mt-1"
              rows={2}
            />
          </div>
        </div>
      </section>

      <section>
        <ExamplesSection
          targetIndex={targetIndex}
          examples={target.vocabExamples}
          onExampleChange={onExampleChange}
          onAddExample={onAddExample}
          onRemoveExample={onRemoveExample}
        />
      </section>
    </div>
  );
};

export default TextTargetForm;
