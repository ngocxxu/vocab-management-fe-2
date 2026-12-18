import type { TAdminUserRole } from '@/types/admin';
import type { TAdminUsersUrlUpdate } from '../utils/admin-users-query';
import { Filter } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { Button } from '@/shared/ui/button';
import { ResponsivePopover } from '@/shared/ui/responsive-popover';
import { ResponsiveSelect } from '@/shared/ui/responsive-select';
import { useRoleSelectOptions } from '../hooks/useRoleSelectOptions';

const ALL = 'all';

type TAdminUsersFiltersProps = Readonly<{
  role?: TAdminUserRole;
  isActive?: boolean;
  onChange: (updates: TAdminUsersUrlUpdate) => void;
}>;

/** Role and status filters. Each change goes to the URL through `onChange`. */
export function AdminUsersFilters({ role, isActive, onChange }: TAdminUsersFiltersProps) {
  const t = useTranslations('admin.users');
  const roleOptions = useRoleSelectOptions();
  return (
    <div className="flex flex-wrap gap-2">
      <ResponsiveSelect
        value={role ?? ALL}
        options={[{ value: ALL, label: t('filters.allRoles') }, ...roleOptions]}
        aria-label={t('filters.role')}
        triggerClassName="h-9 w-40 bg-card/80"
        onValueChange={value => onChange({ role: value === ALL ? undefined : value })}
      />
      <ResponsiveSelect
        value={isActive === undefined ? ALL : String(isActive)}
        options={[
          { value: ALL, label: t('filters.allStatuses') },
          { value: 'true', label: t('filters.active') },
          { value: 'false', label: t('filters.deactivated') },
        ]}
        aria-label={t('filters.status')}
        triggerClassName="h-9 w-40 bg-card/80"
        onValueChange={value => onChange({ isActive: value === ALL ? undefined : value })}
      />
    </div>
  );
}

/**
 * Phone only: icon-only filter button right of the search, opening the filters in a sheet.
 * Desktop has no trigger, so the table renders it inside a `md:hidden` wrapper.
 */
export function AdminUsersFilterPopover(props: TAdminUsersFiltersProps) {
  const t = useTranslations('admin.users');
  return (
    <ResponsivePopover
      title={t('filters.button')}
      align="end"
      contentClassName="w-72"
      trigger={(
        <Button
          variant="outline"
          aria-label={t('filters.button')}
          className="h-11 w-11 shrink-0 rounded-xl bg-card/80 px-0 backdrop-blur-sm"
        >
          <Filter size={16} weight="BoldDuotone" />
        </Button>
      )}
    >
      <AdminUsersFilters {...props} />
    </ResponsivePopover>
  );
}
