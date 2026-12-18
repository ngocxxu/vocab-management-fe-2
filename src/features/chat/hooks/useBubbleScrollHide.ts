'use client';

import { useEffect, useState } from 'react';
import { useIsBelowMd } from '@/hooks/useIsBelowMd';

// Hide only after a clear scroll down. Small moves never flip the bubble.
export const SCROLL_HIDE_DOWN_PX = 48;
// Show again after a clear scroll up (smaller than the hide distance: hysteresis).
export const SCROLL_SHOW_UP_PX = 24;
// Moves smaller than this are touch jitter and are ignored.
const SCROLL_JITTER_PX = 2;
// After scrolling stops for this long, show the bubble only if the page is at the top.
const IDLE_SHOW_DELAY_MS = 300;

type TBubbleScrollState = {
  isHidden: boolean;
  // Last scroll position that counted as a real move.
  lastPosition: number;
  // 1 = down, -1 = up, 0 = no move yet.
  direction: 0 | 1 | -1;
  // Position where the current direction run started.
  runStart: number;
};

export function createBubbleScrollState(position: number, isHidden = false): TBubbleScrollState {
  return { isHidden, lastPosition: position, direction: 0, runStart: position };
}

/**
 * Pure step: apply one scroll position to the state.
 *
 * Hysteresis: the distance is counted from the start of the current direction
 * run. A reversal starts a new run, so jitter that flips direction never adds up
 * to a state change. Returns the same object when nothing changed.
 */
export function reduceBubbleScroll(state: TBubbleScrollState, position: number): TBubbleScrollState {
  const drift = position - state.lastPosition;
  if (Math.abs(drift) < SCROLL_JITTER_PX) {
    return state;
  }

  const direction = drift > 0 ? 1 : -1;
  const runStart = direction === state.direction ? state.runStart : state.lastPosition;
  const travelled = (position - runStart) * direction;

  let isHidden = state.isHidden;
  if (direction === 1 && travelled >= SCROLL_HIDE_DOWN_PX) {
    isHidden = true;
  } else if (direction === -1 && travelled >= SCROLL_SHOW_UP_PX) {
    isHidden = false;
  }

  return { isHidden, lastPosition: position, direction, runStart };
}

function readPosition(target: EventTarget): number {
  return target instanceof Element ? target.scrollTop : window.scrollY;
}

/**
 * Phone only (below md): true while the bubble should be hidden because the
 * user is scrolling down.
 *
 * Listens in the capture phase on `document`. Scroll events do not bubble, but
 * capture still sees them from the inner `overflow-auto` container (LayoutClient)
 * and from the window. Only the element that is currently scrolling is tracked.
 *
 * Desktop never attaches the listener and always returns false.
 */
export function useBubbleScrollHide(): boolean {
  const isBelowMd = useIsBelowMd();
  const [isScrolledDown, setIsScrolledDown] = useState(false);

  useEffect(() => {
    if (!isBelowMd) {
      return;
    }

    let scroller: EventTarget | null = null;
    let state: TBubbleScrollState | null = null;
    let frame: number | undefined;
    let idleTimer: number | undefined;

    // Runs at most once per frame and reads the position at frame time.
    // State is set only when the visible value really changes.
    const runFrame = () => {
      frame = undefined;
      if (!scroller || !state) {
        return;
      }
      const next = reduceBubbleScroll(state, readPosition(scroller));
      if (next.isHidden !== state.isHidden) {
        setIsScrolledDown(next.isHidden);
      }
      state = next;
    };

    const showIfAtTop = () => {
      if (!scroller || !state || !state.isHidden) {
        return;
      }
      if (readPosition(scroller) <= 0) {
        state = { ...state, isHidden: false };
        setIsScrolledDown(false);
      }
    };

    const onScroll = (event: Event) => {
      const source = event.target;
      // Ignore elements that cannot scroll vertically (for example a horizontal carousel).
      if (source instanceof Element && source.scrollHeight <= source.clientHeight) {
        return;
      }
      if (!source) {
        return;
      }

      if (source !== scroller) {
        scroller = source;
        state = createBubbleScrollState(readPosition(source), state?.isHidden ?? false);
      }

      if (frame === undefined) {
        frame = window.requestAnimationFrame(runFrame);
      }
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(showIfAtTop, IDLE_SHOW_DELAY_MS);
    };

    const listenerOptions: AddEventListenerOptions = { capture: true, passive: true };
    document.addEventListener('scroll', onScroll, listenerOptions);

    return () => {
      document.removeEventListener('scroll', onScroll, listenerOptions);
      if (frame !== undefined) {
        window.cancelAnimationFrame(frame);
      }
      window.clearTimeout(idleTimer);
      setIsScrolledDown(false);
    };
  }, [isBelowMd]);

  return isBelowMd && isScrolledDown;
}
