import type { TAiSettingKey, TAiSettings, TAiTaskOverride } from '@/types/admin';
import { AI_PROVIDERS } from '@/constants/admin';
import { toSettingValue } from './ai-setting-draft';

/** The four rows of Model routing. Grading writes the ai.task.* keys. The other three write the ai.* settings. */
export type TRoutingRowId = 'default' | 'chat' | 'audio' | 'grading';

/** A row's draft. An empty provider or model means the env default. */
export type TRoutingDraft = {
  provider: string;
  model: string;
};

export type TRoutingDrafts = Record<TRoutingRowId, TRoutingDraft>;

/** A setting change one save writes: a value, or null to reset the key. */
export type TRoutingSettingChange = {
  key: TAiSettingKey;
  value: string | null;
};

export type TRoutingPlan = {
  /** Only the settings whose draft differs from the stored value. */
  settings: TRoutingSettingChange[];
  /** The grading override to write, null to reset it, or undefined when it did not change. */
  grading: TAiTaskOverride | null | undefined;
  /** True when a grading row has only a provider or only a model. Save stays off until it is fixed. */
  isInvalid: boolean;
};

// The setting keys of the three rows that write ai.* settings.
export const ROUTING_SETTING_KEYS = {
  default: { provider: 'ai.provider', model: 'ai.model' },
  chat: { provider: 'ai.chat.provider', model: 'ai.chat.model' },
  audio: { provider: 'ai.audio.provider', model: 'ai.audio.model' },
} as const satisfies Record<Exclude<TRoutingRowId, 'grading'>, { provider: TAiSettingKey; model: TAiSettingKey }>;

/** The drafts a row starts with: the stored values, or empty when the row follows the env default. */
export function toRoutingDrafts(settings: TAiSettings, grading: TAiTaskOverride | null): TRoutingDrafts {
  return {
    default: { provider: settings['ai.provider'] ?? '', model: settings['ai.model'] ?? '' },
    chat: { provider: settings['ai.chat.provider'] ?? '', model: settings['ai.chat.model'] ?? '' },
    audio: { provider: settings['ai.audio.provider'] ?? '', model: settings['ai.audio.model'] ?? '' },
    grading: { provider: grading?.provider ?? '', model: grading?.model ?? '' },
  };
}

/** The drafts after Reset all: every row follows the env default. */
export function toEnvDefaultDrafts(): TRoutingDrafts {
  const empty = { provider: '', model: '' };
  return { default: empty, chat: empty, audio: empty, grading: empty };
}

/** A grading draft as an override: both fields set, or both empty for a reset. Anything else is invalid. */
function toGradingDesired(draft: TRoutingDraft): { override: TAiTaskOverride | null; isInvalid: boolean } {
  const provider = AI_PROVIDERS.find(value => value === draft.provider);
  const model = toSettingValue(draft.model);

  if (draft.provider === '' && model === null) {
    return { override: null, isInvalid: false };
  }

  if (provider && model !== null) {
    return { override: { provider, model }, isInvalid: false };
  }

  return { override: null, isInvalid: true };
}

function isSameOverride(a: TAiTaskOverride | null, b: TAiTaskOverride | null): boolean {
  if (a === null || b === null) {
    return a === b;
  }

  return a.provider === b.provider && a.model === b.model;
}

/**
 * What one save writes. A setting appears only when its draft differs from the stored value.
 * A blank draft means the env default, so its value is null. Grading is a single override, so it is written only when it changed.
 */
export function planRoutingSave(drafts: TRoutingDrafts, settings: TAiSettings, grading: TAiTaskOverride | null): TRoutingPlan {
  const changes: TRoutingSettingChange[] = [];

  for (const row of ['default', 'chat', 'audio'] as const) {
    const keys = ROUTING_SETTING_KEYS[row];
    const providerValue = drafts[row].provider === '' ? null : drafts[row].provider;
    const modelValue = toSettingValue(drafts[row].model);

    if (providerValue !== settings[keys.provider]) {
      changes.push({ key: keys.provider, value: providerValue });
    }
    if (modelValue !== settings[keys.model]) {
      changes.push({ key: keys.model, value: modelValue });
    }
  }

  const desired = toGradingDesired(drafts.grading);
  const isGradingChanged = !isSameOverride(desired.override, grading);

  return {
    settings: changes,
    grading: isGradingChanged && !desired.isInvalid ? desired.override : undefined,
    isInvalid: desired.isInvalid,
  };
}

/** Whether a save would write anything. */
export function isRoutingDirty(plan: TRoutingPlan): boolean {
  return plan.settings.length > 0 || plan.grading !== undefined;
}
