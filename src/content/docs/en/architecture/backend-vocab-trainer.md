# Vocab trainer exam flow

A trainer is a study set. Starting, submitting and grading an exam follow different paths, depending on the question type.

## Question types

| Type | How it is scored |
|---|---|
| `MULTIPLE_CHOICE` | Scored on the server at once. |
| `FILL_IN_BLANK_CHOICE` | Scored on the server at once. |
| `FILL_IN_THE_BLANK` | Graded by AI in a background job. |
| `TRANSLATION_AUDIO` | Graded by AI in a background job. |

## Flow

1. **Start.** `GET /api/v1/vocab-trainers/:id/exam` starts the exam. Choice types queue an AI job to create the questions. Translation audio queues a job to create the dialogue. The job uses the per-trainer lock and the dispatcher (see [AI job dispatcher](/docs/architecture/backend#ai-job-dispatcher)).
2. **Submit.** `PATCH /api/v1/vocab-trainers/:id/exam` scores choice answers at once. Fill-in-the-blank and audio answers queue AI grading and return at once.
3. **Status.** `GET /api/v1/vocab-trainers/:id/exam/jobs/:jobId` returns the job state.
4. **Cancel.** `POST /api/v1/vocab-trainers/:id/exam/jobs/:jobId/cancel` cancels a queued or running job.
5. **Regrade.** `POST /api/v1/vocab-trainers/:id/exam/regrade` queues an AI regrade. It has a limit of 10 per minute.

## Diagram

```mermaid
flowchart TD
    A[Start exam] --> B{Question type}
    B -->|Choice| C[AI job creates questions, if missing or stale]
    B -->|Translation audio| D[AI job creates a dialogue, if missing or stale]
    B -->|Fill in the blank| E[Questions built from the words]
    C --> F[Submit]
    D --> F
    E --> F
    F --> G{Question type}
    G -->|Choice| H[Scored on the server at once]
    G -->|Fill in the blank or audio| I[AI grading job, result over socket]
    H --> J[Pass counting and mastery]
    I --> J
```

## Other trainer routes

| Route | Use |
|---|---|
| `POST /api/v1/vocab-trainers` | Create a trainer. |
| `PUT /api/v1/vocab-trainers/:id` | Update a trainer. |
| `PATCH /api/v1/vocab-trainers/:id/reminder-prompt` | Answer the reminder prompt. |
| `GET /api/v1/vocab-trainers/:id/review-queue` | Words due for review (FSRS). |
| `GET /api/v1/vocab-trainers/:id/review-summary` | Review summary. |
| `GET /api/v1/vocab-trainers/:id/review-stats` | Review statistics. |
| `POST /api/v1/vocab-trainers/:id/review-answer` | Save a review answer. |
| `POST /api/v1/vocab-trainers/:id/review-check` | Check a review answer. |
| `POST /api/v1/vocab-trainers/:id/clone` | Copy a trainer. |

## Rules

- A guest user cannot regrade audio attempts.
- Mastery is updated after grading (see [Statistics and mastery](/docs/architecture/backend-statistics-mastery)).

## Translation audio payload

For `TRANSLATION_AUDIO`, the exam GET (`GET /vocab-trainer/:id/exam`) adds two fields:

- `sourceWords`: the unique English source words, in assignment order.
- `dialogueMarks`: where each word appears in the dialogue. `turnIndex` is the line. `start` and `end` are UTF-16 offsets into that line, and `end` is exclusive. So `line.text.slice(start, end)` equals `word`.

Matching ignores case and uses word boundaries. Longer phrases win, and marks never overlap. Scripts without spaces (zh, ja, th) get no marks. The fields come from the exam GET only, because `findOne` does not load the vocabs.

Pass and reminder rules are in [Pass counting](/docs/architecture/backend-pass-counting). FSRS trainers are in [FSRS](/docs/architecture/backend-fsrs).

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/vocab-trainer/controllers/vocab-trainer.controller.ts` | Trainer routes. |
| `vocab-management-be-2/src/domains/vocab-trainer/services/vocab-trainer.service.ts` | Exam start, submit and cancel. |
| `vocab-management-be-2/src/domains/vocab-trainer/services/vocab-trainer-regrade.service.ts` | Regrade rules. |

## Related

- [Backend](/docs/architecture/backend)
- [Statistics and mastery](/docs/architecture/backend-statistics-mastery)
- [Reminders and notifications](/docs/architecture/backend-reminders)
