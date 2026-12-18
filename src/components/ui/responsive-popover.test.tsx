// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ResponsivePopover } from './responsive-popover';

vi.mock('@/hooks/useIsBelowMd', () => ({ useIsBelowMd: vi.fn(() => true) }));

afterEach(() => {
  cleanup();
});

function renderSheet(onOpenChange: (open: boolean) => void, withStopPropagation: boolean) {
  return render(
    <ResponsivePopover
      open
      onOpenChange={onOpenChange}
      title="Subjects"
      trigger={<button type="button">Trigger</button>}
      contentProps={withStopPropagation
        ? { onClick: e => e.stopPropagation(), onPointerDown: e => e.stopPropagation() }
        : undefined}
    >
      <button type="button">Apply</button>
    </ResponsivePopover>,
  );
}

describe('responsivePopover outside dismiss below md', () => {
  it('closes when the backdrop is tapped', async () => {
    const onOpenChange = vi.fn();
    renderSheet(onOpenChange, false);
    await new Promise(r => setTimeout(r, 0));

    const overlay = document.querySelector('[data-slot="dialog-overlay"]') as HTMLElement;
    fireEvent.pointerDown(overlay);
    fireEvent.click(overlay);

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('closes when the backdrop is tapped even if the panel stops pointer propagation', async () => {
    const onOpenChange = vi.fn();
    renderSheet(onOpenChange, true);
    await new Promise(r => setTimeout(r, 0));

    const overlay = document.querySelector('[data-slot="dialog-overlay"]') as HTMLElement;
    fireEvent.pointerDown(overlay);
    fireEvent.click(overlay);

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByText('Apply')).toBeTruthy();
  });
});
