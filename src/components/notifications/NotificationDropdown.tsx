'use client';

import type { NotificationDropdownProps } from '@/types/notification';
import { Bell } from '@solar-icons/react/ssr';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { markAllNotificationsAsRead } from '@/actions/notifications';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ResponsivePopover } from '@/components/ui/responsive-popover';
import { useIsBelowMd } from '@/hooks/useIsBelowMd';
import { logger } from '@/libs/Logger';
import { cn } from '@/libs/utils';
import { NotificationTabContent } from './NotificationTabContent';

// How long the "new notification" bubble stays under the bell.
const NEW_NOTIFICATION_BUBBLE_MS = 5000;

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  className,
  allNotifications,
  unreadNotifications,
  unreadCount,
  isLoading = false,
  error = null,
  onNotificationsChanged,
}) => {
  const t = useTranslations('notifications');
  const isBelowMd = useIsBelowMd();
  const [displayedCount, setDisplayedCount] = useState(5);
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [, startTransition] = useTransition();

  const notifications = allNotifications?.items || [];
  const unreadNotificationsList = unreadNotifications?.items || [];
  const count = unreadCount?.count || 0;

  // A bubble under the bell when the unread count goes up. The first count on load does not show it.
  const [isBubbleVisible, setIsBubbleVisible] = useState(false);
  const previousCountRef = useRef(count);
  const bubbleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const hasNewNotification = count > previousCountRef.current;
    previousCountRef.current = count;
    if (!hasNewNotification) {
      return;
    }
    setIsBubbleVisible(true);
    if (bubbleTimerRef.current !== null) {
      clearTimeout(bubbleTimerRef.current);
    }
    bubbleTimerRef.current = setTimeout(() => setIsBubbleVisible(false), NEW_NOTIFICATION_BUBBLE_MS);
  }, [count]);

  useEffect(() => () => {
    if (bubbleTimerRef.current !== null) {
      clearTimeout(bubbleTimerRef.current);
    }
  }, []);

  useEffect(() => {
    setDisplayedCount(5);
  }, []);

  const refreshNotifications = async () => {
    if (onNotificationsChanged) {
      await onNotificationsChanged();
      return;
    }

    startTransition(() => {
      router.refresh();
    });
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();
      toast.success(t('markAllReadToast'));
      await refreshNotifications();
    } catch (error) {
      logger.error('Failed to mark all notifications as read:', { error });
      toast.error(t('markAllReadFailed'));
    }
  };

  const handleNotificationRead = async () => {
    await refreshNotifications();
  };

  const handleNotificationDelete = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  const handleScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;

    // Load more when scrolled to bottom
    if (scrollTop + clientHeight >= scrollHeight - 10) {
      setDisplayedCount(prev => prev + 5);
    }
  }, []);

  const unreadNotificationsWithRecipients = unreadNotificationsList.map(notification => ({
    ...notification,
    isRead: false,
  }));

  const allNotificationsWithRecipients = notifications?.map((notification) => {
    // Find the recipient info for current user
    const recipient = notification.recipients?.find(r => r.userId);
    return {
      ...notification,
      isRead: recipient?.isRead || false,
    };
  });

  // Get displayed notifications (first N items)
  const displayedUnreadNotifications = unreadNotificationsWithRecipients.slice(0, displayedCount);
  const displayedAllNotifications = allNotificationsWithRecipients?.slice(0, displayedCount) || [];

  const bellButton = (
    <Button
      variant="ghost"
      size="icon"
      className={cn(
        'relative h-11 w-11 rounded-xl hover:bg-accent md:h-10 md:w-10',
        className,
      )}
    >
      <Bell size={20} weight="BoldDuotone" className="text-muted-foreground" />
      {count > 0 && (
        <span
          className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-primary"
          aria-label={t('unreadAria', { count })}
        />
      )}
    </Button>
  );

  // Shared panel body. Desktop: inside the dropdown (w-96). Phone: inside a bottom sheet.
  const panelBody = (
    <>
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="text-lg font-semibold text-foreground max-md:sr-only">
          {t('title')}
        </h3>
        <button
          type="button"
          className="text-sm text-muted-foreground hover:text-foreground"
          onClick={handleMarkAllAsRead}
        >
          {t('markAllRead')}
        </button>
      </div>

      {error && (
        <div className="px-4 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="border-b border-border px-4">
        <div className="flex items-end gap-0" role="tablist" aria-label={t('filtersAria')}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'all'}
            tabIndex={activeTab === 'all' ? 0 : -1}
            onClick={() => setActiveTab('all')}
            className={cn(
              'relative pb-2.5 pr-3 pt-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              activeTab === 'all'
                ? 'text-primary'
                : 'text-muted-foreground',
            )}
          >
            {t('all')}
            {activeTab === 'all' && (
              <span
                className="absolute bottom-0 left-0 h-0.5 w-5 rounded-full bg-primary"
                aria-hidden
              />
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'unread'}
            tabIndex={activeTab === 'unread' ? 0 : -1}
            onClick={() => setActiveTab('unread')}
            className={cn(
              'relative flex items-center gap-1.5 pb-2.5 pl-0 pr-0 pt-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              activeTab === 'unread'
                ? 'text-primary'
                : 'text-muted-foreground',
            )}
          >
            {t('unread')}
            {' '}
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
              (
              {count}
              )
            </span>
            {activeTab === 'unread' && (
              <span
                className="absolute bottom-0 left-0 h-0.5 w-12 rounded-full bg-primary"
                aria-hidden
              />
            )}
          </button>
        </div>
      </div>

      {activeTab === 'unread' && (
        <div className="m-0">
          <NotificationTabContent
            notifications={displayedUnreadNotifications}
            isLoading={isLoading}
            hasError={Boolean(error)}
            displayedCount={displayedUnreadNotifications.length}
            totalCount={unreadNotificationsWithRecipients.length}
            scrollAreaRef={scrollAreaRef}
            onScroll={handleScroll}
            onMarkAsRead={handleNotificationRead}
            onDelete={handleNotificationDelete}
          />
        </div>
      )}
      {activeTab === 'all' && (
        <div className="m-0">
          <NotificationTabContent
            notifications={displayedAllNotifications}
            isLoading={isLoading}
            hasError={Boolean(error)}
            displayedCount={displayedAllNotifications.length}
            totalCount={allNotificationsWithRecipients?.length || 0}
            scrollAreaRef={scrollAreaRef}
            onScroll={handleScroll}
            onMarkAsRead={handleNotificationRead}
            onDelete={handleNotificationDelete}
          />
        </div>
      )}

      <div className="border-t border-border py-2 text-center">
        <Link
          href="/notifications"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          {notifications.length === 0 ? t('viewHistory') : t('viewAll')}
        </Link>
      </div>
    </>
  );

  // Points at the bell. Pointer-events are off so it never blocks the bell. Role status lets screen readers announce it.
  const newNotificationBubble = isBubbleVisible && (
    <div
      role="status"
      className="pointer-events-none absolute top-full right-0 z-50 mt-2 rounded-lg bg-foreground px-3 py-1.5 text-sm font-medium whitespace-nowrap text-background shadow-lg"
    >
      <span aria-hidden="true" className="absolute -top-1 right-4 h-2 w-2 rotate-45 bg-foreground" />
      {t('newBubble')}
    </div>
  );

  // Phone (below md): full-width bottom sheet. Desktop: unchanged dropdown.
  // The wrapper holds the bubble, so the bubble sits right under the bell.
  if (isBelowMd) {
    return (
      <div className="relative inline-flex">
        <ResponsivePopover trigger={bellButton} title={t('title')}>
          {panelBody}
        </ResponsivePopover>
        {newNotificationBubble}
      </div>
    );
  }

  return (
    <div className="relative inline-flex">
      <DropdownMenu onOpenChange={(open) => {
        // Opening the panel means the user has seen the bell, so the bubble goes away.
        if (open) {
          setIsBubbleVisible(false);
        }
      }}
      >
        <DropdownMenuTrigger asChild>
          {bellButton}
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-96 p-0" align="end">
          {panelBody}
        </DropdownMenuContent>
      </DropdownMenu>
      {newNotificationBubble}
    </div>
  );
};
