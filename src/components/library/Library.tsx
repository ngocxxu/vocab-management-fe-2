'use client';

import { createLanguageFolder, deleteLanguageFolder } from '@/actions/language-folders';
import { PAGE_CONTAINER_CLASS } from '@/components/shared/page-layout';
import { PhoneBreadcrumb } from '@/components/shared/PhoneBreadcrumb';
import type { LibraryProps, TCreateLanguageFolder, TLanguageFolder } from '@/types/language-folder';
import { useRouter } from 'next/navigation';
import React, { useCallback, useMemo, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { isQuotaError } from '@/utils/quota-error';
import { useTranslations } from 'next-intl';
import CreateFolderCard from './CreateFolderCard';
import CreateFolderModal from './CreateFolderModal';
import EditFolderDialog from './EditFolderDialog';
import LibraryEmptyState from './LibraryEmptyState';
import LibraryFolderCard from './LibraryFolderCard';
import LibraryHeader from './LibraryHeader';
import LibraryLoadingState from './LibraryLoadingState';
import LibrarySearch from './LibrarySearch';

const Library: React.FC<LibraryProps> = ({ initialData, initialLanguagesData, currentUser, currentPlan }) => {
  const t = useTranslations('library.toast');
  const tErrors = useTranslations('errors');
  const tNav = useTranslations('shell.nav');
  const router = useRouter();
  const [, startTransition] = useTransition();
  const user = currentUser ?? null;
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'updatedAt' | 'name'>('updatedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<TLanguageFolder | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const languageNameByCode = useMemo<Record<string, string>>(() => {
    const languages = initialLanguagesData?.items ?? [];
    return languages.reduce<Record<string, string>>((acc, lang) => {
      if (!lang?.code || !lang?.name) {
        return acc;
      }
      acc[lang.code.toLowerCase()] = lang.name;
      return acc;
    }, {});
  }, [initialLanguagesData?.items]);

  const folderCount = initialData?.items?.length ?? 0;
  const folderLimit = currentPlan?.limits.languageFolders ?? null;
  const canCreateFolder = folderLimit === null || folderLimit === -1 || folderCount < folderLimit;

  const isLoading = false;

  const handleFolderClick = useCallback((folder: TLanguageFolder) => {
    router.push(`/vocab-list?sourceLanguageCode=${folder.sourceLanguageCode}&targetLanguageCode=${folder.targetLanguageCode}&languageFolderId=${folder.id}`);
  }, [router]);

  const handleCreateFolder = useCallback(() => {
    setIsCreateModalOpen(true);
  }, []);

  const handleCreateFolderSubmit = useCallback(async (folderData: TCreateLanguageFolder) => {
    try {
      await createLanguageFolder(folderData);
      setIsCreateModalOpen(false);
      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      console.error('Error creating language folder:', error);
      if (isQuotaError(error)) {
        setIsCreateModalOpen(false);
        toast.error(t('quotaMessage'), {
          description: error instanceof Error ? error.message : t('folderLimit'),
          action: { label: t('upgrade'), onClick: () => {
            window.location.href = '/#pricing';
          } },
        });
      } else {
        toast.error(error instanceof Error ? error.message : tErrors('createLanguageFolder'));
        throw error;
      }
    }
  }, [router, startTransition, t, tErrors]);

  const handleCloseModal = useCallback(() => {
    setIsCreateModalOpen(false);
  }, []);

  const handleFolderUpdated = useCallback(() => {
    startTransition(() => {
      router.refresh();
    });
  }, [router, startTransition]);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleSortChange = useCallback((newSortBy: 'updatedAt' | 'name', newSortOrder: 'asc' | 'desc') => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
  }, []);

  const handleEdit = useCallback((folder: TLanguageFolder) => {
    setEditingFolder(folder);
    setShowEditDialog(true);
  }, []);

  const handleDelete = useCallback(async (folderId: string) => {
    try {
      await deleteLanguageFolder(folderId);
      toast.success(t('deleted'));
      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      console.error('Error deleting language folder:', error);
      toast.error(t('deleteFailed'));
    }
  }, [router, startTransition, t]);

  const data = useMemo<TLanguageFolder[]>(() => {
    const languageFolders = initialData?.items || [];
    const filtered = languageFolders.filter((folder: TLanguageFolder) => {
      const q = searchQuery.toLowerCase();
      return (
        folder.name?.toLowerCase().includes(q)
        || folder.sourceLanguageCode?.toLowerCase().includes(q)
        || folder.targetLanguageCode?.toLowerCase().includes(q)
      );
    });
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'updatedAt') {
        const aVal = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const bVal = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
      }
      const aName = (a.name || '').toLowerCase();
      const bName = (b.name || '').toLowerCase();
      const cmp = aName.localeCompare(bName);
      return sortOrder === 'asc' ? cmp : -cmp;
    });
    return sorted;
  }, [initialData, searchQuery, sortBy, sortOrder]);

  return (
    <div className="min-h-screen bg-background">
      <div className={`${PAGE_CONTAINER_CLASS} gap-6 max-md:gap-4 max-md:pt-2 sm:gap-8 md:gap-10`}>
        <PhoneBreadcrumb
          className="mb-0"
          items={[{ label: tNav('dashboard'), href: '/dashboard' }]}
          current={tNav('library')}
        />
        <LibraryHeader
          onCreateFolder={handleCreateFolder}
          userRole={user?.role}
          canCreateFolder={canCreateFolder}
        />

        <LibrarySearch
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
        />

        {isLoading && <LibraryLoadingState />}

        {!isLoading && data.length === 0 && (
          <LibraryEmptyState
            searchQuery={searchQuery}
            onCreateFolder={handleCreateFolder}
          />
        )}

        {!isLoading && data.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {data.map(folder => (
              <LibraryFolderCard
                key={folder.id}
                folder={folder}
                languageNameByCode={languageNameByCode}
                onClick={handleFolderClick}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
            <CreateFolderCard
              onCreateFolder={handleCreateFolder}
              userRole={user?.role}
              canCreateFolder={canCreateFolder}
            />
          </div>
        )}

        <CreateFolderModal
          isOpen={isCreateModalOpen}
          onClose={handleCloseModal}
          onCreateFolder={handleCreateFolderSubmit}
          initialLanguagesData={initialLanguagesData}
        />

        {editingFolder && (
          <EditFolderDialog
            open={showEditDialog}
            onOpenChange={setShowEditDialog}
            folder={editingFolder}
            onFolderUpdated={handleFolderUpdated}
            initialLanguagesData={initialLanguagesData}
          />
        )}
      </div>
    </div>
  );
};

export default Library;
