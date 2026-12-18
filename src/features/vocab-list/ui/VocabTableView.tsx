'use client';

import type { ColumnDef, RowSelectionState } from '@tanstack/react-table';
import type { TExamples, TFlatVocabRow, TVocab } from '@/types/vocab-list';
import type { TRelatedWordItem } from '@/types/vocab-related-word';
import { Eye, Pen } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import React, { useMemo } from 'react';
import { DeleteActionButton } from '@/shared/ui/shared';
import { Button } from '@/shared/ui/button';
import { RowCardSelect } from '@/components/shared/RowCardSelect';
import { SelectToggle } from '@/components/shared/SelectToggle';
import { DataTable } from '@/shared/ui/table';
import { flattenVocabTextTargets } from '../utils/flattenVocabTextTargets';
import { groupRelatedWordsByType } from '../utils/groupRelatedWordsByType';
import TextSourceCell from './TextSourceCell';
import VocabCard from './VocabCard';

type VocabTableViewProps = {
  vocabs: TVocab[];
  /** Phone only: rendered in the search row (the icon-only filter). */
  searchAccessory?: React.ReactNode;
  searchValue: string;
  onSearchChangeAction: (value: string) => void;
  pageSize: number;
  isLoading: boolean;
  pageCount: number;
  currentPage: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onSortingChange: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
  onPageSizeChange: (pageSize: number) => void;
  onSpeak: (vocab: TVocab) => void;
  onEdit: (vocab: TVocab, textTargetIndex?: number) => void;
  onDeleteVocab: (id: string) => Promise<void | false>;
  onDeleteSuccess: () => void;
  onView: (vocab: TVocab) => void;
  onOpenFeed: (vocabId: string) => void;
  /** Receives unique vocab ids (table row ids are `vocabId::index`). Enables the phone bulk bar. */
  onBulkDelete?: (ids: string[], setRowSelection: React.Dispatch<React.SetStateAction<RowSelectionState>>) => void;
};

type TRelationTone = 'synonym' | 'antonym' | 'related';

/** Table rows are one per text target, with ids `${vocabId}::${index}`. */
const toVocabId = (rowId: string): string => rowId.split('::')[0] ?? rowId;

/** Select or clear all row ids of one vocab, so a vocab is selected as a whole (same as the card view). */
const setGroupSelection = (prev: RowSelectionState, rowIds: string[], checked: boolean): RowSelectionState => {
  const next = { ...prev };
  rowIds.forEach((rowId) => {
    if (checked) {
      next[rowId] = true;
    } else {
      delete next[rowId];
    }
  });
  return next;
};

const LINKED_CHIP_TONE: Record<TRelationTone, string> = {
  synonym: 'bg-success/10 text-success hover:bg-success/20',
  antonym: 'bg-destructive/10 text-destructive hover:bg-destructive/20',
  related: 'bg-primary/10 text-primary hover:bg-primary/20',
};

