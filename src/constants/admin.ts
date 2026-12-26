// Role and sort values the admin users table accepts. The TypeScript types are derived from these lists.
export const ADMIN_USER_ROLES = ['ADMIN', 'MEMBER', 'GUEST'] as const;

export const ADMIN_USER_SORT_FIELDS = ['createdAt', 'email'] as const;

// Plan limits: -1 means unlimited. The cap is an int32, the same bound the BE accepts.
export const ADMIN_PLAN_UNLIMITED = -1;
export const ADMIN_PLAN_MAX_LIMIT = 2_147_483_647;

// The limits a plan sets in the form. requestsPerMinute is stored by the BE but never edited here.
export const ADMIN_PLAN_LIMIT_KEYS = ['vocabPerDay', 'languageFolders', 'subjects'] as const;

// The six AI settings, as the BE stores them in the config table. Each provider key takes one of AI_PROVIDERS; each model key takes a model id.
export const AI_SETTING_KEYS = [
  'ai.provider',
  'ai.model',
  'ai.chat.provider',
  'ai.chat.model',
  'ai.audio.provider',
  'ai.audio.model',
] as const;

// The grading override saves one provider and model to every key here. Each key is ai.task.<task>. The two keys are written and reset together.
export const AI_GRADING_TASK_KEYS = ['ai.task.fill-in-blank-grading', 'ai.task.translation-evaluation'] as const;

// The providers the BE ConfigPipe accepts on save. OmniRoute is accepted but has no model list.
export const AI_PROVIDERS = ['gemini', 'openrouter', 'groq', 'omniroute', 'cloudflare'] as const;

// The providers the BE model catalog lists models for. OmniRoute is left out, so its model fields get no suggestions.
export const AI_CATALOG_PROVIDERS = ['gemini', 'openrouter', 'groq', 'cloudflare'] as const;

// Text models for chat and generation, audio models for transcription.
export const AI_CATALOG_KINDS = ['text', 'audio'] as const;

// The AI tasks the usage summary lists, in display order. They mirror the BE AI_TASK values.
export const AI_USAGE_TASKS = [
  'chat',
  'audio-transcription',
  'translation-evaluation',
  'vocab-translation',
  'multiple-choice-generation',
  'fill-in-blank-choice-generation',
  'fill-in-blank-grading',
  'dialogue-generation',
  'subject-suggestion',
] as const;

// The embedding tasks the usage summary lists. They mirror the BE embedding call tasks. Their model is fixed in code.
export const AI_USAGE_EMBEDDING_TASKS = ['vocab-embedding', 'vocab-search-embedding'] as const;

// Where a task's provider and model come from, as the BE resolver reports them.
export const AI_TASK_SOURCES = ['task', 'legacy', 'default'] as const;

// The kind of a task. It decides which default settings the task falls back to.
export const AI_TASK_KINDS = ['text', 'chat', 'audio'] as const;

// The usage window in days. The BE accepts 1 to 30, and it uses 7 when no window is sent.
export const AI_USAGE_MIN_DAYS = 1;
export const AI_USAGE_MAX_DAYS = 30;
export const AI_USAGE_DEFAULT_DAYS = 7;

// The window links shown above the custom days field.
export const AI_USAGE_PRESET_DAYS = [7, 30] as const;

// The task filters on the AI usage page. 'all' shows every task, 'with-calls' only tasks that made a call, 'idle' the rest.
export const AI_USAGE_FILTERS = ['all', 'with-calls', 'idle'] as const;

// The longest search text read from the URL. Longer text is cut, so a long ?q= does not reach the table.
export const AI_USAGE_QUERY_MAX_LENGTH = 100;
