'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/shared/ui/tooltip';
import { useChat } from '@/providers/ChatProvider';
import { useBubbleScrollHide } from '../hooks/useBubbleScrollHide';
import { formatMessageTime } from './MessageBubble';

export function ChatBubble() {
  const t = useTranslations('chat.bubble');
  const locale = useLocale();
  const { toggleOpen, dismissPreview, state } = useChat();
  const isScrollHidden = useBubbleScrollHide();
  const scrollHideClass = isScrollHidden ? 'max-md:pointer-events-none max-md:opacity-0' : '';

  const handleToggle = () => {
    void toggleOpen(!state.isOpen);
  };

  const hasUnread = state.unreadCount > 0;
  const lastAssistantMsg = state.messages.findLast(m => m.role === 'ASSISTANT');
  const showPreview = !state.isOpen && hasUnread && !state.previewDismissed && !!lastAssistantMsg;

  return (
    <TooltipProvider>
      {showPreview && lastAssistantMsg && (
        <div
          role="button"
          tabIndex={0}
          aria-label={t('openAria')}
          onClick={() => void toggleOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              void toggleOpen(true);
            }
          }}
          inert={isScrollHidden || undefined}
          className={`group chat-bubble-preview-mobile fixed right-8 bottom-24 z-50 flex w-72 cursor-pointer items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-xl transition-shadow hover:shadow-2xl max-md:right-4 max-md:transition-[opacity,box-shadow] max-md:duration-200 max-md:motion-reduce:duration-0 ${scrollHideClass}`}
        >
          <button
            type="button"
            aria-label={t('dismissAria')}
            onClick={(e) => {
              e.stopPropagation();
              dismissPreview();
            }}
            className="absolute -top-2 -right-2 hidden size-5 items-center justify-center rounded-full bg-muted text-xs text-muted-foreground ring-1 ring-border group-hover:flex"
          >
            ✕
          </button>
          <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/20">
            <Image
              src="/assets/images/head_ai.png"
              alt={t('aiAlt')}
              width={28}
              height={28}
              className="rounded-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {lastAssistantMsg.message}
            </p>
            <p className="text-xs text-muted-foreground">
              BubbleBot
              {' • '}
              {formatMessageTime(lastAssistantMsg.createdAt, locale)}
            </p>
          </div>
        </div>
      )}
      <Tooltip open={state.isOpen ? false : undefined}>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={handleToggle}
            aria-label={t('openAi')}
            inert={isScrollHidden || undefined}
            className={`chat-bubble-mobile fixed right-8 bottom-6 z-50 flex size-14 items-center justify-center rounded-full bg-primary/70 shadow-xl transition-all duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:right-4 max-md:size-11 max-md:motion-reduce:transition-none ${state.isOpen ? 'max-md:hidden' : 'hover:-translate-y-1 hover:shadow-xl'} ${scrollHideClass} `}
          >
            <div className="relative">
              <Image
                src="/assets/images/head_ai.png"
                alt={t('assistantAlt')}
                width={40}
                height={40}
                className="rounded-full object-cover max-md:size-8"
              />
              {hasUnread && (
                <span className="absolute -top-1 -right-1 size-3 rounded-full bg-destructive ring-2 ring-primary" />
              )}
            </div>
          </button>
        </TooltipTrigger>
        <TooltipContent side="left">
          <p>{t('tooltip')}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
