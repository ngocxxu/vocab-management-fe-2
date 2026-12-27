# FSRS spaced repetition

An FSRS trainer schedules each word with the FSRS algorithm (the `ts-fsrs` library). Each word has one card per direction. Ratings update the card and add one row to the review log. Classic trainers do not use these tables.

## Concepts

- **Trainer**: one learning set with a mode. `FSRS` mode uses cards. `CLASSIC` mode uses passes.
- **Card**: one per trainer, word and direction.
- **Review log**: one row per rating. It is never edited.

## Settings

| Setting | Limit |
|---|---|
| Desired retention | 0.70 to 0.97 |
| Maximum interval | 1 to 36500 days |
| New cards per day | `null` means unlimited |
| Deadline | Caps the interval so cards come back before it |

Intervals use fuzz (`enable_fuzz: true`), so cards do not all come back on the same day.

## Typed answers

For a typed answer, the check suggests a rating. The user's click is the rating that is saved.

- An exact match, ignoring case and diacritics, suggests `GOOD`.
- A word of 3 characters or fewer allows no typo.
- A word up to 7 characters allows 1 typo. A longer word allows 2.
- Anything else suggests `AGAIN`.

## Session and day

- A session returns up to 20 cards by default (`DEFAULT_SESSION_LIMIT`).
- The review day starts at a local boundary. The default timezone is `Asia/Ho_Chi_Minh`.
- New cards are limited by `newPerDay` for the day.

## Idempotency

Each rating sends an `answerId`. Using an id again for another card returns `409 AnswerIdReused`.

## Labels

- **Mastered**: stability of 180 days or more (`MASTERED_MIN_STABILITY_DAYS`).
- **Leech**: 8 or more lapses (`LEECH_MIN_LAPSES`).

## Reminders

- An FSRS reminder is sent at a fixed hour after the local day starts (`sendHoursAfterDayStart`: 5).
- Reminders stop after 3 reminders in a row with no review in between (`maxIgnoredInRow`).

## API

| Route | Purpose |
|---|---|
| `GET /vocab-trainers/:id/review-queue` | The session cards. |
| `GET /vocab-trainers/:id/review-summary` | Counts for the trainer. |
| `POST /vocab-trainers/:id/review-answer` | Record one rating. |
| `POST /vocab-trainers/:id/review-check` | Check a typed answer. Records nothing. |

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/vocab/services/fsrs.service.ts` | Calls `ts-fsrs`. |
| `vocab-management-be-2/src/domains/vocab/services/fsrs-review.service.ts` | Records one rating once per `answerId`. |
| `vocab-management-be-2/src/domains/vocab/services/fsrs-session.service.ts` | Session queue and summary. |
| `vocab-management-be-2/src/domains/vocab/utils/fsrs-answer-check.util.ts` | Typed-answer check. |
| `vocab-management-be-2/src/domains/vocab/utils/fsrs-local-day.util.ts` | Local day boundary and timezone. |
| `vocab-management-be-2/src/domains/reminder/services/fsrs-reminder.service.ts` | FSRS reminder timing. |

## Related

- [Vocab trainer exam flow](/docs/architecture/backend-vocab-trainer)
- [Statistics and mastery](/docs/architecture/backend-statistics-mastery)
- [Pass counting](/docs/architecture/backend-pass-counting)
