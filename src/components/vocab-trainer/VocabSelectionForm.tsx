'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { VocabFilters } from '@/hooks';
import type { TVocabSelectionFolderArray } from '@/types/vocab-selection';
import type { QuickFilter, VocabSelectionFormProps } from '@/types/vocab-trainer';
import type { TVocab } from '@/types/vocab-list';
import type { TLanguage } from '@/types/language';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useFormContext } from 'react-hook-form';
import { DangerTriangle } from '@solar-icons/react/ssr';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/ui/form';
import { SelectToggle } from '@/components/shared/SelectToggle';
import { DataTableRowCard } from '@/components/shared/DataTableRowCard';
import { getRowCardCell, getRowCardFields } from '@/components/shared/row-card-cells';
import { DataTable } from '@/shared/ui/table';
import { useLocalPagination, useVocabSelection } from '@/hooks';
import { getRandomVocabsForSelection } from '@/actions';
import { cn } from '@/libs/utils';
import { folderMatchesScope, getLastTrainerScope, isAllScope, scopeParam, setLastTrainerScope } from '@/utils/trainer-scope';
import { getMasteryColors, getMasteryDisplay, getMasteryStatus, MASTERY_LABEL_KEYS } from '@/utils/vocab-mastery';
import VocabSelectionFilters from './VocabSelectionFilters';
import VocabSelectionScope from './VocabSelectionScope';

const RANDOM_COUNT_DEFAULT_MAX = 10;
const EMPTY_CACHED_FOLDERS: TVocabSelectionFolderArray = [];
const EMPTY_SELECTED_VOCAB_BY_ID: Record<string, TVocab> = {};

function buildInitialFilters(editMode: boolean, languages: TLanguage[]): VocabFilters {
  if (editMode) {
    return { globalFilter: '', sourceLanguageCode: 'ALL', targetLanguageCode: 'ALL', languageFolderId: 'ALL' };
  }
  const lastScope = getLastTrainerScope();
  const validCodes = new Set(languages.map(l => l.code));
  const sourceLanguageCode = lastScope?.sourceLanguageCode && validCodes.has(lastScope.sourceLanguageCode)
    ? lastScope.sourceLanguageCode
    : 'ALL';
  const targetLanguageCode = lastScope?.targetLanguageCode && validCodes.has(lastScope.targetLanguageCode)
    ? lastScope.targetLanguageCode
    : 'ALL';
  return {
    globalFilter: '',
    sourceLanguageCode,
    targetLanguageCode,
    languageFolderId: 'ALL',
  };
}

