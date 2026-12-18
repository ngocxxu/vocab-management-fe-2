'use client';

import type { VocabListHeaderProps } from '@/types/vocab-list';
import { AddCircle, Folder, Upload } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import React from 'react';
import { PremiumFeatureGate } from '@/components/premium';
import { getLanguageName } from '@/shared/utils/language';
import { Button } from '@/shared/ui/button';
import { Skeleton } from '@/shared/ui/skeleton';
import DownloadTemplateButton from './DownloadTemplateButton';
import ExportExcelButton from './ExportExcelButton';
import VocabListFilter from './VocabListFilter';

const VocabListHeader: React.FC<VocabListHeaderProps> = ({
  totalCount,
  onAddVocab,
  onImportExcel,
  sourceLanguageCode,
  targetLanguageCode,
  languageFolder,
  isFolderLoading,
  subjects,
  isSubjectsLoading,
  selectedSubjectIds,
  onSubjectFilterChange,
  onClearFilters,
  hasActiveFilters,
  queryParams,
  userRole,
}) => {
  const t = useTranslations('vocabList.header');

  return (
    <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
      <div className="space-y-3 max-md:space-y-2">
        <div className="flex items-center space-x-3 max-md:justify-between max-md:gap-2 max-md:space-x-0">
          <div className="flex min-w-0 items-center space-x-3 max-md:space-x-2.5">
            <h1 className="text-3xl font-bold text-foreground max-md:text-[26px]">{t('title')}</h1>
            <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 text-sm font-medium text-accent-foreground max-md:bg-muted max-md:text-[13px] max-md:font-semibold max-md:text-muted-foreground">
              {t('total', { count: totalCount })}
            </span>
          </div>

          <p className="inline-flex shrink-0 items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-medium text-primary max-md:bg-accent max-md:text-[13px] max-md:font-semibold">
            {getLanguageName(sourceLanguageCode)}
            {' '}
            →
            {getLanguageName(targetLanguageCode)}
          </p>
        </div>

        {isFolderLoading
          ? (
              <div className="flex items-center space-x-2">
                <Skeleton className="h-4 w-4 rounded" />
                <Skeleton className="h-5 w-32" />
              </div>
            )
          : languageFolder
            ? (
                <div className="flex items-center space-x-2">
                  <div
                    className="h-4 w-4 rounded-full border-2 border-card shadow-sm"
                    style={{ backgroundColor: languageFolder.folderColor }}
                  />
                  <div className="flex items-center space-x-2">
                    <Folder size={16} weight="BoldDuotone" className="text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">{languageFolder.name}</span>
                  </div>
                </div>
              )
            : null}

        <p className="text-muted-foreground max-md:text-[13px] max-md:leading-relaxed">{t('trackProgress')}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 max-md:w-full max-md:flex-nowrap sm:gap-3">
        {/* Phone: the filter sits in the search row (see VocabList), so it is hidden here. */}
        <div className="hidden md:contents">
          <VocabListFilter
            subjects={subjects}
            isSubjectsLoading={isSubjectsLoading}
            selectedSubjectIds={selectedSubjectIds}
            onSubjectFilterChange={onSubjectFilterChange}
            onClearFilters={onClearFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </div>

        <DownloadTemplateButton />
        {/* Phone: upload then download, so export moves after import (Stitch order). */}
        <div className="max-md:order-last">
          <ExportExcelButton queryParams={queryParams} />
        </div>
        <PremiumFeatureGate
          userRole={userRole}
          featureName={t('importFeature')}
          onClick={onImportExcel}
          variant="outline"
          className="h-10 bg-card/80 backdrop-blur-sm max-md:h-11 max-md:w-11 max-md:px-0"
        >
          <Upload size={16} weight="BoldDuotone" className="mr-2 max-md:mr-0" />
          {/* Phone: icon only, but the text stays as the accessible name. */}
          <span className="sr-only sm:not-sr-only">{t('importExcel')}</span>
        </PremiumFeatureGate>
        <Button
          onClick={onAddVocab}
          className="h-10 bg-primary text-primary-foreground shadow-lg hover:opacity-90 max-md:order-first max-md:h-11 max-md:min-w-0 max-md:flex-1"
        >
          <AddCircle size={16} weight="BoldDuotone" className="mr-2" />
          {t('addVocab')}
        </Button>
      </div>
    </div>
  );
};

export default VocabListHeader;
