// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getAiTaskUsageLabels } from '../services/server/getAiTaskUsageLabels';
import { AiTaskUsageWindow } from './AiTaskUsageWindow';

// Echoes each key with its namespace and values, so the test reads which copy is shown.
vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace: string) => (key: string, values?: Record<string, unknown>) =>
    `${namespace}.${key}${values ? `(${Object.values(values).join(', ')})` : ''}`,
}));

describe('ai task usage window', () => {
  afterEach(() => {
    cleanup();
  });

  it('marks the preset for the active window with aria-current', async () => {
    const labels = await getAiTaskUsageLabels();

    render(<AiTaskUsageWindow usageWindow={{ days: 30, raw: '30', isValid: true }} labels={labels} />);

    const active = screen.getByRole('link', { name: 'admin.system.usage.presetDays(30)' });
    const other = screen.getByRole('link', { name: 'admin.system.usage.presetDays(7)' });

    expect(active.getAttribute('aria-current')).toBe('true');
    expect(active.getAttribute('href')).toBe('/admin/system?days=30');
    expect(other.getAttribute('aria-current')).toBeNull();
    expect(other.getAttribute('href')).toBe('/admin/system?days=7');
  });

  it('labels the window group and shows no hint when the window is valid', async () => {
    const labels = await getAiTaskUsageLabels();

    render(<AiTaskUsageWindow usageWindow={{ days: 7, raw: '7', isValid: true }} labels={labels} />);

    expect(screen.getByRole('group', { name: 'admin.system.usage.windowControl' })).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('shows the hint with the window in use and marks the field invalid when the value is not a valid window', async () => {
    const labels = await getAiTaskUsageLabels();

    render(<AiTaskUsageWindow usageWindow={{ days: 7, raw: 'abc', isValid: false }} labels={labels} />);

    const hint = screen.getByRole('status');
    const input = screen.getByRole('spinbutton', { name: 'admin.system.usage.customLabel' });

    expect(hint.textContent).toBe('admin.system.usage.invalidDays(admin.system.usage.windowLabel(7))');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(hint.id);
  });

  it('renders the days field with its range and a form that skips browser validation', async () => {
    const labels = await getAiTaskUsageLabels();

    const { container } = render(<AiTaskUsageWindow usageWindow={{ days: 7, raw: '7', isValid: true }} labels={labels} />);

    const input = screen.getByRole('spinbutton', { name: 'admin.system.usage.customLabel' });
    const form = container.querySelector('form');

    expect(input.getAttribute('name')).toBe('days');
    expect(input.getAttribute('min')).toBe('1');
    expect(input.getAttribute('max')).toBe('30');
    expect(form?.hasAttribute('novalidate')).toBe(true);
    expect(form?.getAttribute('action')).toBe('/admin/system');
  });
});
