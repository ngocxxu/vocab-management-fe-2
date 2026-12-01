'use client';

import type { TVocab } from '@/types/vocab-list';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo } from 'react';

const OPEN_FEED_PARAM = 'openFeed';
const VOCAB_LIST_PATH = '/vocab-list';

function buildListUrl(params: URLSearchParams): string {
  const query = params.toString();
  return query ? `${VOCAB_LIST_PATH}?${query}` : VOCAB_LIST_PATH;
}

// The feed panel's word lives in the URL (?openFeed=<id>), so refresh and Back keep it.
// The word comes from the list data already on the page. Nothing is fetched here.
// The URL changes with window.history, not the router. Next.js keeps useSearchParams in sync
// with it, so opening or closing the panel does not reload the list from the server.
export function useOpenFeed(vocabs: TVocab[], isLoading: boolean) {
  const searchParams = useSearchParams();
  const openFeedId = searchParams.get(OPEN_FEED_PARAM);

  const feedVocab = useMemo(
    () => (openFeedId ? vocabs.find(vocab => vocab.id === openFeedId) : undefined),
    [openFeedId, vocabs],
  );

  // Reads window.location at call time, so the URL is never stale.
  const openFeed = useCallback((vocabId: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set(OPEN_FEED_PARAM, vocabId);
    window.history.pushState(null, '', buildListUrl(params));
  }, []);

  const closeFeed = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    params.delete(OPEN_FEED_PARAM);
    window.history.replaceState(null, '', buildListUrl(params));
  }, []);

  // A word that is not in the loaded list cannot be shown, so drop the param.
  useEffect(() => {
    if (!isLoading && openFeedId && !feedVocab) {
      closeFeed();
    }
  }, [closeFeed, feedVocab, isLoading, openFeedId]);

  return { feedVocab, openFeed, closeFeed };
}
