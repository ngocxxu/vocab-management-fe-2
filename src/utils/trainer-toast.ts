import { toast } from 'sonner';

/** Below Tailwind's md breakpoint (768px) the screen is a phone. */
const PHONE_QUERY = '(max-width: 767px)';

/** Long enough to read a full sentence on a phone. */
const GRADING_STARTED_DURATION_MS = 8000;

/**
 * Shows the "grading has started" notice. On a phone it sits at the top, so it does not cover
 * the row's main button. On desktop it uses the Toaster's default corner.
 */
export const showGradingStartedToast = (message: string): void => {
  const isPhone = window.matchMedia(PHONE_QUERY).matches;
  toast.info(message, {
    duration: GRADING_STARTED_DURATION_MS,
    ...(isPhone ? { position: 'top-center' as const } : {}),
  });
};
