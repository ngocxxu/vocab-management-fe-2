'use client';

import type { TAdminEmbeddingStatus } from '@/types/admin';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getAdminEmbeddingStatus } from '@/actions/admin-system';

// One poll every 15 seconds stays far under the per-user rate limit.
const POLL_INTERVAL_MS = 15_000;

type TPolledStatus = {
  // The server state the poll started from. A refresh gives a new object, which drops this poll result.
  source: TAdminEmbeddingStatus;
  status: TAdminEmbeddingStatus;
};

/**
 * The embedding state the card shows. While a build runs it polls the status.
 * When the build ends it refreshes the page, so the server props catch up.
 */
export function useEmbeddingStatus(initial: TAdminEmbeddingStatus): TAdminEmbeddingStatus {
  const router = useRouter();
  const [polled, setPolled] = useState<TPolledStatus | null>(null);
  const current = polled?.source === initial ? polled.status : initial;

  useEffect(() => {
    if (!current.isBuilding) {
      return undefined;
    }

    const poll = async (): Promise<void> => {
      const result = await getAdminEmbeddingStatus();
      if (result.status !== 'ok') {
        return;
      }

      if (!result.embedding.isBuilding) {
        router.refresh();
      }
      setPolled({ source: initial, status: result.embedding });
    };

    const intervalId = setInterval(() => {
      void poll();
    }, POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [current.isBuilding, initial, router]);

  return current;
}
