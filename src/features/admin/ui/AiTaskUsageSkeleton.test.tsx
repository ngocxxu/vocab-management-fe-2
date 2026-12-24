// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AiTaskUsageSkeleton } from './AiTaskUsageSkeleton';

describe('ai task usage skeleton', () => {
  afterEach(() => {
    cleanup();
  });

  it('announces the loading copy as a status', () => {
    render(<AiTaskUsageSkeleton label="Loading AI usage" />);

    expect(screen.getByRole('status').textContent).toContain('Loading AI usage');
  });
});
