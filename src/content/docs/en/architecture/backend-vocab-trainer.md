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

1. **Start.** `GET /api/v1/vocab-trainers/:id/exam` starts the exam. Choice types queue an AI job to create the questions. The job uses the per-trainer lock and the dispatcher (see [AI job dispatcher](/docs/architecture/backend#ai-job-dispatcher)).
2. **Submit.** `PATCH /api/v1/vocab-trainers/:id/exam` scores choice answers at once. Fill-in-the-blank and audio answers queue AI grading and return at once.
3. **Status.** `GET /api/v1/vocab-trainers/:id/exam/jobs/:jobId` returns the job state.
4. **Cancel.** `POST /api/v1/vocab-trainers/:id/exam/jobs/:jobId/cancel` cancels a queued or running job.
5. **Regrade.** `POST /api/v1/vocab-trainers/:id/exam/regrade` queues an AI regrade. It has a limit of 10 per minute.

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
