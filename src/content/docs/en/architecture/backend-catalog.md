# Catalogs

Catalogs are shared lists: languages, language folders, plans, subjects and word types. Each one has its own controller, service and repository.

## Routes

| Catalog | Routes |
|---|---|
| Languages | `GET /api/v1/languages`, `GET /api/v1/languages/:id`, `POST /api/v1/languages` |
| Language folders | `GET /api/v1/language-folders`, `GET /api/v1/language-folders/my`, `GET /api/v1/language-folders/:id`, `POST`, `PUT /:id`, `DELETE /:id` |
| Subjects | `GET /api/v1/subjects`, `GET /:id`, `POST /generate`, `POST`, `PUT /:id`, `PATCH /reorder`, `DELETE /:id` |
| Word types | `GET /api/v1/word-types`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id` |
| Plans | `GET /api/v1/plans`, `POST`, `PUT /:role`, `DELETE /:role` |

## Rules

1. **Quota.** Creating a language folder or a subject checks the plan quota first.
2. **Cache.** The language, subject and word type repositories use Redis (see [Redis and cache](/docs/architecture/backend-redis-cache)).
3. **Subject AI.** `POST /api/v1/subjects/generate` queues a `SUBJECT_GENERATE` job. The result is sent on the `subject-generate-result` socket event (see [Background jobs](/docs/architecture/backend-background-jobs)).
4. **Plans.** Plan routes use the role (`ADMIN`, `MEMBER` or `GUEST`) as the key.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/catalog/language/controllers/language.controller.ts` | Language routes. |
| `vocab-management-be-2/src/domains/catalog/language-folder/controllers/language-folder.controller.ts` | Folder routes. |
| `vocab-management-be-2/src/domains/catalog/subject/controllers/subject.controller.ts` | Subject routes. |
| `vocab-management-be-2/src/domains/catalog/word-type/controllers/word-type.controller.ts` | Word type routes. |
| `vocab-management-be-2/src/domains/catalog/plan/controllers/plan.controller.ts` | Plan routes. |
| `vocab-management-be-2/src/domains/catalog/plan/services/plan-quota.service.ts` | Quota checks. |

## Related

- [Backend](/docs/architecture/backend)
- [Vocab CRUD](/docs/architecture/backend-vocab-crud)
- [Redis and cache](/docs/architecture/backend-redis-cache)
