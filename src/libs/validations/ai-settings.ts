import type { TAdminEmbeddingStatus, TAdminEmbeddingStatusResult, TAiTaskOverride, TAiTaskUsageSummary } from '@/types/admin';
import { AI_CATALOG_KINDS, AI_CATALOG_PROVIDERS, AI_PROVIDERS, AI_TASK_KINDS, AI_TASK_SOURCES, AI_USAGE_EMBEDDING_TASKS, AI_USAGE_MAX_DAYS, AI_USAGE_MIN_DAYS, AI_USAGE_TASKS } from '@/constants/admin';
import { z } from 'zod';

export const AI_MODEL_MAX_LENGTH = 120;

const PROVIDER_KEYS = ['ai.provider', 'ai.chat.provider', 'ai.audio.provider'] as const;
const MODEL_KEYS = ['ai.model', 'ai.chat.model', 'ai.audio.model'] as const;
// One save writes at most one value per setting key.
const AI_MODEL_SETTING_COUNT = PROVIDER_KEYS.length + MODEL_KEYS.length;

const providerSettingSchema = z.object({
  key: z.enum(PROVIDER_KEYS),
  value: z.enum(AI_PROVIDERS).nullable(),
});

// A blank model means the env default, so it is stored as null, the same as a reset.
const modelSettingSchema = z.object({
  key: z.enum(MODEL_KEYS),
  value: z.string().trim().max(AI_MODEL_MAX_LENGTH).nullable().transform(value => value || null),
});

export const aiSettingInputSchema = z.union([providerSettingSchema, modelSettingSchema]);

// A grading override is a full provider and model, or null to reset every grading key. A blank model is refused: the BE needs one.
const aiGradingOverrideSchema = z.object({
  provider: z.enum(AI_PROVIDERS),
  model: z.string().trim().min(1).max(AI_MODEL_MAX_LENGTH),
});

export const aiGradingOverrideInputSchema = aiGradingOverrideSchema.nullable();

// One Model routing save: the setting changes, then the grading override. An absent grading means it did not change.
export const aiRoutingInputSchema = z.object({
  settings: z.array(aiSettingInputSchema).max(AI_MODEL_SETTING_COUNT),
  grading: aiGradingOverrideInputSchema.optional(),
});

/** Reads a stored ai.task value. A value that is not a full provider and model reads as null, so the grading row shows as unset. */
export function parseAiGradingOverride(value: unknown): TAiTaskOverride | null {
  const parsed = aiGradingOverrideSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

// Only providers the BE model catalog can list. A query for OmniRoute is refused before the call.
export const aiModelCatalogInputSchema = z.object({
  provider: z.enum(AI_CATALOG_PROVIDERS),
  kind: z.enum(AI_CATALOG_KINDS),
});

// The window the usage block sends: a whole number of days from 1 to 30.
export const aiTaskUsageInputSchema = z.object({
  days: z.number().int().min(AI_USAGE_MIN_DAYS).max(AI_USAGE_MAX_DAYS),
});

const aiTaskUsageRowSchema = z.object({
  provider: z.string(),
  model: z.string(),
  calls: z.number().int().nonnegative(),
  ok: z.number().int().nonnegative(),
  timeout: z.number().int().nonnegative(),
  cancelled: z.number().int().nonnegative(),
  rejected: z.number().int().nonnegative(),
  error: z.number().int().nonnegative(),
  successRate: z.number().min(0).max(1).nullable(),
  latencyP50Ms: z.number().nonnegative().nullable(),
  latencyP95Ms: z.number().nonnegative().nullable(),
  lastUsedAt: z.iso.datetime(),
});

const aiTaskOverrideSchema = z.object({
  provider: z.enum(AI_PROVIDERS),
  model: z.string(),
});

const aiTaskEffectiveSchema = aiTaskOverrideSchema.extend({
  source: z.enum(AI_TASK_SOURCES),
});

const aiTaskGroupSchema = z.object({
  task: z.enum(AI_USAGE_TASKS),
  kind: z.enum(AI_TASK_KINDS),
  configured: aiTaskOverrideSchema.nullable(),
  effective: aiTaskEffectiveSchema.nullable(),
  usage: z.array(aiTaskUsageRowSchema),
});

const aiEmbeddingUsageGroupSchema = z.object({
  task: z.enum(AI_USAGE_EMBEDDING_TASKS),
  usage: z.array(aiTaskUsageRowSchema),
});

// The usage reply crosses the network, so it is checked here before the admin block renders it.
export const aiTaskSummarySchema: z.ZodType<TAiTaskUsageSummary> = z.object({
  days: z.number().int().min(AI_USAGE_MIN_DAYS).max(AI_USAGE_MAX_DAYS),
  since: z.iso.datetime(),
  tasks: z.array(aiTaskGroupSchema),
  embeddings: z.array(aiEmbeddingUsageGroupSchema),
});

const EMBEDDING_KEY_MAX_LENGTH = 64;

const embeddingModelSchema = z.object({
  key: z.string(),
  provider: z.string(),
  model: z.string(),
  dimensions: z.number().int().positive(),
});

const embeddingProgressSchema = z.object({
  total: z.number().int().nonnegative(),
  pending: z.number().int().nonnegative(),
  failing: z.number().int().nonnegative(),
});

// Checks the embedding reply before the admin card renders it. The BE decides which keys exist.
export const adminEmbeddingStatusSchema: z.ZodType<TAdminEmbeddingStatus> = z.object({
  serving: embeddingModelSchema,
  target: embeddingModelSchema,
  isBuilding: z.boolean(),
  progress: embeddingProgressSchema.nullable(),
  models: z.array(embeddingModelSchema),
});

// The model key the admin picks. The BE refuses a key that is not in its registry.
export const aiEmbeddingTargetInputSchema = z.object({
  target: z.string().trim().min(1).max(EMBEDDING_KEY_MAX_LENGTH),
});

/** Turns a raw reply into a status result. A reply that does not match is an error result, not a thrown exception. */
export function parseAdminEmbeddingStatus(reply: unknown): TAdminEmbeddingStatusResult {
  const parsed = adminEmbeddingStatusSchema.safeParse(reply);
  return parsed.success ? { status: 'ok', embedding: parsed.data } : { status: 'error' };
}
