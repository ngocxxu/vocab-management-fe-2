'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { clearAdminCaches, saveAdminAiRouting, saveAdminEmbeddingTarget } from '@/actions/admin-system';
import type { TAdminAiRoutingInput } from '@/actions/admin-system';
import { useAdminAction } from './useAdminAction';

type TAdminSystemActions = {
  isPending: boolean;
  /** Saves the Model routing card in one request: the changed settings and the grading override. */
  saveAiRouting: (input: TAdminAiRoutingInput) => void;
  /** Picks the model to build. `isCancel` picks the serving model, which stops the build. Only the toast text differs. */
  saveEmbeddingTarget: (target: string, isCancel: boolean) => void;
  clearCaches: (onSuccess: () => void) => void;
};

/** Mutations for the system page. Each runs a server action, toasts the outcome and refreshes the page. */
export function useAdminSystemActions(): TAdminSystemActions {
  const t = useTranslations('admin.system');
  const { isPending, runAction } = useAdminAction(t('toast.failed'));

  const saveAiRouting = useCallback((input: TAdminAiRoutingInput) => {
    runAction(() => saveAdminAiRouting(input), t('toast.saved'));
  }, [runAction, t]);

  const saveEmbeddingTarget = useCallback((target: string, isCancel: boolean) => {
    runAction(() => saveAdminEmbeddingTarget({ target }), t(isCancel ? 'embedding.toast.cancelled' : 'embedding.toast.switched'));
  }, [runAction, t]);

  const clearCaches = useCallback((onSuccess: () => void) => {
    runAction(() => clearAdminCaches(), t('toast.cleared'), onSuccess);
  }, [runAction, t]);

  return { isPending, saveAiRouting, saveEmbeddingTarget, clearCaches };
}
