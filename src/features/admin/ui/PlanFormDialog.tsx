'use client';

import type { TAdminPlan, TAdminPlanFormValues, TAdminUserRole } from '@/types/admin';
import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { FormProvider, useForm } from 'react-hook-form';
import { adminPlanFormSchema } from '@/libs/validations/admin';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { toPlanFormValues } from '../utils/admin-plans';
import { PlanDetailFields, PlanExtraFields, PlanLimitFields } from './PlanFormFields';

type TPlanFormDialogProps = Readonly<{
  role: TAdminUserRole;
  plan?: TAdminPlan;
  isPending: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: TAdminPlanFormValues) => void;
}>;

/** Create or edit one plan. The role is fixed by the card that opened the dialog. */
export function PlanFormDialog({ role, plan, isPending, onOpenChange, onSubmit }: TPlanFormDialogProps) {
  const t = useTranslations('admin.plans');
  const tUsers = useTranslations('admin.users');
  const form = useForm<TAdminPlanFormValues>({
    resolver: zodResolver(adminPlanFormSchema),
    defaultValues: toPlanFormValues(plan),
    mode: 'onChange',
  });
  const roleName = tUsers(`roles.${role}`);
  const hasErrors = Object.keys(form.formState.errors).length > 0;

  const formId = useId();

  return (
    <Dialog open onOpenChange={onOpenChange}>
      {/* Phone: full-screen page with its own top bar (Cancel / Save). Desktop: centred dialog with footer. */}
      <DialogContent mobileFullScreen className="max-md:flex max-md:flex-col max-md:gap-0 max-md:overflow-y-auto max-md:!p-0 sm:max-w-lg">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b bg-background px-4 py-3 md:hidden">
          <Button type="button" variant="outline" className="h-11" disabled={isPending} onClick={() => onOpenChange(false)}>
            {t('dialog.cancel')}
          </Button>
          <Button type="submit" form={formId} className="h-11" disabled={isPending}>
            {t('dialog.save')}
          </Button>
        </div>
        <FormProvider {...form}>
          <form id={formId} onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5 max-md:p-4">
            <DialogHeader>
              <DialogTitle>{plan ? t('dialog.editTitle', { role: roleName }) : t('dialog.createTitle', { role: roleName })}</DialogTitle>
              <DialogDescription>{t('dialog.description')}</DialogDescription>
            </DialogHeader>

            {hasErrors && <p role="alert" className="text-sm text-destructive">{t('validation.invalid')}</p>}

            <PlanDetailFields />
            <PlanLimitFields />
            <PlanExtraFields />

            <DialogFooter className="max-md:hidden">
              <Button type="button" variant="outline" disabled={isPending} onClick={() => onOpenChange(false)}>
                {t('dialog.cancel')}
              </Button>
              <Button type="submit" disabled={isPending}>
                {t('dialog.save')}
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
