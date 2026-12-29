'use server';

import type { TClassicSettings } from '@/types/classic-settings';
import { revalidatePath } from 'next/cache';
import { classicSettingsApi } from '@/utils/server-api';
import { toActionError } from './utils';

/** The Classic test settings of the current user. What the user has not set comes back as the default. */
export async function getClassicSettings(): Promise<TClassicSettings> {
  try {
    return await classicSettingsApi.get();
  } catch (error) {
    throw await toActionError(error, 'loadClassicSettings');
  }
}

/** The direction applies to Classic tests made or opened from now on. */
export async function updateClassicSettings(data: TClassicSettings): Promise<TClassicSettings> {
  try {
    const result = await classicSettingsApi.update(data);
    revalidatePath('/profile');
    return result;
  } catch (error) {
    throw await toActionError(error, 'saveClassicSettings');
  }
}