const VocabSelectionForm: React.FC<VocabSelectionFormProps> = ({
  selectedIds,
  selectedVocabById = EMPTY_SELECTED_VOCAB_BY_ID,
  open = true,
  cachedLanguageFolders = EMPTY_CACHED_FOLDERS,
  onLanguageFoldersLoaded,
  initialLanguagesData,
  editMode = false,
  wordLimit,
  locked = false,
}) => {
  const t = useTranslations('trainer.selection');
  const tMastery = useTranslations('mastery');
  const form = useFormContext();
  const languages = useMemo(() => initialLanguagesData?.items || [], [initialLanguagesData]);
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [isRandomizing, setIsRandomizing] = useState(false);

  const localPagination = useLocalPagination({ page: 1, pageSize: 5, sortBy: 'updatedAt', sortOrder: 'desc' });

  const { pagination, handlers } = localPagination;

  const [filters, setFilters] = useState<VocabFilters>(() => buildInitialFilters(editMode, languages));
  // Edit mode starts scope at ALL/ALL until derived below; skip fetching with that
  // throwaway scope so we don't fire the query twice (once unscoped, once scoped).
  const [scopeReady, setScopeReady] = useState(() => !editMode || selectedIds.length === 0);

  const scopeDerivedRef = useRef(false);
  useEffect(() => {
    if (!editMode || scopeDerivedRef.current || selectedIds.length === 0) {
      return;
    }
    const vocabs = selectedIds.map(id => selectedVocabById[id]).filter((v): v is TVocab => Boolean(v));
    if (vocabs.length === 0) {
      // Wait for at least one selected vocab to hydrate. Do not require every id to
      // resolve — a deleted vocab would otherwise block derivation forever.
      return;
    }
    scopeDerivedRef.current = true;

    const counts = new Map<string, { sourceLanguageCode: string; targetLanguageCode: string; count: number }>();
    vocabs.forEach((v) => {
      const key = `${v.sourceLanguageCode}::${v.targetLanguageCode}`;
      const entry = counts.get(key);
      if (entry) {
        entry.count += 1;
      } else {
        counts.set(key, { sourceLanguageCode: v.sourceLanguageCode, targetLanguageCode: v.targetLanguageCode, count: 1 });
      }
    });

    let majority: { sourceLanguageCode: string; targetLanguageCode: string; count: number } | undefined;
    counts.forEach((entry) => {
      if (!majority || entry.count > majority.count) {
        majority = entry;
      }
    });

    if (majority) {
      setFilters(prev => ({ ...prev, sourceLanguageCode: majority!.sourceLanguageCode, targetLanguageCode: majority!.targetLanguageCode }));
    }
    setScopeReady(true);
  }, [editMode, selectedIds, selectedVocabById]);

  const { vocabs, languageFolders, totalItems, totalPages, currentPage, isLoading } = useVocabSelection({
    open: open && scopeReady,
    pagination,
    filters,
    quickFilter,
    cachedLanguageFolders,
    onLanguageFoldersLoaded,
  });

  // The default count follows the words in scope (at most 10). A count the user picked holds only while the scope
  // is the same: when the number of words changes, the default comes back.
  const [countOverride, setCountOverride] = useState<{ value: number; total: number } | null>(null);
  const defaultRandomCount = totalItems > 0 ? Math.min(totalItems, RANDOM_COUNT_DEFAULT_MAX) : RANDOM_COUNT_DEFAULT_MAX;
  const randomCount = countOverride !== null && countOverride.total === totalItems ? countOverride.value : defaultRandomCount;
  const handleRandomCountChange = useCallback((count: number) => {
    setCountOverride({ value: count, total: totalItems });
  }, [totalItems]);

  const scopedLanguageFolders = useMemo(() => {
    if (isAllScope(filters.sourceLanguageCode, filters.targetLanguageCode)) {
      return languageFolders;
    }
    return languageFolders.filter(f => folderMatchesScope(f, filters.sourceLanguageCode, filters.targetLanguageCode));
  }, [languageFolders, filters.sourceLanguageCode, filters.targetLanguageCode]);

  const outOfScopeIds = useMemo(() => {
    if (isAllScope(filters.sourceLanguageCode, filters.targetLanguageCode)) {
      return [];
    }
    return selectedIds.filter((id) => {
      const vocab = selectedVocabById[id];
      if (!vocab) {
        return false;
      }
      const mismatchSource = filters.sourceLanguageCode !== 'ALL' && vocab.sourceLanguageCode !== filters.sourceLanguageCode;
      const mismatchTarget = filters.targetLanguageCode !== 'ALL' && vocab.targetLanguageCode !== filters.targetLanguageCode;
      return mismatchSource || mismatchTarget;
    });
  }, [selectedIds, selectedVocabById, filters.sourceLanguageCode, filters.targetLanguageCode]);

  const data = useMemo<TVocab[]>(() => vocabs, [vocabs]);

  const handleToggleAllOnPage = useCallback((checked: boolean) => {
    const current = (form.getValues('vocabAssignmentIds') as string[]) || [];
    const pageIds = data.map(v => v.id);
    const newValue = checked
      ? Array.from(new Set([...current, ...pageIds]))
      : current.filter(id => !pageIds.includes(id));
    form.setValue('vocabAssignmentIds', newValue);
    form.clearErrors('vocabAssignmentIds');
  }, [data, form]);

  const areAllOnPageSelected = data.length > 0 && data.every(v => selectedIds.includes(v.id));

  const handleFilterChange = useCallback((key: keyof VocabFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    handlers.handlePageChange(1);
  }, [handlers]);

  const handleScopeChange = useCallback((sourceLanguageCode: string, targetLanguageCode: string) => {
    setFilters((prev) => {
      // languageFolders may still be [] while the folders fetch is in flight — don't
      // punish an in-flight load by resetting a folder that would otherwise be valid.
      const stillValidFolder = prev.languageFolderId === 'ALL' || languageFolders.length === 0 || languageFolders.some(f =>
        f.id === prev.languageFolderId && folderMatchesScope(f, sourceLanguageCode, targetLanguageCode));
      return {
        ...prev,
        sourceLanguageCode,
        targetLanguageCode,
        languageFolderId: stillValidFolder ? prev.languageFolderId : 'ALL',
      };
    });
    handlers.handlePageChange(1);
    if (!isAllScope(sourceLanguageCode, targetLanguageCode)) {
      setLastTrainerScope({ sourceLanguageCode, targetLanguageCode });
    }
  }, [handlers, languageFolders]);

  const handleRemoveOutOfScope = useCallback(() => {
    if (locked || outOfScopeIds.length === 0) {
      return;
    }
    const outOfScopeSet = new Set(outOfScopeIds);
    const current = (form.getValues('vocabAssignmentIds') as string[]) || [];
    form.setValue('vocabAssignmentIds', current.filter(id => !outOfScopeSet.has(id)));
    form.clearErrors('vocabAssignmentIds');
  }, [locked, outOfScopeIds, form]);

  const handleQuickFilter = useCallback((id: QuickFilter) => {
    setQuickFilter(id);
    handlers.handlePageChange(1);
  }, [handlers]);

  const handleRandomize = useCallback(async () => {
    if (isLoading || isRandomizing) {
      return;
    }
    setIsRandomizing(true);
    try {
      const result = await getRandomVocabsForSelection({
        count: randomCount,
        languageFolderId: scopeParam(filters.languageFolderId),
        sourceLanguageCode: scopeParam(filters.sourceLanguageCode),
        targetLanguageCode: scopeParam(filters.targetLanguageCode),
      });
      if (!Array.isArray(result)) {
        return;
      }
      form.setValue('vocabAssignmentIds', result.map(v => v.id));
      form.clearErrors('vocabAssignmentIds');
      handlers.handlePageChange(1);
    } finally {
      setIsRandomizing(false);
    }
  }, [filters.languageFolderId, filters.sourceLanguageCode, filters.targetLanguageCode, form, handlers, isLoading, isRandomizing, randomCount]);

  const columns = useMemo<ColumnDef<TVocab>[]>(() => [
    {
      id: 'select',
      header: () => (
        <SelectToggle
          checked={areAllOnPageSelected}
          disabled={locked}
          onCheckedChange={checked => handleToggleAllOnPage(checked)}
          label={t('selectAll')}
        />
      ),
      cell: ({ row }) => (
        <FormField
          control={form.control}
          name="vocabAssignmentIds"
          render={({ field }) => (
            <FormItem className="m-0 flex items-center space-y-0">
              <SelectToggle
                checked={(field.value || []).includes(row.original.id)}
                disabled={locked}
                onCheckedChange={(checked) => {
                  const current: string[] = field.value || [];
                  const newValue = checked
                    ? Array.from(new Set([...current, row.original.id]))
                    : current.filter(id => id !== row.original.id);
                  field.onChange(newValue);
                  form.clearErrors('vocabAssignmentIds');
                }}
                label={t('selectRow')}
              />
            </FormItem>
          )}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'textSource',
      header: t('textSource'),
      cell: ({ row }) => (
        <span
          key={`${row.original.textSource}`}
          className="inline-flex max-w-32 min-w-0 shrink-0 items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground sm:max-w-40 md:max-w-48"
          title={row.original.textSource}
        >
          <span className="block min-w-0 truncate">
            {row.original.textSource}
          </span>
        </span>
      ),
      enableSorting: true,
    },
    {
      accessorKey: 'textTargets',
      header: t('textTargets'),
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.textTargets.map(target => (
            <span
              key={`${target.textTarget}-${row.original.id}`}
              className="inline-flex max-w-32 min-w-0 shrink-0 items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground sm:max-w-40"
              title={target.textTarget}
            >
              <span className="block min-w-0 truncate">
                {target.textTarget}
              </span>
            </span>
          ))}
        </div>
      ),
      enableSorting: false,
    },
    {
      id: 'status',
      header: t('status'),
      cell: ({ row }) => {
        const status = getMasteryStatus(row.original.masteryScore);
        const { kind } = getMasteryDisplay(row.original.masteryScore);
        const colors = getMasteryColors(kind);
        return (
          <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', colors.pill)}>
            {tMastery(MASTERY_LABEL_KEYS[status])}
          </span>
        );
      },
      enableSorting: false,
    },
  ], [areAllOnPageSelected, form, handleToggleAllOnPage, locked, t, tMastery]);

  return (
    <div className="space-y-4">
      <VocabSelectionScope
        sourceLanguageCode={filters.sourceLanguageCode}
        targetLanguageCode={filters.targetLanguageCode}
        languages={languages}
        onScopeChange={handleScopeChange}
        outOfScopeCount={outOfScopeIds.length}
        onRemoveOutOfScope={handleRemoveOutOfScope}
      />

      <VocabSelectionFilters
        globalFilter={filters.globalFilter}
        onGlobalFilterChange={value => handleFilterChange('globalFilter', value)}
        languageFolderId={filters.languageFolderId}
        onLanguageFolderChange={value => handleFilterChange('languageFolderId', value)}
        languageFolders={scopedLanguageFolders}
        quickFilter={quickFilter}
        onQuickFilterChange={handleQuickFilter}
        randomCount={randomCount}
        maxRandomCount={totalItems > 0 ? totalItems : undefined}
        onRandomCountChange={handleRandomCountChange}
        onRandomize={handleRandomize}
        isRandomizeDisabled={isLoading || isRandomizing || locked}
      />

      {/* Counts every selected word, including words picked on other pages. */}
      <div className="space-y-1 text-sm">
        <p aria-live="polite" className="font-medium text-foreground">
          {t('selectedCount', { count: selectedIds.length })}
        </p>
        {wordLimit !== undefined && selectedIds.length > wordLimit && (
          <p role="alert" className="flex items-center gap-2 font-medium text-destructive">
            <DangerTriangle weight="BoldDuotone" size={16} aria-hidden="true" className="shrink-0" />
            <span>{t('overLimit', { extra: selectedIds.length - wordLimit, max: wordLimit })}</span>
          </p>
        )}
        {wordLimit !== undefined && selectedIds.length <= wordLimit && (
          <p className="text-muted-foreground">{t('limitHint', { max: wordLimit })}</p>
        )}
      </div>
      {locked && <p className="text-sm text-muted-foreground">{t('locked')}</p>}

      <FormField
        control={form.control}
        name="vocabAssignmentIds"
        render={() => (
          <FormItem>
            <FormLabel className="sr-only">{t('vocabularies')}</FormLabel>
            <FormControl>
              {/* The table's own search is hidden and the filter input above drives the query. Do not pass searchValue or
                  onSearchChangeAction here: the table would re-send its stale debounced value on every keystroke and clear
                  the filter input. */}
              <DataTable<TVocab, unknown>
                columns={columns}
                data={data}
                searchPlaceholder={t('searchPlaceholder')}
                showSearch={false}
                showPagination={true}
                renderCard={row => (
                  <DataTableRowCard
                    leading={getRowCardCell(row, 'select')}
                    title={getRowCardCell(row, 'textSource')}
                    fields={getRowCardFields(row, ['textTargets', 'status'])}
                  />
                )}
                pageSize={pagination.pageSize}
                manualPagination={true}
                manualSorting={true}
                manualFiltering={true}
                isLoading={isLoading}
                skeletonRowCount={pagination.pageSize}
                pageCount={totalPages}
                currentPage={currentPage}
                totalItems={totalItems}
                onPageChange={handlers.handlePageChange}
                onSortingChange={handlers.handleSort}
                onPageSizeChange={handlers.handlePageSizeChange}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export default VocabSelectionForm;
