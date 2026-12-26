import type {
  ADMIN_USER_ROLES,
  ADMIN_USER_SORT_FIELDS,
  AI_CATALOG_KINDS,
  AI_CATALOG_PROVIDERS,
  AI_GRADING_TASK_KEYS,
  AI_PROVIDERS,
  AI_SETTING_KEYS,
  AI_TASK_KINDS,
  AI_TASK_SOURCES,
  AI_USAGE_EMBEDDING_TASKS,
  AI_USAGE_FILTERS,
  AI_USAGE_TASKS,
} from '@/constants/admin';

// Mirrors the backend admin responses (GET /admin/stats, /admin/users). Keep in step with the BE DTOs.
export type TAdminUserRole = (typeof ADMIN_USER_ROLES)[number];

export type TAdminUsersSortBy = (typeof ADMIN_USER_SORT_FIELDS)[number];

type TAdminStatsSignupDay = {
  /** YYYY-MM-DD, UTC. */
  date: string;
  count: number;
};

export type TAdminStats = {
  users: {
    total: number;
    active: number;
    inactive: number;
    byRole: Record<TAdminUserRole, number>;
    new7d: number;
    new30d: number;
  };
  /** Exactly 30 entries, oldest first, zero-filled. */
  signupsDaily: TAdminStatsSignupDay[];
  content: {
    vocabs: number;
    trainers: number;
    examResults: number;
    reviews7d: number;
  };
  ops: {
    jobFailures24h: number;
  };
};

export type TAdminUser = {
  id: string;
  email: string;
  phone?: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: TAdminUserRole;
  isActive: boolean;
  /** Whether the user may use the public MCP endpoint. Set by an admin. */
  mcpAccess: boolean;
  /** ISO date string as sent by the API. */
  createdAt: string;
  updatedAt: string;
};

export type TAdminUsersQuery = {
  page: number;
  pageSize: number;
  q?: string;
  role?: TAdminUserRole;
  isActive?: boolean;
  sortBy: TAdminUsersSortBy;
  sortOrder: 'asc' | 'desc';
};

/** At least one field is sent; the BE rejects an empty change. */
export type TUpdateAdminUserInput = {
  role?: TAdminUserRole;
  isActive?: boolean;
  mcpAccess?: boolean;
};

type TAdminPlanLimits = {
  /** -1 means unlimited. */
  vocabPerDay: number;
  languageFolders: number;
  subjects: number;
  /** Stored by the BE and never shown in the form. Absent on a plan created from the form. */
  requestsPerMinute?: number;
};

/** One plan row from GET /admin/plans, inactive plans included. */
export type TAdminPlan = {
  id: string;
  role: TAdminUserRole;
  name: string;
  price: number | null;
  priceLabel: string;
  limits: TAdminPlanLimits;
  features: string[];
  stripePriceId: string | null;
  sortOrder: number;
  isActive: boolean;
};

/** Edit form state. Features are the textarea text, one per line. */
export type TAdminPlanFormValues = {
  name: string;
  priceLabel: string;
  price: number | null;
  limits: Omit<TAdminPlanLimits, 'requestsPerMinute'>;
  featuresText: string;
  stripePriceId: string;
  sortOrder: number;
  isActive: boolean;
};

/** The fields a plan write sends. The BE replaces the whole limits object, so a full write must carry requestsPerMinute. */
export type TAdminPlanPayload = Omit<TAdminPlan, 'id' | 'role'>;

export type TCreateAdminPlanInput = TAdminPlanPayload & { role: TAdminUserRole };

/** At least one field is sent; the BE rejects an empty change. */
export type TUpdateAdminPlanInput = Partial<TAdminPlanPayload>;

/** Form input for a language. The code is read-only once the language exists. */
export type TAdminLanguageInput = {
  code: string;
  name: string;
};

export type TAdminWordTypeInput = {
  name: string;
  description: string;
};

/** One language from GET /admin/languages, with how many vocabs and folders use it. */
export type TAdminLanguage = {
  id: string;
  code: string;
  name: string;
  vocabCount: number;
  folderCount: number;
  createdAt: string;
  updatedAt: string;
};

/** One word type from GET /admin/word-types, with how many text targets use it. */
export type TAdminWordType = {
  id: string;
  name: string;
  description: string;
  textTargetCount: number;
  createdAt: string;
  updatedAt: string;
};

/** Who a broadcast reaches. Mirrors the BE BroadcastTarget. */
type TBroadcastTarget = 'ALL' | 'ROLE' | 'USERS';

/** Body of POST /notifications/broadcast. Only the fields the chosen target uses are sent. */
export type TBroadcastPayload = {
  message: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  /** ISO instant. */
  expiresAt: string;
  target: TBroadcastTarget;
  role?: TAdminUserRole;
  userIds?: string[];
};

/** Reply to POST /notifications/broadcast. The recipient list is never returned. */
export type TBroadcastResult = {
  count: number;
};

/** One row from GET /notifications/broadcasts. The recipient count stands in for the list. */
export type TBroadcastHistoryItem = {
  id: string;
  message: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  isActive: boolean;
  /** ISO date string as sent by the API. */
  expiresAt: string;
  createdAt: string;
  recipientCount: number;
};

/** One of the six AI settings. Provider keys take a provider; model keys take a model name. */
export type TAiSettingKey = (typeof AI_SETTING_KEYS)[number];

export type TAiCatalogProvider = (typeof AI_CATALOG_PROVIDERS)[number];

export type TAiCatalogKind = (typeof AI_CATALOG_KINDS)[number];

