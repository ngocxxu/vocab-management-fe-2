'use client';

import { useSyncExternalStore } from 'react';

// Same breakpoint as Tailwind `md` (48rem). Matches the `max-md:` variant.
const BELOW_MD_QUERY = 'not all and (min-width: 48rem)';

function getMediaQueryList(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return null;
  }
  return window.matchMedia(BELOW_MD_QUERY);
}

function subscribe(onChange: () => void): () => void {
  const mql = getMediaQueryList();
  if (!mql) {
    return () => {};
  }
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

function getSnapshot(): boolean {
  return getMediaQueryList()?.matches ?? false;
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * True below Tailwind `md` (768px). Server render and first client render
 * return false (desktop), then the hook updates after hydration.
 */
export function useIsBelowMd(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
