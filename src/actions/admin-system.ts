'use server';

import { revalidatePath } from 'next/cache';
import { logger } from '@/libs/Logger';
import { AI_GRADING_TASK_KEYS } from '@/constants/admin';
import { aiEmbeddingTargetInputSchema, aiModelCatalogInputSchema, aiRoutingInputSchema, aiTaskSummarySchema, aiTaskUsageInputSchema, parseAdminEmbeddingStatus } from '@/libs/validations/ai-settings';
import type { TAdminEmbeddingStatusResult, TAiCatalogKind, TAiCatalogProvider, TAiConfigKey, TAiModelCatalog, TAiSettingKey, TAiTaskOverride, TAiTaskUsageResult } from '@/types/admin';
import { BackendRequestError, isBackendNotFound } from '@/utils/backend-request-error';
import { cacheApi, configApi } from '@/utils/server-api';
import { requireAdmin } from './auth';
import { toActionError, translateError } from './utils';

const SYSTEM_PATH = '/admin/system';
const HTTP_TOO_MANY_REQUESTS = 429;

// A key that is already gone is already reset, so a 404 on delete is not a failure.
async function deleteSettingIfSet(key: TAiConfigKey): Promise<void> {
  try {
    await configApi.deleteSystem(key);
  } catch (error) {
    if (!isBackendNotFound(error)) {
      throw error;
    }
  }
}

// A null value resets the key, so the env default applies again. A reset of a key that is already gone is not a failure.
async function writeAiSetting(key: TAiConfigKey, value: string | TAiTaskOverride | null): Promise<void> {
  if (value === null) {
    await deleteSettingIfSet(key);
    return;
  }

  await configApi.setSystem(key, value);
}

export type TAdminAiRoutingInput = {
  settings: { key: TAiSettingKey; value: string | null }[];
  /** A full override for every grading key, null to reset them, or undefined to leave them as they are. */
  grading?: TAiTaskOverride | null;
};

/**
 * Saves the whole Model routing card in one action: the changed settings first, then the grading override.
 * Each write sets or deletes one key, so a retry after a partial failure is safe.
 */
export async function saveAdminAiRouting(input: TAdminAiRoutingInput): Promise<void> {
  await requireAdmin();
  const parsedInput = aiRoutingInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error(await translateError('adminInvalidInput'));
  }

  const { settings, grading } = parsedInput.data;
  try {
    for (const { key, value } of settings) {
      await writeAiSetting(key, value);
    }
    if (grading !== undefined) {
      for (const key of AI_GRADING_TASK_KEYS) {
        await writeAiSetting(key, grading);
      }
    }
    revalidatePath(SYSTEM_PATH);
  } catch (error) {
    throw await toActionError(error, 'adminSaveAiSetting');
  }
}

/** Models one provider reports, for the model suggestions. Read-only, so the page is not refreshed. */
export async function listAdminAiModels(input: { provider: TAiCatalogProvider; kind: TAiCatalogKind }): Promise<TAiModelCatalog> {
  await requireAdmin();
  const parsedInput = aiModelCatalogInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error(await translateError('adminInvalidInput'));
  }

  try {
    return await configApi.listModels(parsedInput.data.provider, parsedInput.data.kind);
  } catch (error) {
    throw await toActionError(error, 'adminListAiModels');
  }
}

/**
 * Reads AI task usage for a window of days. A rate limit and a failed call come back as statuses, so the block can show each one.
 * A reply that does not match the contract is logged by its field paths only, not by its content.
 */
export async function getAdminAiTaskSummary(input: { days: number }): Promise<TAiTaskUsageResult> {
  await requireAdmin();
  const parsedInput = aiTaskUsageInputSchema.safeParse(input);
  if (!parsedInput.success) {
    return { status: 'error' };
  }

  try {
    const reply = await configApi.aiTaskSummary(parsedInput.data.days);
    const parsedReply = aiTaskSummarySchema.safeParse(reply);
    if (!parsedReply.success) {
      logger.error('AI task usage reply does not match the contract:', { paths: parsedReply.error.issues.map(issue => issue.path.map(String).join('.')) });
      return { status: 'error' };
    }

    return { status: 'ok', summary: parsedReply.data };
  } catch (error) {
    if (error instanceof BackendRequestError && error.statusCode === HTTP_TOO_MANY_REQUESTS) {
      return { status: 'rate-limited' };
    }

    logger.error('Failed to load AI task usage:', { error });
    return { status: 'error' };
  }
}

/** Clears every app cache prefix. The whole Redis database is never flushed from here. */
export async function clearAdminCaches(): Promise<void> {
  await requireAdmin();

  try {
    await cacheApi.clear();
    revalidatePath(SYSTEM_PATH);
  } catch (error) {
    throw await toActionError(error, 'adminClearCache');
  }
}

/** Reads the embedding model state for the card. A failed read comes back as a status, so the rest of the page still shows. */
export async function getAdminEmbeddingStatus(): Promise<TAdminEmbeddingStatusResult> {
  await requireAdmin();

  try {
    const result = parseAdminEmbeddingStatus(await configApi.getEmbedding());
    if (result.status === 'error') {
      logger.error('Embedding status reply does not match the contract.');
    }

    return result;
  } catch (error) {
    logger.error('Failed to load embedding status:', { error });
    return { status: 'error' };
  }
}

/** Picks the model to build. Picking the serving model cancels a running build. Search keeps the current model until the build finishes. */
export async function saveAdminEmbeddingTarget(input: { target: string }): Promise<void> {
  await requireAdmin();
  const parsedInput = aiEmbeddingTargetInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error(await translateError('adminInvalidInput'));
  }

  try {
    await configApi.setEmbedding(parsedInput.data.target);
    revalidatePath(SYSTEM_PATH);
  } catch (error) {
    throw await toActionError(error, 'adminSaveEmbedding');
  }
}
