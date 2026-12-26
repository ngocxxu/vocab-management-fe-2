# Search

Each vocab word gets an embedding, which is a list of numbers that stands for its meaning. The embeddings are stored in Qdrant. Semantic search compares meaning, not only spelling.

## Steps

1. A word is created or changed.
2. Sequin, a Postgres change feed, posts to `POST /internal/cdc/vocab-changed`. The route is `@Public()` and checks the `Authorization` header. It then wakes the embedding worker.
3. The embedding worker also runs every 30 seconds. This covers a webhook that is lost.
4. The worker builds the embedding through the embedding provider. That provider runs behind a circuit breaker. The worker then stores the vector in Qdrant.
5. The Qdrant keep-alive runs on Monday and Thursday at 03:00.

## Search and settings routes

| Route | Use |
|---|---|
| `GET /api/v1/vocabs/search/semantic` | Search words by meaning. |
| `GET /api/v1/vocabs/search/semantic/grouped` | Search results grouped. |
| `GET /api/v1/config/embedding` | Read the embedding model setting (admin). |
| `PUT /api/v1/config/embedding` | Change the embedding model setting (admin). |

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/vocab/services/vocab-embedding-worker.service.ts` | Embedding worker. |
| `vocab-management-be-2/src/domains/vocab/services/qdrant.service.ts` | Qdrant client and keep-alive. |
| `vocab-management-be-2/src/domains/vocab/controllers/cdc-webhook.controller.ts` | Sequin webhook. |
| `vocab-management-be-2/src/domains/vocab/controllers/embedding-model.controller.ts` | Embedding model settings. |
| `vocab-management-be-2/src/domains/ai/providers/embedding.provider.ts` | Embedding provider. |

## Related

- [Backend](/docs/architecture/backend)
- [Scheduled jobs](/docs/architecture/backend-scheduled-jobs)
- [AI and MCP](/docs/architecture/backend-ai-mcp)
