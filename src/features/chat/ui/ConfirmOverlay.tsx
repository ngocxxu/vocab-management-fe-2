'use client';

import type { TConfirmRequest } from '@/types/chat';
import { ClockCircle } from '@solar-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef } from 'react';
import { useChat } from '@/providers/ChatProvider';
import { useConfirmTimeout } from '../hooks/useConfirmTimeout';

type ConfirmOverlayProps = {
  confirmRequest: TConfirmRequest;
};

export function ConfirmOverlay({ confirmRequest }: ConfirmOverlayProps) {
  const t = useTranslations('chat.confirm');
  const { confirmResponse } = useChat();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const { action, params } = confirmRequest;

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  // aria-modal means focus must stay inside: Tab wraps between the controls.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') {
        return;
      }
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('button, summary'));
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) {
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    dialog.addEventListener('keydown', handleKeyDown);
    return () => {
      dialog.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const remaining = useConfirmTimeout(
    true,
    30,
    () => confirmResponse(confirmRequest.requestId, false),
  );

  const stringParams = Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, String(v)]),
  );
  const hasSummary = t.has(`actions.${action}`);
  const summary = hasSummary
    ? t(`actions.${action}`, stringParams)
    : t('unknownAction');

  return (
    <div
      ref={dialogRef}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 rounded-2xl bg-background/80 px-6 backdrop-blur-sm"
    >
      <div className="flex size-14 items-center justify-center rounded-full bg-primary/10">
        <ClockCircle size={28} weight="BoldDuotone" className="text-primary" />
      </div>

      <div className="space-y-2 text-center">
        <p id={titleId} className="text-base font-semibold text-foreground">{t('title')}</p>
        <p className="text-sm text-muted-foreground">{t('intro')}</p>
        <p className="text-sm font-medium text-foreground">{summary}</p>
      </div>

      <p className="text-sm text-muted-foreground">
        {t('countdown', { seconds: remaining })}
      </p>

      <details className="w-full text-left text-xs text-muted-foreground">
        <summary className="cursor-pointer text-center">{t('details')}</summary>
        <pre className="mt-2 overflow-x-auto rounded-xl bg-muted p-3">
          {`${action}\n${JSON.stringify(params, null, 2)}`}
        </pre>
      </details>

      <div className="flex w-full flex-col gap-2">
        <button
          type="button"
          onClick={() => confirmResponse(confirmRequest.requestId, true)}
          className="w-full rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {t('confirm')}
        </button>
        <button
          type="button"
          ref={cancelRef}
          onClick={() => confirmResponse(confirmRequest.requestId, false)}
          className="w-full rounded-2xl bg-muted py-3 text-sm font-semibold text-foreground transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {t('cancel')}
        </button>
      </div>
    </div>
  );
}
