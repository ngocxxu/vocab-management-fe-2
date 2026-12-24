// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AiTaskUsageSection } from './AiTaskUsageSection';

// The results are an async server component, which a client-side render cannot run. The stand-in checks the section around them.
vi.mock('./AiTaskUsageResults', () => ({ AiTaskUsageResults: () => 'results stub' }));
// Echoes each key with its namespace and values, so the test reads which copy is shown.
vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace: string) => (key: string, values?: Record<string, unknown>) =>
    `${namespace}.${key}${values ? `(${Object.values(values).join(', ')})` : ''}`,
}));

describe('ai task usage section', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the window controls, and the results below them', async () => {
    render(await AiTaskUsageSection({ usageWindow: { days: 7, raw: '7', isValid: true }, filter: 'all', query: '' }));

    expect(screen.getByRole('region', { name: 'admin.system.usage.title' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'admin.system.usage.windowControl' })).toBeTruthy();
    expect(screen.getByText('results stub')).toBeTruthy();
  });
});
