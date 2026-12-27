# Vocab CRUD

Users create, read, update and delete their vocab words. Creating a word checks the plan quota first. Each write clears the cache.

## Routes

| Action | Route |
|---|---|
| List | `GET /api/v1/vocabs` |
| Random | `GET /api/v1/vocabs/random` |
| Get one | `GET /api/v1/vocabs/:id` |
| Create | `POST /api/v1/vocabs` |
| Quick add | `POST /api/v1/vocabs/quick-add` |
| Bulk create, update, delete, get | `POST /api/v1/vocabs/bulk/create`, `/bulk/update`, `/bulk/delete`, `/bulk/get` |
| Update | `PUT /api/v1/vocabs/:id` |
| Delete | `DELETE /api/v1/vocabs/:id` |
| CSV import | `POST /api/v1/vocabs/import/csv` |
| CSV export | `GET /api/v1/vocabs/export/csv` |
| Related words | `GET`, `PUT` and `DELETE` under `/api/v1/vocabs/:id/related-words` |
| Text targets | `/api/v1/vocabs/:vocabId/text-targets` (list, get, create, update, delete) |

## Rules

1. **Quota.** Creating a word calls `assertCreationQuota` for the user's plan. A daily vocab limit applies.
2. **CSV import.** Rows are processed in batches of 20. The batch size is a constant in the code.
3. **Cache.** Each write clears the vocab cache (see [Redis and cache](/docs/architecture/backend-redis-cache)).
4. **AI work.** The vocab service uses the translation producer to queue AI work (see [Background jobs](/docs/architecture/backend-background-jobs)).

## Quick add with an API key

`POST /vocabs/quick-add` adds a word using an API key, not a login session. The key decides the folder. See [Quick-add vocab](/docs/architecture/backend-quick-add).

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/vocab/controllers/vocab.controller.ts` | Vocab routes. |
| `vocab-management-be-2/src/domains/vocab/controllers/text-target.controller.ts` | Text target routes. |
| `vocab-management-be-2/src/domains/vocab/services/vocab.service.ts` | Quota, CSV batches and writes. |
| `vocab-management-be-2/src/domains/catalog/plan/services/plan-quota.service.ts` | Plan quota checks. |
| `vocab-management-be-2/src/domains/vocab/repositories/vocab.repository.ts` | Cache clearing. |

## Related

- [Backend](/docs/architecture/backend)
- [Route](/docs/architecture/backend-route)
- [Statistics and mastery](/docs/architecture/backend-statistics-mastery)
