'use client';

import type {
  ColumnDef,
  ColumnFiltersState,
  ColumnSizingState,
  Row,
  RowSelectionState,
  SortingState,
  Table as TanStackTable,
  Updater,
  VisibilityState,
} from '@tanstack/react-table';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  AltArrowDown,
  AltArrowLeft,
  AltArrowRight,
  AltArrowUp,
  CheckCircle,
  CloseCircle,
  Magnifer,
  Record,
  RefreshCircle,
  SortVertical,
  TrashBin2,
} from '@solar-icons/react/ssr';
import React, { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { PAGE_SIZE_OPTIONS } from '@/constants/pagination';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { Button } from './button';
import { Skeleton } from './skeleton';

const DEFAULT_EXPANDED_STATE = {};

/**
 * How long typing must pause before the search reaches the parent.
 *
 * Every consumer of `onSearchChangeAction` turns it into real work — VocabList
 * rewrites the URL, which refetches the page server-side — so firing per
 * keystroke cost one full round trip per character ("cat" = 3 requests).
 */
const SEARCH_DEBOUNCE_MS = 1000;
const DEFAULT_VISIBLE_PAGE_COUNT = 5;
const EXPANDED_VISIBLE_PAGE_COUNT = 9;
const EXPANDED_WINDOW_TRIGGER_PAGE = 5;

function getVisiblePageNumbers(currentPage: number, totalPages: number) {
  if (totalPages <= DEFAULT_VISIBLE_PAGE_COUNT) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage < EXPANDED_WINDOW_TRIGGER_PAGE) {
    return Array.from({ length: DEFAULT_VISIBLE_PAGE_COUNT }, (_, index) => index + 1);
  }

  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);
  const halfWindow = Math.floor(EXPANDED_VISIBLE_PAGE_COUNT / 2);
  const visibleCount = Math.min(EXPANDED_VISIBLE_PAGE_COUNT, totalPages);
  const maxStartPage = totalPages - visibleCount + 1;
  const startPage = Math.min(Math.max(safeCurrentPage - halfWindow, 1), maxStartPage);

  return Array.from({ length: visibleCount }, (_, index) => startPage + index);
}

type DataTableProps<TData extends { id: string }, TValue> = {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChangeAction?: (value: string) => void;
  showSearch?: boolean;
  showPagination?: boolean;
  pageSize?: number;
  className?: string;
  headerClassName?: string;
  rowClassName?: string;
  cellClassName?: string;
  renderExpandedRow?: (row: Row<TData>) => React.ReactNode;
  expandedState?: Record<string, boolean>;
  onExpandedChange?: (expanded: Record<string, boolean>) => void;
  onRowClick?: (row: TData) => void;
  onBulkDelete?: (ids: string[], emptyRowSelection: React.Dispatch<React.SetStateAction<RowSelectionState>>) => void;
  onBulkReassign?: (ids: string[], emptyRowSelection: React.Dispatch<React.SetStateAction<RowSelectionState>>) => void;
  splitToolbar?: boolean;
  filterTrigger?: React.ReactNode;
  /** Shown only below md, to the right of the search box (default toolbar). */
  searchAccessory?: React.ReactNode;
  /** Phone only: cards sit flat on the page (no outer card, no search divider, 44px search field). Needs renderCard. */
  flatMobile?: boolean;
  // Server-side pagination & sorting
  manualPagination?: boolean;
  manualSorting?: boolean;
  // Controlled sort state. When provided, the parent owns the sort (for example, it reads it from the URL).
  sorting?: SortingState;
  manualFiltering?: boolean;
  pageCount?: number;
  currentPage?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  onSortingChange?: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  // Loading state to render skeleton rows inside the table
  isLoading?: boolean;
  skeletonRowCount?: number;
  enableColumnResizing?: boolean;
  // Unique id for this table instance — when provided, column widths persist to localStorage
  tableId?: string;
  // Controlled column visibility — when provided, DataTable uses these instead of internal state
  columnVisibility?: VisibilityState;
  onColumnVisibilityChange?: (vis: VisibilityState) => void;
  // Override the entire <tbody> content (used by alternate views, e.g. flattened/grouped rows). Falls back to default row rendering when omitted.
  renderBody?: (table: TanStackTable<TData>) => React.ReactNode;
  // Hide the <thead> — used by views that don't need column headers (e.g. a feed/card layout).
  hideHeader?: boolean;
  // Override the "Showing X of Y" count — needed when `data` isn't 1:1 with the paginated entity
  // (e.g. `data` is flattened/exploded rows while `totalItems` counts the original entities).
  displayCount?: number;
  // Phone layout (below md). When given, the table is hidden below md and each row is drawn by this function instead.
  // It receives the TanStack row, so the card can read selection state and call row.toggleSelected().
  renderCard?: (row: Row<TData>, index: number) => React.ReactNode;
};

