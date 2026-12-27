# Pass counting and the classic reminder cycle

A classic trainer counts passes. The user sets how many passes (`maxRepeat`, 3 to 20, default 6) and the spacing in days between reminders (`spacingDays`, 2 to 30, default 2). This page covers which attempts count and how reminders affect counting. The rules are in ADR 0009.

## Rules

| Rule | Where it is enforced |
|---|---|
| Nothing counts while an initial reminder of the trainer is pending, claimed, queued or sending. | `countsAsAttempt` in `pass-rules.util.ts` |
| With reminders off, at most one counted attempt per 24 hours. | `PASS_RULES.countCooldownMs` |
| After 3 counted FAILED attempts in a row, the user is asked whether to keep reminders on. | `PASS_RULES.failStreakForPrompt` |
| Reminder bells are kept for 90 days. | `util.constant.ts` |

## How the count is decided

- Multiple choice decides under the trainer row lock (`SELECT ... FOR UPDATE`), in the same transaction as the result.
- The AI path decides when the job is queued, under the user's job lock. The job stores the answer, and the processor never decides again.
- Multiple choice returns 409 while an AI job for the same trainer runs.
- See ADR 0009 (`docs/adr/0009-count-pass-under-the-trainer-lock.md` in the BE repo).
- The write runs as a SERIALIZABLE transaction. A write conflict (P2034) runs the callback again, up to 3 attempts (`MAX_SERIALIZABLE_ATTEMPTS`).
- The multiple-choice path answers in the request. The fill-in-the-blank path runs as an AI job, so a retry or a double submit must not count twice.

## Diagram

```mermaid
flowchart TD
  a["Attempt submitted"] --> b{"An initial reminder is pending, claimed, queued or sending?"}
  b -- yes --> c["Not counted"]
  b -- no --> d{"Reminders off?"}
  d -- yes --> e{"Counted attempt in the last 24 hours?"}
  e -- yes --> c
  e -- no --> f["Counted"]
  d -- no --> f
  f --> g{"Passed?"}
  g -- yes --> h["Add one pass"]
  g -- no --> i{"3 counted fails in a row?"}
  i -- yes --> j["Ask the user: keep reminders on?"]
  i -- no --> k["Nothing more"]
```

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/vocab-trainer/utils/pass-rules.util.ts` | Pass rules and limits (`PASS_RULES`). |
| `vocab-management-be-2/src/domains/vocab-trainer/services/vocab-trainer.service.ts` | Decides the count inside the serializable transaction. |
| `vocab-management-be-2/src/domains/vocab-trainer/services/vocab-trainer-reminder.service.ts` | Reminder prompt and on/off changes. |
| `vocab-management-be-2/src/database/base.repository.ts` | `runSerializableWithRetry`. |

## Related

- [Vocab trainer exam flow](/docs/architecture/backend-vocab-trainer)
- [Reminders and notifications](/docs/architecture/backend-reminders)
- [FSRS spaced repetition](/docs/architecture/backend-fsrs)
