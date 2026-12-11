'use client';

import type { ReactElement } from 'react';
import { DangerTriangle } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { getExamCooldownRemainingSeconds } from '@/utils/exam-cooldown';

// Owns the one-second countdown, so the trainer list does not re-render every second during the cooldown.
const ExamCooldownAlert = (): ReactElement | null => {
  const t = useTranslations();
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    const syncSecondsLeft = (): void => {
      // Read in an effect: localStorage only exists in the browser.
      // eslint-disable-next-line react-hooks-extra/no-direct-set-state-in-use-effect
      setSecondsLeft(getExamCooldownRemainingSeconds());
    };
    syncSecondsLeft();
    const interval = setInterval(syncSecondsLeft, 1000);
    return () => clearInterval(interval);
  }, []);

  if (secondsLeft <= 0) {
    return null;
  }

  return (
    <Alert className="border-border bg-warning/15">
      <DangerTriangle className="size-5 text-warning" />
      <AlertTitle>{t('trainer.cooldown.title')}</AlertTitle>
      <AlertDescription>
        {t.rich('trainer.cooldown.body', {
          seconds: secondsLeft,
          strong: chunks => <strong>{chunks}</strong>,
        })}
      </AlertDescription>
    </Alert>
  );
};

export default ExamCooldownAlert;
