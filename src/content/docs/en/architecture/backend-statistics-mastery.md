# Statistics and mastery

Statistics come from the vocab mastery service. Each exam result updates how well the user knows a word.

## Statistics routes

| Route | Shows |
|---|---|
| `GET /api/v1/vocabs/statistics/dashboard` | All sections together. |
| `GET /api/v1/vocabs/statistics/summary` | Summary numbers. |
| `GET /api/v1/vocabs/statistics/by-subject` | Numbers per subject. |
| `GET /api/v1/vocabs/statistics/progress` | Progress over time. |
| `GET /api/v1/vocabs/statistics/problematic` | Words the user finds hard. |
| `GET /api/v1/vocabs/statistics/problematic/languages` | Hard words per language. |
| `GET /api/v1/vocabs/statistics/distribution` | How words spread across mastery levels. |

## Mastery update

- `VocabMasteryService.updateMastery(vocabId, userId, isCorrect)` updates one word for one user.
- It is called after a graded exam. Fill-in-the-blank grading and the trainer submit flow both call it, with pass or fail.
- FSRS is the scheduling method. The FSRS service and the FSRS stats service handle review dates and review stats.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/vocab/controllers/vocab.controller.ts` | Statistics routes. |
| `vocab-management-be-2/src/domains/vocab/services/vocab-mastery.service.ts` | Mastery updates. |
| `vocab-management-be-2/src/domains/vocab/services/fsrs.service.ts` | FSRS scheduling. |
| `vocab-management-be-2/src/domains/vocab/services/fsrs-stats.service.ts` | FSRS statistics. |
| `vocab-management-be-2/src/domains/vocab/repositories/vocab-mastery.repository.ts` | Mastery queries. |

## Related

- [Backend](/docs/architecture/backend)
- [Vocab CRUD](/docs/architecture/backend-vocab-crud)
- [Vocab trainer exam flow](/docs/architecture/backend-vocab-trainer)
