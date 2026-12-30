'use client';

import type { TAdminGradingState } from '@/types/admin-grading';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { flagAdminGrading, regradeAdminGrading } from '@/actions/admin-grading';
import { Button } from '@/components/ui/button';
import { toDisplayMessage } from '@/i18n/validation';
import { flagGradingFormSchema, GRADING_REASON_MAX_LENGTH } from '@/libs/validations/admin-grading';

type AdminGradingPanelProps = {
  userId: string;
  trainerId: string;
  state: TAdminGradingState;
};

// The backend reports the grading status as one of these; anything else shows as unknown.
const STATUS_LABEL_KEYS: Record<string, string> = {
  grading: 'status.grading',
  graded: 'status.graded',
  grading_failed: 'status.gradingFailed',
};

const formatDateTime = (value: string | null, fallback: string): string => (value ? new Date(value).toLocaleString() : fallback);

export const AdminGradingPanel: React.FC<AdminGradingPanelProps> = ({ userId, trainerId, state }) => {
  const t = useTranslations('admin.grading');
  const tRoot = useTranslations();
  const router = useRouter();
  const [reason, setReason] = useState(state.flagReason ?? '');
  const [isBusy, setIsBusy] = useState(false);

  // The backend allows one regrade per flag, and only after a flag.
  const canRegrade = state.flaggedAt !== null && state.adminRegradedAt === null;

  const handleFlag = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = flagGradingFormSchema.safeParse({ reason });
    if (!parsed.success) {
      toast.error(toDisplayMessage(parsed.error.issues[0]?.message ?? 'validation.checkValues', tRoot));
      return;
    }

    setIsBusy(true);
    try {
      await flagAdminGrading(userId, trainerId, parsed.data.reason);
      toast.success(t('flagSaved'));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('actionError'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleRegrade = async () => {
    setIsBusy(true);
    try {
      await regradeAdminGrading(userId, trainerId);
      toast.success(t('regradeStarted'));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('actionError'));
    } finally {
      setIsBusy(false);
    }
  };

  const notSet = t('notSet');

  return (
    <section aria-labelledby="grading-state-title" className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <h2 id="grading-state-title" className="text-lg font-semibold text-foreground">{t('stateTitle')}</h2>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">{t('gradingStatus')}</dt>
          <dd className="text-foreground">{t(STATUS_LABEL_KEYS[state.gradingStatus] ?? 'status.unknown')}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t('submittedAt')}</dt>
          <dd className="text-foreground">{formatDateTime(state.submittedAt, notSet)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t('flaggedAt')}</dt>
          <dd className="text-foreground">{formatDateTime(state.flaggedAt, t('notFlagged'))}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t('adminRegradedAt')}</dt>
          <dd className="text-foreground">{formatDateTime(state.adminRegradedAt, t('notRegraded'))}</dd>
        </div>
      </dl>

      <form onSubmit={handleFlag} className="mt-6 flex flex-col gap-2">
        <label htmlFor="grading-reason" className="text-sm font-medium text-foreground">{t('reasonLabel')}</label>
        <textarea
          id="grading-reason"
          value={reason}
          onChange={event => setReason(event.target.value)}
          placeholder={t('reasonPlaceholder')}
          maxLength={GRADING_REASON_MAX_LENGTH}
          rows={3}
          className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
        />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="outline" disabled={isBusy}>{t('flag')}</Button>
          <Button type="button" disabled={isBusy || !canRegrade} onClick={handleRegrade}>{t('regrade')}</Button>
          <Button type="button" variant="ghost" disabled={isBusy} onClick={() => router.refresh()}>{t('refresh')}</Button>
        </div>
      </form>
    </section>
  );
};
