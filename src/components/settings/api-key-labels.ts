import type { TApiKey } from '@/types/api-key';

// Scope values are sent to the backend as they are; only the label shown in the UI is translated.
export const SCOPE_LABEL_KEYS: Record<string, string> = {
  QUICK_ADD_VOCAB: 'quickAdd',
};

export function getFolderLabel(apiKey: TApiKey): string {
  return apiKey.languageFolder
    ? `${apiKey.languageFolder.name} (${apiKey.languageFolder.sourceLanguageCode} → ${apiKey.languageFolder.targetLanguageCode})`
    : '—';
}
