// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Dialog, DialogContent, DialogTitle } from './dialog';

afterEach(() => {
  cleanup();
});

function renderDialog(mobileSheet?: boolean) {
  return render(
    <Dialog open>
      <DialogContent mobileSheet={mobileSheet}>
        <DialogTitle>Title</DialogTitle>
      </DialogContent>
    </Dialog>,
  );
}

describe('dialogContent mobileSheet', () => {
  it('keeps the centred classes and no grabber by default', () => {
    renderDialog();

    const content = screen.getByRole('dialog');
    expect(content.className).not.toContain('max-md:');
    expect(content.querySelector('[data-slot="dialog-grabber"]')).toBeNull();
  });

  it('adds bottom-sheet classes below md and a grabber when opted in', () => {
    renderDialog(true);

    const content = screen.getByRole('dialog');
    expect(content.className).toContain('max-md:rounded-t-2xl');
    expect(content.className).toContain('max-md:max-h-[90dvh]');
    expect(content.querySelector('[data-slot="dialog-grabber"]')).not.toBeNull();
  });
});

describe('dialogContent mobileFullScreen', () => {
  function renderFullScreen(mobileFullScreen?: boolean) {
    return render(
      <Dialog open>
        <DialogContent mobileFullScreen={mobileFullScreen}>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
  }

  it('adds no full-screen classes by default', () => {
    renderFullScreen();

    const content = screen.getByRole('dialog');
    expect(content.className).not.toContain('max-md:h-dvh');
    expect(content.className).not.toContain('max-md:rounded-none');
  });

  it('covers the viewport below md when opted in', () => {
    renderFullScreen(true);

    const content = screen.getByRole('dialog');
    expect(content.className).toContain('max-md:h-dvh');
    expect(content.className).toContain('max-md:w-full');
    expect(content.className).toContain('max-md:rounded-none');
  });
});
