import { describe, expect, it } from 'vitest';
import {
  createBubbleScrollState,
  reduceBubbleScroll,
  SCROLL_HIDE_DOWN_PX,
  SCROLL_SHOW_UP_PX,
} from './useBubbleScrollHide';

function runPositions(startPosition: number, positions: number[]) {
  let state = createBubbleScrollState(startPosition);
  for (const position of positions) {
    state = reduceBubbleScroll(state, position);
  }
  return state;
}

describe('reduceBubbleScroll', () => {
  it('does not change state for small jitter in both directions', () => {
    const jitter = [101, 100, 101, 100, 102, 100, 101, 100];
    const state = runPositions(100, jitter);

    expect(state.isHidden).toBe(false);
  });

  it('hides after a clear scroll down past the hide distance', () => {
    const steps = Array.from({ length: 10 }, (_, i) => (i + 1) * 10);
    const state = runPositions(0, steps);

    expect(state.isHidden).toBe(true);
  });

  it('stays hidden while a small up move is below the show distance', () => {
    const hidden = runPositions(0, [SCROLL_HIDE_DOWN_PX + 50]);
    const state = reduceBubbleScroll(hidden, hidden.lastPosition - (SCROLL_SHOW_UP_PX - 6));

    expect(state.isHidden).toBe(true);
  });

  it('shows after a clear scroll up past the show distance', () => {
    const hidden = runPositions(0, [300]);
    const state = reduceBubbleScroll(hidden, 300 - SCROLL_SHOW_UP_PX);

    expect(state.isHidden).toBe(false);
  });

  it('does not hide when the down run is shorter than the hide distance', () => {
    const state = runPositions(0, [SCROLL_HIDE_DOWN_PX - 8]);

    expect(state.isHidden).toBe(false);
  });

  it('restarts the distance count after a direction change', () => {
    // Down 40, up 5, down 40: each down run is under 48px, so no hide.
    const state = runPositions(0, [40, 35, 75]);

    expect(state.isHidden).toBe(false);
  });
});