const COLUMN_SIZING_STORAGE_PREFIX = 'data-table:column-sizing:';
const DEFAULT_COLUMN_MIN_SIZE = 60;
const DEFAULT_COLUMN_MAX_SIZE = 600;

function readStoredColumnSizing(tableId: string | undefined): ColumnSizingState {
  if (!tableId || typeof window === 'undefined') {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(`${COLUMN_SIZING_STORAGE_PREFIX}${tableId}`);
    return raw ? JSON.parse(raw) as ColumnSizingState : {};
  } catch {
    return {};
  }
}

export function DataTable<TData extends { id: string }, TValue>({
  columns,
  data,
  searchPlaceholder = 'Search...',
  searchValue = '',
  onSearchChangeAction,
  showSearch = true,
  showPagination = true,
  pageSize = 10,
  className = '',
  headerClassName = '',
  rowClassName = '',
  cellClassName = '',
  renderExpandedRow,
  expandedState = DEFAULT_EXPANDED_STATE,
  onExpandedChange,
  onRowClick,
  onBulkDelete,
  onBulkReassign,
  splitToolbar = false,
  filterTrigger,
  searchAccessory,
  flatMobile = false,
  // Server-side props
  manualPagination = false,
  manualSorting = false,
  sorting: controlledSorting,
  manualFiltering = false,
  pageCount = -1,
  currentPage = 1,
  totalItems = 0,
  onPageChange,
  onSortingChange,
  onPageSizeChange,
  pageSizeOptions = PAGE_SIZE_OPTIONS as unknown as number[],
  isLoading = false,
  skeletonRowCount,
  enableColumnResizing = false,
  tableId,
  columnVisibility: controlledColumnVisibility,
  onColumnVisibilityChange: onControlledColumnVisibilityChange,
  renderBody,
  hideHeader = false,
  displayCount,
  renderCard,
}: Readonly<DataTableProps<TData, TValue>>) {
  const t = useTranslations('dataTable');
  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const isSortControlled = controlledSorting !== undefined;
  const sorting = controlledSorting ?? internalSorting;
  const setSorting = React.useCallback((next: React.SetStateAction<SortingState>) => {
    if (!isSortControlled) {
      setInternalSorting(next);
    }
  }, [isSortControlled]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [internalColumnVisibility, setInternalColumnVisibility] = useState<VisibilityState>({});

  // Use controlled visibility when provided, otherwise fall back to internal state
  const columnVisibility = controlledColumnVisibility ?? internalColumnVisibility;
  const setColumnVisibility = (updater: VisibilityState | ((prev: VisibilityState) => VisibilityState)) => {
    const next = typeof updater === 'function' ? updater(columnVisibility) : updater;
    if (onControlledColumnVisibilityChange) {
      onControlledColumnVisibilityChange(next);
    } else {
      setInternalColumnVisibility(next);
    }
  };
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [globalFilter, setGlobalFilter] = useState(searchValue);
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(() => readStoredColumnSizing(tableId));

  React.useEffect(() => {
    setGlobalFilter(searchValue);
  }, [searchValue]);

  const debouncedGlobalFilter = useDebouncedValue(globalFilter, SEARCH_DEBOUNCE_MS);

  React.useEffect(() => {
    // Equal means this value came FROM the parent (or was already sent), so
    // re-sending it would loop. Only a value the user typed here differs.
    // This also covers the first render, where both start from `searchValue`.
    if (debouncedGlobalFilter === searchValue) {
      return;
    }
    onSearchChangeAction?.(debouncedGlobalFilter);
  }, [debouncedGlobalFilter, searchValue, onSearchChangeAction]);

  React.useEffect(() => {
    if (!tableId || typeof window === 'undefined') {
      return;
    }
    window.localStorage.setItem(`${COLUMN_SIZING_STORAGE_PREFIX}${tableId}`, JSON.stringify(columnSizing));
  }, [tableId, columnSizing]);

  const memoizedColumns = useMemo(() => columns, [columns]);

  const handleSortingChange = React.useCallback((updaterOrValue: Updater<SortingState>) => {
    if (manualSorting && onSortingChange) {
      const newSorting = typeof updaterOrValue === 'function' ? updaterOrValue(sorting) : updaterOrValue;
      setSorting(newSorting);

      if (newSorting.length > 0 && newSorting[0]) {
        const firstSort = newSorting[0];
        onSortingChange(firstSort.id, firstSort.desc ? 'desc' : 'asc');
      }
    } else {
      setSorting(updaterOrValue);
    }
  }, [manualSorting, onSortingChange, sorting, setSorting]);

  // Create table instance with all necessary features
  const table = useReactTable({
    data,
    columns: memoizedColumns,
    getRowId: (row): string => row.id,
    columnResizeMode: enableColumnResizing ? 'onChange' : undefined,
    defaultColumn: {
      minSize: DEFAULT_COLUMN_MIN_SIZE,
      maxSize: DEFAULT_COLUMN_MAX_SIZE,
    },
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
      columnSizing,
      pagination: {
        pageIndex: currentPage - 1, // TanStack uses 0-based index
        pageSize,
      },
    },
    onColumnSizingChange: setColumnSizing,
    onSortingChange: handleSortingChange,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    // Only the local input state updates per keystroke. Telling the parent is
    // debounced below — see SEARCH_DEBOUNCE_MS.
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: manualSorting ? undefined : getSortedRowModel(),
    getFilteredRowModel: manualFiltering ? undefined : getFilteredRowModel(),
    getPaginationRowModel: manualPagination ? undefined : getPaginationRowModel(),
    manualPagination,
    manualSorting,
    manualFiltering: true,
    pageCount: manualPagination ? pageCount : undefined,
    // Enable global filtering
    globalFilterFn: 'includesString',
    // Enable column filtering
    enableColumnFilters: true,
    // Enable global filtering
    enableGlobalFilter: true,
    // Enable row selection
    enableRowSelection: true,
    // Enable sorting
    enableSorting: true,
    // Set initial page size
    initialState: {
      pagination: {
        pageSize,
      },
    },
  });

  const isResizingColumn = table.getState().columnSizingInfo.isResizingColumn;
  React.useEffect(() => {
    if (!isResizingColumn || typeof document === 'undefined') {
      return;
    }
    const previousCursor = document.body.style.cursor;
    document.body.style.cursor = 'col-resize';
    return () => {
      document.body.style.cursor = previousCursor;
    };
  }, [isResizingColumn]);

  // Calculate total selected rows across all pages
  const selectedRowCount = Object.keys(rowSelection).length;
  const selectedIds = useMemo(() => {
    return Object.keys(rowSelection).filter((id: string) => rowSelection[id as keyof typeof rowSelection]);
  }, [rowSelection]);
  // Phone select-all row shows whenever the page has a select column (same as desktop).
  // The sticky bulk bar still needs bulk handlers.
  const hasSelectColumn = table.getAllLeafColumns().some(column => column.id === 'select');
  const hasBulkActions = Boolean(onBulkDelete || onBulkReassign);
  // Phone sticky bulk bar condition. Shared with the toolbar Delete below so the two stay in sync.
  const isPhoneBulkBarShown = flatMobile && hasBulkActions && selectedRowCount > 0;
  // Counter and select-all state are scoped to the rows on the current page.
  const pageRowCount = table.getRowModel().rows.length;
  const pageSelectedCount = table.getRowModel().rows.filter(row => row.getIsSelected()).length;
  const isAllPageSelected = table.getIsAllPageRowsSelected();
  const totalPages = manualPagination ? pageCount : table.getPageCount();
  const visiblePageNumbers = useMemo(() => {
    return getVisiblePageNumbers(currentPage, totalPages);
  }, [currentPage, totalPages]);

  // Same rows as the table body: loading skeletons, the empty message, or one card per row.
  const renderMobileCards = (drawCard: (row: Row<TData>, index: number) => React.ReactNode) => {
    if (isLoading) {
      if (flatMobile) {
        return Array.from({ length: 3 }).map((_, idx) => (
          // eslint-disable-next-line react/no-array-index-key
          <div key={`skeleton-card-${idx}`} className="h-32 rounded-xl border border-border bg-card" />
        ));
      }
      return Array.from({ length: skeletonRowCount ?? pageSize }).map((_, idx) => (
        // Placeholders are static and never reorder, so the index is a safe key here.
        // eslint-disable-next-line react/no-array-index-key
        <div key={`skeleton-card-${idx}`} className="space-y-3 rounded-xl border border-border bg-card p-4">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-5 w-1/3" />
        </div>
      ));
    }

    const rows = table.getRowModel().rows;
    if (rows.length === 0) {
      return (
        <p className="py-4 text-center text-sm text-muted-foreground">{t('noResults')}</p>
      );
    }

    return rows.map((row, index) => (
      <React.Fragment key={row.id}>{drawCard(row, index)}</React.Fragment>
    ));
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Table */}
      <Card className={`overflow-hidden border-0 bg-card/80 shadow-[0_8px_30px_rgb(0,0,0,0.08)] backdrop-blur-sm${renderCard ? ' max-md:py-0 max-md:shadow-none' : ''}${flatMobile ? ' max-md:bg-transparent max-md:backdrop-blur-none' : ''}`}>
        {/* Search bar inside card, above table headers */}
        {showSearch && (
          <div className={`border-b border-border px-4 py-3 pt-0 sm:px-6${flatMobile ? ' max-md:border-b-0 max-md:px-0 max-md:pb-3' : ''}`}>
            {splitToolbar
              ? (
                  <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between${flatMobile ? ' max-md:mb-4 max-md:flex-row max-md:items-center max-md:gap-3' : ''}`}>
                    <div className={`flex min-w-0 flex-1 flex-wrap items-center gap-2${flatMobile ? ' max-md:flex-nowrap max-md:gap-3' : ''}`}>
                      {filterTrigger && <div className="shrink-0 max-md:order-last">{filterTrigger}</div>}
                      <div className="relative min-w-0 flex-1 sm:max-w-xs sm:flex-none">
                        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                          <Magnifer size={16} weight="BoldDuotone" className="text-muted-foreground" />
                        </span>
                        <input
                          placeholder={searchPlaceholder}
                          value={globalFilter ?? ''}
                          onChange={event => table.setGlobalFilter(event.target.value)}
                          className={`w-full rounded-full border-0 bg-muted/60 py-2.5 pr-8 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:ring-0 focus:outline-none${flatMobile ? ' max-md:h-11 max-md:rounded-xl max-md:border max-md:border-border max-md:bg-card max-md:py-0' : ''}`}
                        />
                        {globalFilter && (
                          <button
                            type="button"
                            onClick={() => table.setGlobalFilter('')}
                            className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground"
                          >
                            <CloseCircle size={16} weight="BoldDuotone" />
                          </button>
                        )}
                      </div>
                    </div>
                    {selectedRowCount > 0 && (onBulkDelete || onBulkReassign) && (
                      <div className={`flex flex-wrap items-center gap-2${flatMobile ? ' max-md:hidden' : ''}`}>
                        <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                          {t('selected', { count: selectedRowCount })}
                        </span>
                        {onBulkReassign && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-primary/40 text-primary"
                            onClick={() => {
                              onBulkReassign(selectedIds, setRowSelection);
                            }}
                          >
                            <RefreshCircle size={16} weight="BoldDuotone" className="mr-1.5" />
                            {t('bulkReassign')}
                          </Button>
                        )}
                        {onBulkDelete && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-destructive/60 text-destructive hover:bg-destructive/10"
                            onClick={() => {
                              onBulkDelete(selectedIds, setRowSelection);
                            }}
                          >
                            <TrashBin2 size={16} weight="BoldDuotone" className="mr-1.5" />
                            {t('bulkDelete')}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                )
              : (
                  <div className="flex items-center justify-between gap-3">
                    {onBulkDelete && selectedRowCount > 0 && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          onBulkDelete(selectedIds, setRowSelection);
                        }}
                        className={`flex items-center${isPhoneBulkBarShown ? ' max-md:hidden' : ''}`}
                      >
                        <TrashBin2 size={16} weight="BoldDuotone" />
                        <span>
                          {t('deleteCount', { count: selectedRowCount })}
                        </span>
                      </Button>
                    )}
                    <div className={`relative ${onBulkDelete && selectedRowCount > 0 ? 'flex-1' : 'w-full max-w-sm'}${searchAccessory || filterTrigger ? ' max-md:min-w-0 max-md:flex-1' : ''}`}>
                      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                        <Magnifer size={16} weight="BoldDuotone" className="text-muted-foreground" />
                      </span>
                      <input
                        aria-label={searchPlaceholder}
                        placeholder={searchPlaceholder}
                        value={globalFilter ?? ''}
                        onChange={event => table.setGlobalFilter(event.target.value)}
                        className={`w-full border-0 bg-muted/60 pr-8 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:ring-0 focus:outline-none ${flatMobile ? 'rounded-full max-md:h-11 max-md:rounded-xl max-md:border max-md:border-border max-md:bg-card max-md:py-0 max-md:text-[14px]' : 'rounded-full py-2.5'}`}
                      />
                      {globalFilter && (
                        <button
                          type="button"
                          onClick={() => table.setGlobalFilter('')}
                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground"
                        >
                          <CloseCircle size={16} weight="BoldDuotone" />
                        </button>
                      )}
                    </div>
                    {filterTrigger && <div className="shrink-0 md:hidden">{filterTrigger}</div>}
                    {searchAccessory && <div className="shrink-0 md:hidden">{searchAccessory}</div>}
                  </div>
                )}
          </div>
        )}
        <CardContent className={flatMobile ? 'p-0 max-md:px-0' : 'p-0'}>
          <div className={renderCard ? '-mx-4 hidden overflow-x-auto sm:mx-0 md:block' : '-mx-4 overflow-x-auto sm:mx-0'}>
            <div className="inline-block min-w-full align-middle sm:px-0">
              <table
                style={enableColumnResizing ? { width: table.getTotalSize(), minWidth: '100%', tableLayout: 'fixed' } : undefined}
                className={enableColumnResizing ? '' : 'w-full'}
              >
                {enableColumnResizing && (
                  <colgroup>
                    {table.getVisibleLeafColumns().map(column => (
                      <col key={column.id} style={{ width: column.getSize() }} />
                    ))}
                  </colgroup>
                )}
                {!hideHeader && (
                  <thead>
                    {table.getHeaderGroups().map(headerGroup => (
                      <tr key={headerGroup.id} className={`border-b border-border ${headerClassName}`}>
                        {headerGroup.headers.map(header => (
                          <th
                            key={`${header.id}-${header.column.id}`}
                            className={`relative bg-muted/30 px-3 py-3 text-left text-xs font-semibold text-muted-foreground sm:px-6 sm:py-4 sm:text-sm ${headerClassName}`}
                            style={{ width: enableColumnResizing ? header.getSize() : (header.getSize() !== 150 ? header.getSize() : undefined) }}
                          >
                            {header.isPlaceholder
                              ? null
                              : (
                                  <div
                                    className={`w-full cursor-pointer p-0 text-left font-semibold text-muted-foreground select-none ${
                                      header.column.getCanSort()
                                        ? 'hover:text-foreground'
                                        : 'cursor-default'
                                    }`}
                                    onClick={header.column.getCanSort() ? header.column.getToggleSortingHandler() : undefined}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        const handler = header.column.getToggleSortingHandler();
                                        if (handler) {
                                          handler(e);
                                        }
                                      }
                                    }}
                                    role={header.column.getCanSort() ? 'button' : undefined}
                                    tabIndex={header.column.getCanSort() ? 0 : undefined}
                                    title={
                                      header.column.getCanSort()
                                        ? header.column.getNextSortingOrder() === 'asc'
                                          ? t('sortAsc')
                                          : header.column.getNextSortingOrder() === 'desc'
                                            ? t('sortDesc')
                                            : t('sortClear')
                                        : undefined
                                    }
                                  >
                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                    {header.column.getCanSort() && (
                                      <span className="ml-2 inline-block">
                                        {{
                                          asc: <AltArrowUp size={16} weight="BoldDuotone" />,
                                          desc: <AltArrowDown size={16} weight="BoldDuotone" />,
                                        }[header.column.getIsSorted() as string] ?? <SortVertical size={16} weight="BoldDuotone" />}
                                      </span>
                                    )}
                                  </div>
                                )}
                            {enableColumnResizing && header.column.getCanResize() && (
                              <div
                                onMouseDown={(e) => {
                                  e.stopPropagation();
                                  header.getResizeHandler()(e);
                                }}
                                onTouchStart={(e) => {
                                  e.stopPropagation();
                                  header.getResizeHandler()(e);
                                }}
                                onDoubleClick={(e) => {
                                  e.stopPropagation();
                                  header.column.resetSize();
                                }}
                                style={{ touchAction: 'none' }}
                                className="group absolute top-0 right-0 flex h-full w-3 cursor-col-resize items-center justify-center select-none"
                                title={t('resizeHint')}
                                aria-hidden="true"
                              >
                                <div
                                  className={`h-4 w-0.5 rounded-full transition-all ${
                                    header.column.getIsResizing()
                                      ? 'h-full w-1 bg-primary'
                                      : 'bg-border group-hover:h-full group-hover:w-1 group-hover:bg-primary/60'
                                  }`}
                                />
                              </div>
                            )}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                )}
                <tbody>
                  {isLoading
                    ? (
                        Array.from({ length: skeletonRowCount ?? pageSize }).map((_, idx) => (
                          <tr key={`skeleton-row-${idx}`} className={`border-b border-border ${rowClassName}`}>
                            <td className={`px-3 py-3 sm:px-6 sm:py-4 ${cellClassName}`} colSpan={memoizedColumns.length}>
                              <div className="flex items-center gap-4">
                                <Skeleton className="h-5 w-5" />
                                <Skeleton className="h-5 w-1/3" />
                                <Skeleton className="h-5 w-1/2" />
                              </div>
                            </td>
                          </tr>
                        ))
                      )
                    : renderBody
                      ? renderBody(table)
                      : table.getRowModel().rows.length === 0
                        ? (
                            <tr className={`border-b border-border ${rowClassName}`}>
                              <td className={`px-3 py-4 text-xs text-muted-foreground sm:px-6 sm:py-6 sm:text-sm ${cellClassName}`} colSpan={memoizedColumns.length}>
                                {t('noResults')}
                              </td>
                            </tr>
                          )
                        : (
                            table.getRowModel().rows.map((row) => {
                              const rowId = row.original.id;
                              const isExpanded = expandedState[rowId];
                              return (
                                <React.Fragment key={`${rowId}-${isExpanded ? 'expanded' : 'collapsed'}`}>
                                  <tr
                                    className={`cursor-pointer border-b border-border transition-colors duration-200 hover:bg-muted/30 ${
                                      isExpanded ? 'bg-muted/30' : ''
                                    } ${rowClassName}`}
                                    onClick={(e) => {
                                      const target = e.target as HTMLElement;
                                      if (target.closest('input[type="checkbox"], button, [role="button"], [data-no-expand]')) {
                                        return;
                                      }

                                      if (onRowClick) {
                                        onRowClick(row.original);
                                        return;
                                      }

                                      if (renderExpandedRow && onExpandedChange) {
                                        onExpandedChange({
                                          ...expandedState,
                                          [rowId]: !expandedState[rowId],
                                        });
                                      }
                                    }}
                                  >
                                    {row.getVisibleCells().map(cell => (
                                      <td key={`${cell.id}-${cell.column.id}`} className={`px-3 py-3 sm:px-6 sm:py-4 ${cellClassName}`}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                      </td>
                                    ))}
                                  </tr>
                                  {renderExpandedRow && expandedState[row.original.id] && (
                                    renderExpandedRow(row)
                                  )}
                                </React.Fragment>
                              );
                            })
                          )}
                </tbody>
              </table>
            </div>
          </div>
          {renderCard && flatMobile && hasSelectColumn && (
            <div className="hidden items-center justify-between px-1 pt-1 max-md:mb-4 max-md:flex">
              <button
                type="button"
                onClick={() => table.toggleAllPageRowsSelected(!isAllPageSelected)}
                className="inline-flex items-center gap-2.5 text-[13px] font-semibold text-foreground"
              >
                {isAllPageSelected
                  ? <CheckCircle size={22} weight="Bold" className="text-primary" />
                  : <Record size={22} weight="Linear" className="text-muted-foreground/50" />}
                <span>{t('selectAll')}</span>
              </button>
              <span className="text-[12px] font-semibold text-muted-foreground tabular-nums">
                {t('selectedOfTotal', { selected: pageSelectedCount, total: pageRowCount })}
              </span>
            </div>
          )}
          {renderCard && (
            <div className={`flex flex-col gap-3 md:hidden ${flatMobile ? `max-md:px-0 max-md:pt-0 ${selectedRowCount > 0 ? 'max-md:pb-32' : 'max-md:pb-24'}` : 'px-4 py-3'}`}>
              {renderMobileCards(renderCard)}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Phone sticky bulk bar: only when rows are selected. Desktop uses the toolbar buttons instead. */}
      {isPhoneBulkBarShown && (
        <div data-bulk-bar className="pointer-events-none fixed inset-x-0 z-40 px-4 max-md:bulk-bar-offset md:hidden">
          <div className="pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-2 rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-lg">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="min-w-0 truncate text-[13px] font-bold text-foreground tabular-nums">{t('selected', { count: selectedRowCount })}</span>
              <button
                type="button"
                onClick={() => setRowSelection({})}
                className="shrink-0 text-[12px] font-semibold text-primary hover:underline"
              >
                {t('clear')}
              </button>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {onBulkReassign && (
                <button
                  type="button"
                  onClick={() => onBulkReassign(selectedIds, setRowSelection)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-[12px] font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  <RefreshCircle size={16} weight="BoldDuotone" />
                  <span>{t('reassign')}</span>
                </button>
              )}
              {onBulkDelete && (
                <button
                  type="button"
                  onClick={() => onBulkDelete(selectedIds, setRowSelection)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-destructive px-3 text-[12px] font-bold text-destructive-foreground transition-colors hover:bg-destructive/90"
                >
                  <TrashBin2 size={16} weight="BoldDuotone" />
                  <span>{t('delete')}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {showPagination && (
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <div className="text-[13px] text-muted-foreground">
              {t('showing', { shown: displayCount ?? (manualPagination ? data.length : table.getFilteredRowModel().rows.length), total: manualPagination ? totalItems : data.length })}
            </div>
            {onPageSizeChange && (
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] text-muted-foreground">{t('rowsPerPage')}</span>
                <Select
                  value={String(pageSize)}
                  onValueChange={v => onPageSizeChange(Number(v))}
                >
                  <SelectTrigger className="h-7 w-[70px] border-border bg-background text-[13px] max-md:h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {pageSizeOptions.map(size => (
                      <SelectItem key={size} value={String(size)} className="text-[13px]">
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <Button
              onClick={() => {
                if (manualPagination && onPageChange) {
                  onPageChange(currentPage - 1);
                } else {
                  table.previousPage();
                }
              }}
              disabled={manualPagination ? currentPage <= 1 : !table.getCanPreviousPage()}
              variant="ghost"
              size="sm"
              className="flex items-center space-x-2 text-[13px] text-muted-foreground hover:bg-accent hover:text-accent-foreground max-md:h-11"
            >
              <AltArrowLeft size={16} weight="BoldDuotone" />
              <span>{t('previous')}</span>
            </Button>

            {flatMobile && (
              <span className="text-sm text-muted-foreground sm:hidden">
                {t('pageOf', { current: currentPage, total: totalPages })}
              </span>
            )}

            <div className={`flex items-center space-x-1${flatMobile ? ' max-sm:hidden' : ''}`}>
              {visiblePageNumbers.map((pageNumber) => {
                const isActive = manualPagination
                  ? currentPage === pageNumber
                  : table.getState().pagination.pageIndex === pageNumber - 1;
                return (
                  <Button
                    key={pageNumber}
                    onClick={() => {
                      if (manualPagination && onPageChange) {
                        onPageChange(pageNumber);
                      } else {
                        table.setPageIndex(pageNumber - 1);
                      }
                    }}
                    variant={isActive ? 'default' : 'ghost'}
                    size="sm"
                    className={`h-8 w-8 rounded-full p-0 text-[13px] font-medium transition-colors max-md:h-11 max-md:w-11 ${
                      isActive
                        ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    }`}
                  >
                    {pageNumber}
                  </Button>
                );
              })}
              {totalPages > visiblePageNumbers.at(-1)! && (
                <span className="px-2 text-[13px] text-muted-foreground">...</span>
              )}
              {totalPages > visiblePageNumbers.at(-1)! && (
                <Button
                  key={`${totalPages}-last`}
                  onClick={() => {
                    if (manualPagination && onPageChange) {
                      onPageChange(pageCount);
                    } else {
                      table.setPageIndex(totalPages - 1);
                    }
                  }}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 rounded-full p-0 text-[13px] font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground max-md:h-11 max-md:w-11"
                >
                  {totalPages}
                </Button>
              )}
            </div>

            <Button
              key={`${totalPages}-next`}
              onClick={() => {
                if (manualPagination && onPageChange) {
                  onPageChange(currentPage + 1);
                } else {
                  table.nextPage();
                }
              }}
              disabled={manualPagination ? currentPage >= totalPages : !table.getCanNextPage()}
              variant="ghost"
              size="sm"
              className="flex items-center space-x-2 text-[13px] text-muted-foreground hover:bg-accent hover:text-accent-foreground max-md:h-11"
            >
              <span>{t('next')}</span>
              <AltArrowRight size={16} weight="BoldDuotone" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// Export table instance type for advanced usage
export type { TanStackTable };