function RelatedWordsGroup({ label, tone, words }: { label: string; tone: TRelationTone; words: TRelatedWordItem[] }) {
  const t = useTranslations('vocabList');
  if (words.length === 0) {
    return null;
  }
  return (
    <div className="mt-2">
      <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <div className="mt-1 flex flex-wrap gap-1">
        {words.map(w =>
          w.linkedVocabId
            ? (
                <Link
                  key={w.id}
                  href={`/vocab-list/${w.linkedVocabId}`}
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium transition-colors ${LINKED_CHIP_TONE[tone]}`}
                >
                  {w.word}
                </Link>
              )
            : (
                <span
                  key={w.id}
                  aria-disabled="true"
                  title={t('related.notInList')}
                  className="inline-flex cursor-not-allowed items-center rounded-full border border-dashed border-muted-foreground/30 bg-muted/40 px-2 py-0.5 text-xs text-muted-foreground"
                >
                  {w.word}
                </span>
              ),
        )}
      </div>
    </div>
  );
}

const VocabTableView: React.FC<VocabTableViewProps> = ({
  vocabs,
  searchAccessory,
  searchValue,
  onSearchChangeAction,
  pageSize,
  isLoading,
  pageCount,
  currentPage,
  totalItems,
  onPageChange,
  onSortingChange,
  onPageSizeChange,
  onSpeak,
  onEdit,
  onDeleteVocab,
  onDeleteSuccess,
  onView,
  onOpenFeed,
  onBulkDelete,
}) => {
  const t = useTranslations('vocabList');
  const flatRows = useMemo(() => flattenVocabTextTargets(vocabs), [vocabs]);
  // Row ids of each vocab, so one checkbox selects all text-target rows of that vocab.
  const groupRowIdsByVocab = useMemo(() => {
    const map = new Map<string, string[]>();
    flatRows.forEach((r) => {
      map.set(r.vocab.id, [...(map.get(r.vocab.id) ?? []), r.id]);
    });
    return map;
  }, [flatRows]);

  // Cell rendering is fully controlled by `renderBody` below — these defs only supply
  // headers + sortability for the header row. `textSource` stays sortable (matches the
  // Collapse view's sort field); the rest have no single-value accessor, so sorting is disabled.
  const tableColumns = useMemo<ColumnDef<TFlatVocabRow>[]>(() => [
    {
      id: 'select',
      header: ({ table }) => (
        <SelectToggle
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={checked => table.toggleAllPageRowsSelected(checked)}
          label={t('columns.selectAll')}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    { id: 'textSource', accessorFn: row => row.vocab.textSource, header: t('columns.textSource'), enableSorting: true },
    { id: 'textTarget', header: t('columns.textTarget'), enableSorting: false },
    { id: 'context', header: t('columns.context'), enableSorting: false },
    { id: 'examples', header: t('columns.examples'), enableSorting: false },
    { id: 'actions', header: '', enableSorting: false },
  ], [t]);

  return (
    <DataTable
      columns={tableColumns}
      data={flatRows}
      displayCount={vocabs.length}
      searchAccessory={searchAccessory}
      flatMobile
      searchPlaceholder={t('searchPlaceholder')}
      searchValue={searchValue}
      onSearchChangeAction={onSearchChangeAction}
      showSearch={true}
      showPagination={true}
      pageSize={pageSize}
      isLoading={isLoading}
      skeletonRowCount={pageSize}
      manualPagination={true}
      manualSorting={true}
      manualFiltering={true}
      pageCount={pageCount}
      currentPage={currentPage}
      totalItems={totalItems}
      onPageChange={onPageChange}
      onSortingChange={onSortingChange}
      onPageSizeChange={onPageSizeChange}
      onBulkDelete={onBulkDelete
        ? (rowIds, setRowSelection) => onBulkDelete([...new Set(rowIds.map(toVocabId))], setRowSelection)
        : undefined}
      renderCard={row => (
        <VocabCard
          vocab={row.original.vocab}
          textTarget={row.original.textTarget}
          textTargetIndex={row.original.textTargetIndex}
          isFirstTarget={row.original.isGroupStart}
          onEdit={onEdit}
          onSpeak={onSpeak}
          onDeleteVocab={onDeleteVocab}
          onDeleteSuccess={onDeleteSuccess}
          isSelected={row.getIsSelected()}
          leading={<RowCardSelect row={row} />}
        />
      )}
      renderBody={table => (
        flatRows.length === 0
          ? (
              <tr className="border-b border-border">
                <td className="px-3 py-4 text-xs text-muted-foreground sm:px-6 sm:py-6 sm:text-sm" colSpan={tableColumns.length}>
                  {t('noResults')}
                </td>
              </tr>
            )
          : flatRows.map((row) => {
              const relations = groupRelatedWordsByType(row.vocab.relatedWords);
              const examples = row.textTarget?.vocabExamples?.filter((ex: TExamples) => ex.source || ex.target) ?? [];

              return (
                <tr key={row.id} className="border-b border-border transition-colors duration-200 hover:bg-muted/30">
                  {row.isGroupStart && (
                    <td rowSpan={row.groupSize} className="px-3 py-3 align-top sm:px-6 sm:py-4">
                      <SelectToggle
                        checked={(groupRowIdsByVocab.get(row.vocab.id) ?? []).every(id => table.getState().rowSelection[id])}
                        onCheckedChange={checked => table.setRowSelection(prev => setGroupSelection(prev, groupRowIdsByVocab.get(row.vocab.id) ?? [], checked))}
                        label={t('columns.selectRow')}
                      />
                    </td>
                  )}
                  {row.isGroupStart && (
                    <>
                      <td rowSpan={row.groupSize} className="border-r border-border px-3 py-3 align-top sm:px-6 sm:py-4">
                        <TextSourceCell vocab={row.vocab} variant="plain" onSpeak={onSpeak} onOpen={onOpenFeed} />
                        <RelatedWordsGroup label={t('related.synonyms')} tone="synonym" words={relations.synonyms} />
                        <RelatedWordsGroup label={t('related.related')} tone="related" words={relations.related} />
                        <RelatedWordsGroup label={t('related.antonyms')} tone="antonym" words={relations.antonyms} />
                      </td>
                    </>
                  )}
                  <td className="px-3 py-3 sm:px-6 sm:py-4">
                    <span className="text-sm text-foreground">{row.textTarget?.textTarget ?? '—'}</span>
                  </td>
                  <td className="px-3 py-3 sm:px-6 sm:py-4">
                    {row.textTarget?.explanationSource && <p className="text-sm text-foreground italic">{row.textTarget.explanationSource}</p>}
                    {row.textTarget?.explanationTarget && <p className="mt-1 text-xs text-muted-foreground">{row.textTarget.explanationTarget}</p>}
                  </td>
                  <td className="px-3 py-3 sm:px-6 sm:py-4">
                    {examples.length === 0
                      ? <span className="text-xs text-muted-foreground">—</span>
                      : (
                          <div className="space-y-1.5">
                            {examples.map((example: TExamples, idx: number) => (
                              <div key={`${row.id}-${idx}`} className="border-l-2 border-primary pl-2">
                                {example.source && <p className="text-sm text-foreground">{example.source}</p>}
                                {example.target && <p className="text-xs text-muted-foreground">{example.target}</p>}
                              </div>
                            ))}
                          </div>
                        )}
                  </td>
                  <td className="px-3 py-3 sm:px-6 sm:py-4">
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-accent" aria-label={t('view.viewVocab')} onClick={() => onView(row.vocab)}>
                        <Eye size={16} weight="BoldDuotone" className="text-muted-foreground" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-accent" aria-label={t('view.editVocab')} onClick={() => onEdit(row.vocab, row.textTargetIndex)}>
                        <Pen size={16} weight="BoldDuotone" className="text-muted-foreground" />
                      </Button>
                      {row.isGroupStart && (
                        <DeleteActionButton
                          itemId={row.vocab.id}
                          itemName={t('itemName')}
                          onDelete={onDeleteVocab}
                          onSuccess={onDeleteSuccess}
                          successMessage={t('toast.deleted')}
                          errorMessage={t('toast.deleteFailed')}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
      )}
    />
  );
};

export default VocabTableView;
