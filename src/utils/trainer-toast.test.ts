// @vitest-environment jsdom
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { showGradingStartedToast } from './trainer-toast';

vi.mock('sonner', () => ({ toast: { info: vi.fn() } }));

const setPhone = (isPhone: boolean): void => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: isPhone }) as unknown as typeof window.matchMedia;
};

describe('showGradingStartedToast', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows at the top on a phone, for 8 seconds', () => {
    setPhone(true);

    showGradingStartedToast('Submitted');

    expect(window.matchMedia).toHaveBeenCalledWith('(max-width: 767px)');
    expect(toast.info).toHaveBeenCalledWith('Submitted', { duration: 8000, position: 'top-center' });
  });

  it('uses the default corner on desktop, with no position set, for the same 8 seconds', () => {
    setPhone(false);

    showGradingStartedToast('Submitted');

    expect(toast.info).toHaveBeenCalledWith('Submitted', { duration: 8000 });
  });
});
