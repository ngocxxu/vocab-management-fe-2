# Reminders and notifications

Reminders send an email and an in-app notification at set times. A poller finds due reminders every 10 seconds. Email and notifications are sent by background jobs.

## Reminder routes

| Route | Use |
|---|---|
| `POST /api/v1/reminders/immediate` | Send a reminder now. |
| `POST /api/v1/reminders/schedule` | Send a reminder once, later. |
| `POST /api/v1/reminders/recurring` | Send a reminder on a cron pattern. |
| `POST /api/v1/reminders/immediate/create-notification` | Create an in-app notification now. |
| `POST /api/v1/reminders/schedule/create-notification` | Create an in-app notification later. |
| `POST /api/v1/reminders/cancel` | Cancel a reminder. |

## Flow

1. The poller (every 10 seconds) finds reminders that are due.
2. The job goes to the `EMAIL_REMINDER` queue.
3. The send guard checks the reminder first. If the check fails, the reminder is not sent.
4. The mail provider sends the email through Resend. It runs behind a circuit breaker.
5. A notification row is saved, and a `notification` socket event goes to the user's room.

## Diagram

```mermaid
flowchart TD
    A[Poller, every 10 seconds] --> B[Claim due reminders]
    B --> C[EMAIL_REMINDER queue]
    C --> D{Send guard passes?}
    D -->|No| E[Cancel the reminder]
    D -->|Yes| F[Send email with Resend]
    F -->|Failed| G[Retry later, or stop]
    F -->|Sent| H[Save notification and send socket event]
    F -->|Sent, first reminder| I[Plan escalations]
```

## Notification routes

| Route | Use |
|---|---|
| `GET /api/v1/notifications/my` | The user's notifications. |
| `GET /api/v1/notifications/my/unread` | Unread notifications. |
| `GET /api/v1/notifications/my/unread-count` | Unread count. |
| `PATCH /api/v1/notifications/:id/my/mark-as-read` | Mark one as read. |
| `PATCH /api/v1/notifications/my/mark-all-as-read` | Mark all as read. |
| `DELETE /api/v1/notifications/:id/my` | Remove one for the user. |
| `POST /api/v1/notifications/broadcast` | Send a broadcast (admin). |
| `GET /api/v1/notifications/broadcasts` | Broadcast history (admin). |

Push messages use the `NOTIFICATION_FCM` queue and the `fcm` folder under `push`.

## Escalation

- If a reminder is not acted on, it escalates. Each escalation runs 1 day after the last one (`escalationIntervalDays`).
- At most 3 escalations run (`maxEscalations`). Exam reminders use the same values.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/reminder/controllers/reminder.controller.ts` | Reminder routes. |
| `vocab-management-be-2/src/domains/reminder/scheduler/scheduler-poller.service.ts` | Poller. |
| `vocab-management-be-2/src/domains/reminder/services/reminder-send-guard.service.ts` | Send guard. |
| `vocab-management-be-2/src/domains/notification/controllers/notification.controller.ts` | Notification routes. |
| `vocab-management-be-2/src/domains/notification/email/providers/mail.provider.ts` | Email provider. |

## Related

- [Backend](/docs/architecture/backend)
- [Scheduled jobs](/docs/architecture/backend-scheduled-jobs)
- [Live updates (Socket.IO)](/docs/architecture/backend-realtime-socketio)
