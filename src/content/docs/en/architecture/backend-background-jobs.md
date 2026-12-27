# Background jobs

Slow work runs in background queues on Redis, using Bull. The request returns at once. The result comes later through a socket event or a job status route.

## Queues

The app has 12 workload queues. Each name comes from the `EReminderType` enum:

| Queue | Used for |
|---|---|
| `EMAIL_REMINDER` | Reminder emails. |
| `NOTIFICATION` | In-app notifications. |
| `NOTIFICATION_FCM` | Push notifications. |
| `AUDIO_EVALUATION` | Grading of translation audio answers. |
| `MULTIPLE_CHOICE_GENERATION` | Creating multiple choice questions. |
| `FILL_IN_BLANK_CHOICE_GENERATION` | Creating fill-in-blank choice questions. |
| `FILL_IN_BLANK_EVALUATION` | Grading fill-in-the-blank answers. |
| `DIALOGUE_GENERATION` | Creating translation audio dialogues. |
| `VOCAB_TRANSLATION` | AI translation of new words. |
| `SUBJECT_GENERATE` | AI subject suggestions. |
| `VOCAB_GENERATE_TEXT_TARGET` | AI text targets for a word. |
| `AI_CHAT` | Chat replies. |

A dead-letter queue named `dead-letter` holds failed jobs. A listener watches the workload queues for failures.

## Flow

1. A service calls a producer, such as the vocab translation producer, to add a job.
2. The producer adds the job to the queue. The request returns without waiting.
3. A processor runs the job. The AI queues are started by the dispatcher (see [AI job dispatcher](/docs/architecture/backend#ai-job-dispatcher)).
4. The processor saves the result and sends a socket event to the user (see [Live updates](/docs/architecture/backend-realtime-socketio)).

Each queue has its own settings in `queue.config.ts`.

## Diagram

```mermaid
flowchart TD
    A[Service needs slow work] --> B[Producer adds job to Bull queue]
    B --> C[Request returns at once]
    B --> D{AI queue?}
    D -->|Yes| E[Dispatcher starts the job when limits allow]
    D -->|No| F[Processor runs the job]
    E --> F
    F -->|Success| G[Save result, send socket event]
    F -->|Failed for good| H[Dead-letter queue, JobFailure row, Sentry]
```

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/queues/queues.module.ts` | Registers the Bull queues. |
| `vocab-management-be-2/src/queues/constants/queue.constants.ts` | Queue names. |
| `vocab-management-be-2/src/queues/config/queue.config.ts` | Settings per queue. |
| `vocab-management-be-2/src/queues/dlq/queue-failure.listener.ts` | Failed job listener. |
| `vocab-management-be-2/src/queues/producers/vocab-translation.producer.ts` | Example producer. |

## Related

- [Backend](/docs/architecture/backend)
- [Scheduled jobs](/docs/architecture/backend-scheduled-jobs)
- [Live updates](/docs/architecture/backend-realtime-socketio)
