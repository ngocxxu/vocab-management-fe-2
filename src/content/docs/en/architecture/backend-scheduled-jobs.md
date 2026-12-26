# Scheduled jobs

Timed work runs on a schedule. Some jobs run every few seconds, and others run once a day or once a week.

## Schedule

| Job | Trigger | When |
|---|---|---|
| Reminder scheduler poller | `@Interval` | Every 10 seconds |
| Reminder reconciliation | `@Interval` | Every 60 seconds |
| Vocab embedding worker | `@Interval` | Every 30 seconds |
| AI job dispatcher tick | `@Interval` | Every 30 seconds |
| Qdrant keep-alive | `@Cron` `0 3 * * 1,4` | Monday and Thursday at 03:00 |
| AI call log rollup | `@Cron` `20 3 * * *` | Every day at 03:20 |
| AI call log purge | `@Cron` `30 3 * * *` | Every day at 03:30 |

## Notes

- The jobs use `@nestjs/schedule`: `@Interval` for fixed intervals and `@Cron` for calendar times.
- `@Interval` does not wait for the method to finish. A rejected promise would be lost, so these methods catch and log their own errors.
- The AI dispatcher tick is covered in [AI job dispatcher](/docs/architecture/backend#ai-job-dispatcher).

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/reminder/scheduler/scheduler-poller.service.ts` | Reminder poller. |
| `vocab-management-be-2/src/domains/reminder/reconciliation/reminder-reconciliation.service.ts` | Reminder reconciliation. |
| `vocab-management-be-2/src/domains/vocab/services/vocab-embedding-worker.service.ts` | Embedding worker. |
| `vocab-management-be-2/src/domains/ai/services/ai-job-dispatcher.tick.ts` | Dispatcher tick. |
| `vocab-management-be-2/src/domains/vocab/services/qdrant.service.ts` | Qdrant keep-alive. |
| `vocab-management-be-2/src/domains/ai/services/ai-call-log.service.ts` | Call log rollup and purge. |

## Related

- [Backend](/docs/architecture/backend)
- [Background jobs](/docs/architecture/backend-background-jobs)
- [Search](/docs/architecture/backend-search)
