'use client';

import type { ImportVocabDialogProps, TCsvImportResponse } from '@/types/vocab-list';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AddCircle,
  CheckCircle,
  DangerCircle,
  RefreshCircle,
  Upload,
} from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React, { useCallback, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { z } from 'zod';
import { createSubject } from '@/actions/subjects';
import { importVocabsCsv } from '@/actions/vocabs';
import { useIsBelowMd } from '@/hooks/useIsBelowMd';
import { isQuotaError } from '@/utils/quota-error';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/alert-dialog';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form';
import { Input } from '@/shared/ui/input';
import { extractSubjectName, getVisibleDataEntries, isNothingSaved } from '../utils/import-result';

const FormSchema = z.object({
  file: z.instanceof(File, { message: 'validation.fileRequired' }),
});

type FormData = z.infer<typeof FormSchema>;

const ImportVocabDialog: React.FC<ImportVocabDialogProps> = ({
  open,
  onOpenChange,
  languageFolderId,
  sourceLanguageCode,
  targetLanguageCode,
  onImportSuccess,
}) => {
  const t = useTranslations('vocabList.importDialog');
  const [isUploading, setIsUploading] = useState(false);
  const [importResult, setImportResult] = useState<TCsvImportResponse | null>(null);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [creatingSubjects, setCreatingSubjects] = useState<Set<string>>(() => new Set());
  const [createdSubjects, setCreatedSubjects] = useState<Set<string>>(() => new Set());
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);
  const isBelowMd = useIsBelowMd();
  const router = useRouter();
  const [, startTransition] = useTransition();

  const form = useForm<FormData>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      file: undefined,
    },
  });

  const handleCreateSubject = async (subjectName: string) => {
    if (creatingSubjects.has(subjectName) || createdSubjects.has(subjectName)) {
      return;
    }

    try {
      setCreatingSubjects(prev => new Set(prev).add(subjectName));
      await createSubject({ name: subjectName });
      setCreatedSubjects(prev => new Set(prev).add(subjectName));
      toast.success(t('subjectCreated', { name: subjectName }));
      startTransition(() => {
        router.refresh();
      });
    } catch {
      toast.error(t('subjectCreateFailed', { name: subjectName }));
    } finally {
      setCreatingSubjects((prev) => {
        const next = new Set(prev);
        next.delete(subjectName);
        return next;
      });
    }
  };

  const convertExcelToCsv = useCallback(async (file: File): Promise<File> => {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName!];
    const csv = XLSX.utils.sheet_to_csv(worksheet!);

    // Create a new File object with CSV content
    const csvFile = new File([csv], file.name.replace(/\.(xlsx|xls)$/i, '.csv'), {
      type: 'text/csv',
    });
    return csvFile;
  }, []);

  const onSubmit = async (data: FormData) => {
    setIsUploading(true);
    setImportResult(null);
    setCreatingSubjects(new Set());
    setCreatedSubjects(new Set());

    try {
      let fileToUpload = data.file;

      // Convert Excel files to CSV
      if (data.file.name.endsWith('.xlsx') || data.file.name.endsWith('.xls')) {
        fileToUpload = await convertExcelToCsv(data.file);
      }

      const result = await importVocabsCsv(fileToUpload, {
        languageFolderId,
        sourceLanguageCode,
        targetLanguageCode,
      });

      setImportResult(result);

      if (result.failed === 0) {
        // Complete success
        toast.success(t('importSuccess', { created: result.created, updated: result.updated }));
        setShowErrorDialog(false);
        onImportSuccess();
        startTransition(() => {
          router.refresh();
        });
        onOpenChange(false);
        form.reset();
      } else if (result.created > 0 || result.updated > 0) {
        // Partial success
        toast.warning(t('importPartial', { created: result.created, updated: result.updated, problems: result.failed }));
        setShowErrorDialog(true);
      } else {
        // Nothing was saved: the user fixes the problems (for example, creates a missing subject) and imports again
        toast.error(t('nothingImported'));
        setShowErrorDialog(true);
      }
    } catch (error: unknown) {
      const withResponse = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: unknown } })
        : null;
      if (withResponse?.response?.data) {
        try {
          const errorResult = withResponse.response.data as TCsvImportResponse;
          if (errorResult.errors && Array.isArray(errorResult.errors)) {
            setImportResult(errorResult);
            toast.error(t('importFailedRows', { failed: errorResult.failed || 0 }));
            setShowErrorDialog(true);
            return;
          }
        } catch {}
      }

      const message = error instanceof Error ? error.message : t('fallbackError');
      if (isQuotaError(error)) {
        toast.error(t('quotaMessage'), {
          description: message,
          action: {
            label: t('upgrade'),
            onClick: () => {
              window.location.href = '/#pricing';
            },
          },
        });
      } else {
        toast.error(t('importFailedTitle'), { description: message });
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    form.reset();
    setImportResult(null);
    setShowErrorDialog(false);
    setCreatingSubjects(new Set());
    setCreatedSubjects(new Set());
  };

  // The only editable state is the selected file. Below md, a selected file asks before it is cleared.
  const hasUnsavedChanges = () => Boolean(form.getValues('file')) && !isUploading;

  // Below md the full-screen dialog asks before discarding. From md up closing is unchanged.
  const handleDialogOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      onOpenChange(true);
      return;
    }
    if (isBelowMd && hasUnsavedChanges()) {
      setDiscardConfirmOpen(true);
      return;
    }
    onOpenChange(false);
  };

  const requestCancel = () => {
    if (hasUnsavedChanges()) {
      setDiscardConfirmOpen(true);
      return;
    }
    handleClose();
  };

  const handleConfirmDiscard = () => {
    setDiscardConfirmOpen(false);
    handleClose();
  };

  // Submits the file still held in the form, so the user does not pick it again after fixing the problems.
  const handleImportAgain = () => form.handleSubmit(onSubmit)();

  const nothingSaved = importResult !== null && isNothingSaved(importResult);

  return (
    <>
      <Dialog open={open} onOpenChange={handleDialogOpenChange}>
        {/* Below md the dialog is a full-screen page: top bar, scrolling body, Import moved into the top bar. */}
        <DialogContent mobileFullScreen className="max-md:flex max-md:flex-col max-md:gap-0 max-md:!p-0 sm:max-w-[500px]" aria-describedby="import-dialog-description">
          {/* Spacer for the notch/status bar on phones only. */}
          <div aria-hidden="true" className="pt-safe md:hidden" />
          {/* Below md the header is the top bar: Cancel left, title centre, Import right. */}
          <DialogHeader className="max-md:shrink-0 max-md:flex-row max-md:items-center max-md:gap-2 max-md:border-b max-md:px-3 max-md:pt-2 max-md:pb-2">
            {isBelowMd && (
              <Button variant="ghost" className="min-h-11 px-3" onClick={requestCancel} disabled={isUploading}>
                {t('cancel')}
              </Button>
            )}
            <div className="min-w-0 flex-1 max-md:text-center">
              <DialogTitle className="max-md:truncate max-md:text-[17px] max-md:leading-tight">{t('title')}</DialogTitle>
              <DialogDescription id="import-dialog-description">
                {t('description')}
              </DialogDescription>
            </div>
            {isBelowMd && (
              <Button type="submit" form="import-vocab-form" className="min-h-11 px-3" disabled={isUploading}>
                {isUploading ? t('uploading') : t('import')}
              </Button>
            )}
          </DialogHeader>

          <Form {...form}>
            <form id="import-vocab-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-md:min-h-0 max-md:flex-1 max-md:overflow-y-auto max-md:p-4">
              <FormField
                control={form.control}
                name="file"
                render={({ field: { onChange, value, ...field } }) => (
                  <FormItem>
                    <FormLabel>{t('fileLabel')}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="file"
                        accept=".xls,.xlsx,.csv"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            onChange(file);
                          }
                        }}
                        className="cursor-pointer"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Phone: the same actions live in the top bar, so the footer is not rendered. */}
              {!isBelowMd && (
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={handleClose}>
                    {t('cancel')}
                  </Button>
                  <Button type="submit" disabled={isUploading}>
                    {isUploading
                      ? (
                          <>
                            <RefreshCircle size={16} weight="BoldDuotone" className="mr-2 animate-spin" />
                            {t('uploading')}
                          </>
                        )
                      : (
                          <>
                            <Upload size={16} weight="BoldDuotone" className="mr-2" />
                            {t('import')}
                          </>
                        )}
                  </Button>
                </DialogFooter>
              )}
              {/* Bottom safe-area space at the end of the scrolling body on phones only. */}
              <div aria-hidden="true" className="pb-safe md:hidden" />
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <AlertDialog open={discardConfirmOpen} onOpenChange={setDiscardConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('discardTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('discardDescription')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('keepEditing')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDiscard}>{t('discard')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Result view: full-screen on phone, centred and non-dismissable by outside click on desktop, as before. */}
      <Dialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <DialogContent
          mobileFullScreen
          showCloseButton={false}
          onInteractOutside={event => event.preventDefault()}
          className="max-w-[95vw] max-md:flex max-md:flex-col max-md:gap-0 max-md:overflow-y-auto max-md:!p-0 sm:max-w-4xl"
        >
          <div className="sticky top-0 z-10 flex items-center justify-end border-b bg-background px-4 py-3 md:hidden">
            <Button variant="outline" className="h-11" onClick={handleClose}>
              {t('close')}
            </Button>
          </div>
          <DialogHeader className="max-md:px-4 max-md:pt-4">
            <DialogTitle className="flex items-center gap-2">
              <DangerCircle size={20} weight="BoldDuotone" className="text-destructive" />
              {t('resultsTitle')}
            </DialogTitle>
            <DialogDescription>
              {nothingSaved ? t('nothingImported') : t('resultsDescription')}
            </DialogDescription>
          </DialogHeader>
          {importResult && (
            <div className="space-y-4 max-md:px-4">
              <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted/30 p-4">
                <div className="flex items-center gap-2">
                  <CheckCircle size={16} weight="BoldDuotone" className="text-success" />
                  <span className="text-sm font-medium">
                    {t('createdLabel')}
                    {importResult.created}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle size={16} weight="BoldDuotone" className="text-primary" />
                  <span className="text-sm font-medium">
                    {t('updatedLabel')}
                    {importResult.updated}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <DangerCircle size={16} weight="BoldDuotone" className="text-destructive" />
                  <span className="text-sm font-medium">
                    {t('problemsLabel')}
                    {importResult.failed}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">
                    {t('rowsInFileLabel')}
                    {importResult.totalProcessed}
                  </span>
                </div>
              </div>

              {importResult.errors && importResult.errors.length > 0 && (
                <div>
                  <h4 className="mb-2 font-medium">{t('errorDetails')}</h4>
                  <div className="max-h-60 overflow-auto rounded-lg border">
                    <table className="w-full table-fixed max-md:min-w-[560px]">
                      <colgroup>
                        <col className="w-[8%]" />
                        <col className="w-[32%]" />
                        <col className="w-[42%]" />
                        <col className="w-[18%]" />
                      </colgroup>
                      <thead>
                        <tr className="border-b bg-muted/30">
                          <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">{t('colRow')}</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">{t('colError')}</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">{t('colData')}</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">{t('colAction')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {importResult.errors.map((error, index) => {
                          const subjectName = extractSubjectName(error.error);
                          const isSubjectError = subjectName !== null;
                          const isCreating = subjectName ? creatingSubjects.has(subjectName) : false;
                          const isCreated = subjectName ? createdSubjects.has(subjectName) : false;

                          return (
                            <tr key={`${error.row}-${index}`} className="border-b hover:bg-muted/20">
                              <td className="px-4 py-2 font-medium">{error.row > 0 ? error.row : '—'}</td>
                              <td className="px-4 py-2 break-words text-destructive">{error.error}</td>
                              <td className="px-4 py-2 break-words">
                                {getVisibleDataEntries(error.data).map(([key, value]) => (
                                  <div key={key} className="text-xs">
                                    <span className="font-medium">
                                      {key}
                                      :
                                    </span>
                                    {' '}
                                    {value}
                                  </div>
                                ))}
                              </td>
                              <td className="px-4 py-2">
                                {isSubjectError && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleCreateSubject(subjectName)}
                                    disabled={isCreating || isCreated}
                                    className="h-7 text-xs"
                                  >
                                    {isCreating
                                      ? (
                                          <>
                                            <RefreshCircle size={12} weight="BoldDuotone" className="mr-1 animate-spin" />
                                            {t('creating')}
                                          </>
                                        )
                                      : isCreated
                                        ? (
                                            <>
                                              <CheckCircle size={12} weight="BoldDuotone" className="mr-1 text-success" />
                                              {t('createdButton')}
                                            </>
                                          )
                                        : (
                                            <>
                                              <AddCircle size={12} weight="BoldDuotone" className="mr-1" />
                                              {t('createSubject', { name: subjectName })}
                                            </>
                                          )}
                                  </Button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter className="max-md:px-4 max-md:pb-4">
            <Button variant="outline" onClick={handleImportAgain} disabled={isUploading || creatingSubjects.size > 0}>{t('importAgain')}</Button>
            <Button onClick={handleClose}>{t('close')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ImportVocabDialog;
