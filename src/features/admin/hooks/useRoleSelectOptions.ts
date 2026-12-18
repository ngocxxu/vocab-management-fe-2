import type { TResponsiveSelectOption } from '@/shared/ui/responsive-select';
import { useTranslations } from 'next-intl';
import { ADMIN_USER_ROLES } from '@/constants/admin';

/** One option per admin role. Shared by the row role select and the role filter. */
export function useRoleSelectOptions(): TResponsiveSelectOption[] {
  const t = useTranslations('admin.users');
  return ADMIN_USER_ROLES.map(role => ({ value: role, label: t(`roles.${role}`) }));
}
