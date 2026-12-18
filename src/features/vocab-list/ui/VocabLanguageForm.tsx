'use client';

import type { VocabLanguageFormProps } from '@/types/vocab-list';
import React from 'react';
import { useTranslations } from 'next-intl';
import { useFormContext } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/ui/form';
import { Input } from '@/shared/ui/input';
import { ResponsiveSelect } from '@/shared/ui/responsive-select';
import type { TResponsiveSelectOption } from '@/shared/ui/responsive-select';
import type { TLanguage } from '@/types';
import WordRelationsSection from './WordRelationsSection';

const VocabLanguageForm: React.FC<VocabLanguageFormProps> = ({
  initialLanguagesData,
  relationDrafts,
  relationInputValue,
  relationPendingFlags,
  editingRelationId,
  relationAutocompleteItems,
  relationAutocompleteLoading,
  editMode = false,
  onRelationInputChange,
  onRelationFlagToggle,
  onAddFreeTextRelation,
  onAddLinkedRelation,
  onOpenRelationEditor,
  onUpdateRelationFlags,
  onRemoveRelation,
  hasInvalidRelationDrafts,
}) => {
  const t = useTranslations('vocabList.languageForm');
  const form = useFormContext();
  const languages = initialLanguagesData?.items || [];
  const isLoading = false;
  const isError = false;

  const sourceLanguageCode = form.watch('sourceLanguageCode');
  const targetLanguageCode = form.watch('targetLanguageCode');

  const buildLanguageOptions = (excludedCode: string | undefined): TResponsiveSelectOption[] => {
    if (isLoading) {
      return [{ value: 'loading', label: t('loadingLanguages'), disabled: true }];
    }
    if (isError) {
      return [{ value: 'error', label: t('errorLoadingLanguages'), disabled: true }];
    }
    return languages
      .filter(language => language.code !== excludedCode)
      .map((language: TLanguage) => ({ value: language.code, label: language.name }));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          control={form.control}
          name="sourceLanguageCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('source')}</FormLabel>
              <FormControl>
                <ResponsiveSelect
                  onValueChange={(value) => {
                    field.onChange(value);
                    form.clearErrors('sourceLanguageCode');
                    if (value === targetLanguageCode) {
                      form.setValue('targetLanguageCode', '');
                    }
                  }}
                  disabled
                  value={field.value}
                  options={buildLanguageOptions(targetLanguageCode)}
                  placeholder={t('selectLanguage')}
                  triggerClassName="mt-1 w-full"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="targetLanguageCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('target')}</FormLabel>
              <FormControl>
                <ResponsiveSelect
                  onValueChange={(value) => {
                    field.onChange(value);
                    form.clearErrors('targetLanguageCode');
                    if (value === sourceLanguageCode) {
                      form.setValue('sourceLanguageCode', '');
                    }
                  }}
                  disabled={true}
                  value={field.value}
                  options={buildLanguageOptions(sourceLanguageCode)}
                  placeholder={t('selectLanguage')}
                  triggerClassName="mt-1 w-full"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="textSource"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('textSource')}</FormLabel>
            <FormControl>
              <Input type="text" placeholder={t('enterSourceText')} className="mt-1 w-full" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <WordRelationsSection
        relationDrafts={relationDrafts}
        relationInputValue={relationInputValue}
        relationPendingFlags={relationPendingFlags}
        editingRelationId={editingRelationId}
        relationAutocompleteItems={relationAutocompleteItems}
        relationAutocompleteLoading={relationAutocompleteLoading}
        editMode={editMode}
        onRelationInputChange={onRelationInputChange}
        onRelationFlagToggle={onRelationFlagToggle}
        onAddFreeTextRelation={onAddFreeTextRelation}
        onAddLinkedRelation={onAddLinkedRelation}
        onOpenRelationEditor={onOpenRelationEditor}
        onUpdateRelationFlags={onUpdateRelationFlags}
        onRemoveRelation={onRemoveRelation}
        hasInvalidRelationDrafts={hasInvalidRelationDrafts}
      />
    </div>
  );
};

export default VocabLanguageForm;
