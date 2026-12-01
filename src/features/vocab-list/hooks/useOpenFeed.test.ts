// @vitest-environment jsdom
import type { TVocab } from '@/types/vocab-list';
import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useOpenFeed } from './useOpenFeed';

const { routerMock, searchParamsState, readRouter, readSearchParams } = vi.hoisted(() => {
  const routerMock = { push: vi.fn(), replace: vi.fn(), refresh: vi.fn() };
  const searchParamsState = { current: new URLSearchParams() };
  return {
    routerMock,
    searchParamsState,
    readRouter: () => routerMock,
    readSearchParams: () => searchParamsState.current,
  };
});

vi.mock('next/navigation', () => ({
  useRouter: readRouter,
  useSearchParams: readSearchParams,
}));

// The real replaceState, used only for test setup, so setup calls are not counted by the spies.
const nativeReplaceState = window.history.replaceState.bind(window.history);

function makeVocab(id: string): TVocab {
  return { id, sourceLanguageCode: 'en', targetLanguageCode: 'vi', textSource: id, textTargets: [] };
}

// Sets the query for both the mocked useSearchParams and the browser URL the hook reads.
function setQuery(query: string) {
  searchParamsState.current = new URLSearchParams(query);
  nativeReplaceState(null, '', query ? `/vocab-list?${query}` : '/vocab-list');
}

describe('useOpenFeed', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window.history, 'pushState');
    vi.spyOn(window.history, 'replaceState');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('returns the word whose id is in openFeed', () => {
    setQuery('openFeed=b');

    const { result } = renderHook(() => useOpenFeed([makeVocab('a'), makeVocab('b')], false));

    expect(result.current.feedVocab?.id).toBe('b');
  });

  it('returns no word and changes nothing when openFeed is absent', () => {
    setQuery('view=collapse');

    const { result } = renderHook(() => useOpenFeed([makeVocab('a')], false));

    expect(result.current.feedVocab).toBeUndefined();
    expect(window.history.replaceState).not.toHaveBeenCalled();
  });

  it('pushes openFeed for the word and keeps the other params, without the router', () => {
    setQuery('view=collapse&page=2&textSource=cat');
    const { result } = renderHook(() => useOpenFeed([makeVocab('a')], false));

    result.current.openFeed('a');

    expect(window.history.pushState).toHaveBeenCalledWith(null, '', '/vocab-list?view=collapse&page=2&textSource=cat&openFeed=a');
    expect(routerMock.push).not.toHaveBeenCalled();
  });

  it('reads the browser URL at call time, not the URL from the last render', () => {
    setQuery('view=collapse');
    const { result } = renderHook(() => useOpenFeed([makeVocab('a')], false));

    nativeReplaceState(null, '', '/vocab-list?view=table');
    result.current.openFeed('a');

    expect(window.history.pushState).toHaveBeenCalledWith(null, '', '/vocab-list?view=table&openFeed=a');
  });

  it('replaces the entry to remove only openFeed, without the router', () => {
    setQuery('view=collapse&page=2&openFeed=a&textSource=cat');
    const { result } = renderHook(() => useOpenFeed([makeVocab('a')], false));

    result.current.closeFeed();

    expect(window.history.replaceState).toHaveBeenCalledTimes(1);
    expect(window.history.replaceState).toHaveBeenCalledWith(null, '', '/vocab-list?view=collapse&page=2&textSource=cat');
    expect(routerMock.replace).not.toHaveBeenCalled();
  });

  it('removes a missing openFeed once the list has loaded', () => {
    setQuery('view=table&openFeed=gone');

    renderHook(() => useOpenFeed([makeVocab('a')], false));

    expect(window.history.replaceState).toHaveBeenCalledWith(null, '', '/vocab-list?view=table');
  });

  it('keeps openFeed while the list is still loading', () => {
    setQuery('openFeed=gone');

    renderHook(() => useOpenFeed([], true));

    expect(window.history.replaceState).not.toHaveBeenCalled();
  });

  it('drops the query string when openFeed was the only param', () => {
    setQuery('openFeed=gone');

    renderHook(() => useOpenFeed([], false));

    expect(window.history.replaceState).toHaveBeenCalledWith(null, '', '/vocab-list');
  });
});
