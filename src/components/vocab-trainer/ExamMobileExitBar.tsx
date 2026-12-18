'use client';

import { AltArrowLeft } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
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

const TRAINER_LIST_PATH = '/vocab-trainer';

type ExamMobileExitBarProps = {
  /** True when the user has already answered at least one question. */
  hasProgress: boolean;
};

/**
 * Phone-only exit bar for the exam screens. The app header and tab bar are hidden on exam routes,
 * so this bar is the only way back. It asks first when answers would be lost. Hidden from md up.
 */
const ExamMobileExitBar: React.FC<ExamMobileExitBarProps> = ({ hasProgress }) => {
  const t = useTranslations('trainer.exam.exit');
  const router = useRouter();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const handleBack = () => {
    if (hasProgress) {
      setIsConfirmOpen(true);
      return;
    }
    router.push(TRAINER_LIST_PATH);
  };

  return (
    <div className="pt-safe sticky top-0 z-30 border-b border-border bg-card md:hidden">
      <div className="flex items-center px-2">
        <Button variant="ghost" onClick={handleBack} className="px-3">
          <AltArrowLeft size={20} weight="BoldDuotone" aria-hidden="true" />
          {t('back')}
        </Button>
      </div>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('leaveTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('leaveDescription')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('keepGoing')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.push(TRAINER_LIST_PATH)}>
              {t('leave')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ExamMobileExitBar;
