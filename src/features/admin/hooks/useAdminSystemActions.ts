'use client';

import type { TAiSettingKey } from '@/types/admin';
import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { clearAdminCaches, saveAdminAiSetting, saveAdminEmbeddingTarget } from '@/actions/admin-system';
import { useAdminAction } from './useAdminAction';

type TAdminSystemActions = {
  isPending: boolean;
  saveAiSetting: (key: TAiSettingKey, value: string | null) => void;
  /** Picks the model to build. `isCancel` picks the serving model, which stops the build. Only the toast text differs. */
  saveEmbeddingTarget: (target: string, isCancel: boolean) => void;
  clearCaches: (onSuccess: () => void) => void;
};

/** Mutations for the system page. Each runs a server action, toasts the outcome and refreshes the page. */
export function useAdminSystemActions(): TAdminSystemActions {
  const t = useTranslations('admin.system');
  const { isPending, runAction } = useAdminAction(t('toast.failed'));

  const saveAiSetting = useCallback((key: TAiSettingKey, value: string | null) => {
    runAction(() => saveAdminAiSetting({ key, value }), t(value === null ? 'toast.reset' : 'toast.saved'));
  }, [runAction, t]);

  const saveEmbeddingTarget = useCallback((target: string, isCancel: boolean) => {
    runAction(() => saveAdminEmbeddingTarget({ target }), t(isCancel ? 'embedding.toast.cancelled' : 'embedding.toast.switched'));
  }, [runAction, t]);

  const clearCaches = useCallback((onSuccess: () => void) => {
    runAction(() => clearAdminCaches(), t('toast.cleared'), onSuccess);
  }, [runAction, t]);

  return { isPending, saveAiSetting, saveEmbeddingTarget, clearCaches };
}
