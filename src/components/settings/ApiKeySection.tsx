'use client';

import type { ApiKeySectionProps, TCreateApiKey } from '@/types/api-key';
import { AddCircle } from '@solar-icons/react/ssr';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { createApiKey, deleteApiKey } from '@/actions/api-keys';
import { ApiKeyForm } from '@/components/settings/ApiKeyForm';
import { ApiKeyCard } from '@/components/settings/ApiKeyCard';
import { ApiKeyRevealDialog } from '@/components/settings/ApiKeyRevealDialog';
import { ApiKeyTableRow } from '@/components/settings/ApiKeyTableRow';
import { SettingsPageShell } from '@/components/settings/SettingsPageShell';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export const ApiKeySection: React.FC<ApiKeySectionProps> = ({ initialApiKeysData }) => {
  const t = useTranslations('settings.apiKeys');
  const tErrors = useTranslations('errors');
  const apiKeys = initialApiKeysData?.items || [];
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const router = useRouter();
  const [, startTransition] = useTransition();

  const handleCreate = async (data: TCreateApiKey) => {
    try {
      setIsSubmitting(true);
      const result = await createApiKey(data);
      setIsCreateDialogOpen(false);
      setRevealedKey(result.key);
      toast.success(t('createdToast'));
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(tErrors('createAPIKey'));
      console.error('Create API key error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteApiKey(id);
      toast.success(t('deletedToast'));
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(tErrors('deleteAPIKey'));
      console.error('Delete API key error:', error);
    }
  };

  const headerAction = (
    <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
      <DialogTrigger asChild>
        <Button>
          <AddCircle size={16} weight="BoldDuotone" className="mr-2" />
          {t('create')}
        </Button>
      </DialogTrigger>
      <DialogContent mobileSheet>
        <DialogHeader>
          <DialogTitle>{t('create')}</DialogTitle>
        </DialogHeader>
        <ApiKeyForm
          onSubmit={handleCreate}
          onCancel={() => setIsCreateDialogOpen(false)}
          isLoading={isSubmitting}
        />
      </DialogContent>
    </Dialog>
  );

  return (
    <SettingsPageShell
      title={t('title')}
      description={t('description')}
      headerAction={headerAction}
    >
      {apiKeys.length === 0
        ? (
            <Card>
              <CardContent className="py-12 text-center">
                <h4 className="mb-2 text-lg font-medium text-foreground">{t('emptyTitle')}</h4>
                <p className="mb-4 text-muted-foreground">{t('emptyDescription')}</p>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <AddCircle size={16} weight="BoldDuotone" className="mr-2" />
                  {t('create')}
                </Button>
              </CardContent>
            </Card>
          )
        : (
            <Card className="overflow-hidden border-0 bg-card/80 shadow-[0_8px_30px_rgb(0,0,0,0.08)] max-md:bg-transparent max-md:py-0 max-md:shadow-none">
              <CardContent className="p-0 max-md:px-0">
                <div className="-mx-4 hidden overflow-x-auto sm:mx-0 md:block">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="bg-muted/30 px-3 py-3 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase sm:px-6 sm:py-4">{t('colKey')}</th>
                        <th className="bg-muted/30 px-3 py-3 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase sm:px-6 sm:py-4">{t('colPermissions')}</th>
                        <th className="bg-muted/30 px-3 py-3 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase sm:px-6 sm:py-4">{t('colFolder')}</th>
                        <th className="bg-muted/30 px-3 py-3 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase sm:px-6 sm:py-4">{t('colCreated')}</th>
                        <th className="bg-muted/30 px-3 py-3 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase sm:px-6 sm:py-4">{t('colLastUsed')}</th>
                        <th className="bg-muted/30 px-3 py-3 text-right text-xs font-semibold tracking-wider text-muted-foreground uppercase sm:px-6 sm:py-4">{t('colActions')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {apiKeys.map(apiKey => (
                        <ApiKeyTableRow key={apiKey.id} apiKey={apiKey} onDelete={handleDelete} />
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="flex flex-col gap-3 md:hidden">
                  {apiKeys.map(apiKey => (
                    <ApiKeyCard key={apiKey.id} apiKey={apiKey} onDelete={handleDelete} />
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

      <ApiKeyRevealDialog apiKey={revealedKey} onClose={() => setRevealedKey(null)} />
    </SettingsPageShell>
  );
};