/** One model a provider reports. The name is the id unless the provider gives a display name. */
export type TAiModel = {
  id: string;
  name: string;
};

/** Reply to GET /config/ai-models. When `degraded` is true the provider could not be reached, so `models` is the last good list or empty. */
export type TAiModelCatalog = {
  provider: TAiCatalogProvider;
  kind: TAiCatalogKind;
  models: TAiModel[];
  degraded: boolean;
};

/** Stored value of each AI setting. Null means unset, so the env default applies. */
export type TAiSettings = Record<TAiSettingKey, string | null>;

/** A key the grading override writes: ai.task.<task>. */
export type TAiGradingKey = (typeof AI_GRADING_TASK_KEYS)[number];

/** A task's own provider and model. Null means the grading tasks follow the default row. */
export type TAiTaskOverride = {
  provider: TAiProvider;
  model: string;
};

/** Every key the AI settings actions can write: the six settings and the grading override keys. */
export type TAiConfigKey = TAiSettingKey | TAiGradingKey;

/** One embedding model from the BE registry. The key is what the admin picks. */
export type TAdminEmbeddingModel = {
  key: string;
  provider: string;
  model: string;
  dimensions: number;
};

/** Build progress of the target model, from GET /config/embedding. `pending` counts rows not built yet, `failing` the ones that keep failing. */
export type TAdminEmbeddingProgress = {
  total: number;
  pending: number;
  failing: number;
};

/** Reply to GET and PUT /config/embedding. Progress is null when no build runs (serving equals target). */
export type TAdminEmbeddingStatus = {
  serving: TAdminEmbeddingModel;
  target: TAdminEmbeddingModel;
  isBuilding: boolean;
  progress: TAdminEmbeddingProgress | null;
  models: TAdminEmbeddingModel[];
};

/** Result of a status read. A failed read comes back as a status, so the poll can keep the last good one. */
export type TAdminEmbeddingStatusResult = { status: 'ok'; embedding: TAdminEmbeddingStatus } | { status: 'error' };

/** Reply to GET /config/system/:key. Only the value is read here. */
export type TSystemConfig = {
  key: string;
  value: unknown;
};

/** Reply to GET /cache/stats: each Redis key prefix with the number of keys under it. */
export type TCacheStats = Record<string, number>;

/** One row of the cache table. */
export type TCacheRow = {
  prefix: string;
  count: number;
};

/** A provider the AI settings and the usage summary name. */
export type TAiProvider = (typeof AI_PROVIDERS)[number];

/** An AI task the usage summary lists. Mirrors the BE AI_TASK values. */
export type TAiUsageTask = (typeof AI_USAGE_TASKS)[number];

/** An embedding task the usage summary lists. Its model is fixed in code, so it has no task setting. */
export type TAiUsageEmbeddingTask = (typeof AI_USAGE_EMBEDDING_TASKS)[number];

/** A task filter on the AI usage page. */
export type TAiUsageFilter = (typeof AI_USAGE_FILTERS)[number];

/** Where a task's provider and model come from: its own setting, the chat or audio setting, or the default. */
export type TAiTaskSource = (typeof AI_TASK_SOURCES)[number];

/** The kind of a task. It decides which default settings the task falls back to. */
export type TAiTaskKind = (typeof AI_TASK_KINDS)[number];

/** One row of the usage table: the calls one task made with one provider and model in the window. */
export type TAiTaskUsageItem = {
  /** The raw provider string from the BE. Known providers get a name, others show as text. */
  provider: string;
  /** The raw model id from the call log. A failed model lookup is logged as 'unknown'. */
  model: string;
  calls: number;
  ok: number;
  timeout: number;
  cancelled: number;
  rejected: number;
  error: number;
  /** ok / calls, from 0 to 1. Null when there are no calls. */
  successRate: number | null;
  /** Median and 95th percentile of successful calls, in milliseconds. Null when no call succeeded. */
  latencyP50Ms: number | null;
  latencyP95Ms: number | null;
  /** ISO instant, UTC. */
  lastUsedAt: string;
};

/** One AI task with its configured and effective provider and model, and its usage rows. */
export type TAiTaskUsageGroup = {
  task: TAiUsageTask;
  kind: TAiTaskKind;
  /** The task's own override, or null when it uses the defaults. */
  configured: { provider: TAiProvider; model: string } | null;
  /** What the task uses now. Null when the BE cannot resolve a provider for the task. The BE logs a warning then. */
  effective: { provider: TAiProvider; model: string; source: TAiTaskSource } | null;
  usage: TAiTaskUsageItem[];
};

/** One embedding task with its usage rows. */
type TAiEmbeddingUsageGroup = {
  task: TAiUsageEmbeddingTask;
  usage: TAiTaskUsageItem[];
};

/** Reply to GET /config/ai-tasks. Counts all users, so only the admin system page shows it. */
export type TAiTaskUsageSummary = {
  days: number;
  /** ISO instant, UTC: where the window starts. */
  since: string;
  tasks: TAiTaskUsageGroup[];
  embeddings: TAiEmbeddingUsageGroup[];
};

/** A usage request that loaded. */
type TAiTaskUsageLoaded = { status: 'ok'; summary: TAiTaskUsageSummary };

/** A usage request that did not load: a rate limit, or any other failed call. */
type TAiTaskUsageFailed = { status: 'rate-limited' } | { status: 'error' };

/** What the usage block gets back. A rate limit and a failed call are statuses, not thrown errors. */
export type TAiTaskUsageResult = TAiTaskUsageLoaded | TAiTaskUsageFailed;
