'use client';

import type { TSignInMethods, TUser } from '@/types/auth';
import type { TClassicSettings } from '@/types/classic-settings';
import type { TPlan } from '@/types/plan';
import type { TSrsSettings } from '@/types/srs-settings';
import { useTranslations } from 'next-intl';
import React, { useEffect, useMemo, useState } from 'react';
import { PhoneBreadcrumb } from '@/components/shared/PhoneBreadcrumb';
import { cn } from '@/libs/utils';
import { ClassicSettingsSection } from './ClassicSettingsSection';
import { ProfileDangerZone } from './ProfileDangerZone';
import { ProfileIdentity } from './ProfileIdentity';
import { ProfilePlan } from './ProfilePlan';
import { ProfileSecurity } from './ProfileSecurity';
import { SettingsPageShell } from './SettingsPageShell';
import { SrsDefaultsSection } from './SrsDefaultsSection';

type ProfilePageProps = {
  currentUser?: TUser | null;
  currentPlan?: TPlan | null;
  srsSettings?: TSrsSettings | null;
  classicSettings?: TClassicSettings | null;
  signInMethods?: TSignInMethods | null;
};

// The order is the order of the tabs. Spaced repetition comes right after the account, because it is what people come back for.
// labelKey is a translation key under `settings.nav`.
const NAV_ITEMS = [
  { id: 'account', labelKey: 'account' },
  { id: 'spaced-repetition', labelKey: 'spacedRepetition' },
  { id: 'classic', labelKey: 'classic' },
  { id: 'security', labelKey: 'security' },
  { id: 'plan', labelKey: 'plan' },
  { id: 'danger', labelKey: 'danger' },
] as const;

type TabId = (typeof NAV_ITEMS)[number]['id'];

const TAB_PREFIX = 'tab-';

export const ProfilePage: React.FC<ProfilePageProps> = ({ currentUser, currentPlan, srsSettings, classicSettings, signInMethods }) => {
  const t = useTranslations('settings');
  const tNav = useTranslations('shell.nav');
  // The spaced repetition tab only exists when its settings loaded.
  const tabs = useMemo(() => NAV_ITEMS.filter(item => (item.id !== 'spaced-repetition' || Boolean(srsSettings)) && (item.id !== 'classic' || Boolean(classicSettings))), [srsSettings, classicSettings]);
  const [selected, setSelected] = useState<TabId>('account');
  const [isSrsDirty, setIsSrsDirty] = useState(false);
  const current = tabs.some(tab => tab.id === selected) ? selected : (tabs[0]?.id ?? 'account');

  // A link such as /profile#spaced-repetition opens that tab. The hash is kept in sync when a tab is picked.
  useEffect(() => {
    const fromHash = window.location.hash.slice(1);
    const match = tabs.find(tab => tab.id === fromHash);
    if (match) {
      setSelected(match.id);
    }
  }, [tabs]);

  const selectTab = (id: TabId) => {
    setSelected(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  // Arrow keys move between tabs, as the WAI-ARIA tabs pattern expects.
  const handleTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (step === 0) {
      return;
    }
    event.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    if (next) {
      selectTab(next.id);
      document.getElementById(`${TAB_PREFIX}${next.id}`)?.focus();
    }
  };

  const panel = (id: TabId, children: React.ReactNode) => (
    <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${TAB_PREFIX}${id}`} hidden={current !== id} className="min-w-0">
      {children}
    </div>
  );

  return (
    <>
      <div className="bg-background px-4 pt-2 md:hidden">
        <PhoneBreadcrumb
          className="mb-1"
          items={[{ label: tNav('dashboard'), href: '/dashboard' }]}
          current={tNav('profile')}
        />
      </div>
      <SettingsPageShell
        title={t('profile.title')}
        description={t('profile.description')}
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
          <div role="tablist" aria-label={t('tabsLabel')} aria-orientation="vertical" className="max-lg:min-w-0 lg:sticky lg:top-8 lg:self-start">
            <div className="-mx-1 flex gap-1 overflow-x-auto px-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
              {tabs.map((tab, index) => {
                const isSelected = current === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`${TAB_PREFIX}${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={`${tab.id}-panel`}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => selectTab(tab.id)}
                    onKeyDown={event => handleTabKeyDown(event, index)}
                    className={cn(
                      'flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:min-h-11 max-md:px-4',
                      isSelected
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    {t(`nav.${tab.labelKey}`)}
                    {tab.id === 'spaced-repetition' && isSrsDirty && (
                      <span aria-label={t('profile.unsavedChanges')} className="h-2 w-2 rounded-full bg-primary" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-w-0">
            {panel('account', <ProfileIdentity currentUser={currentUser} currentPlan={currentPlan} />)}
            {srsSettings && panel('spaced-repetition', <SrsDefaultsSection settings={srsSettings} onDirtyChange={setIsSrsDirty} />)}
            {classicSettings && panel('classic', <ClassicSettingsSection settings={classicSettings} />)}
            {panel('security', <ProfileSecurity signInMethods={signInMethods} />)}
            {panel('plan', <ProfilePlan role={currentUser?.role ?? ''} currentPlan={currentPlan} />)}
            {panel('danger', <ProfileDangerZone />)}
          </div>
        </div>
      </SettingsPageShell>
    </>
  );
};
