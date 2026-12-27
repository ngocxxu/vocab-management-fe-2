# Search

Each vocab word gets an embedding, which is a list of numbers that stands for its meaning. The embeddings are stored in Qdrant. Semantic search compares meaning, not only spelling.

## Steps

1. A word is created or changed.
2. Sequin, a Postgres change feed, posts to `POST /internal/cdc/vocab-changed`. The route is `@Public()` and checks the `Authorization` header. It then wakes the embedding worker.
3. The embedding worker also runs every 30 seconds. This covers a webhook that is lost.
4. The worker builds the embedding through the embedding provider. That provider runs behind a circuit breaker. The worker then stores the vector in Qdrant.
5. The Qdrant keep-alive runs on Monday and Thursday at 03:00.

## Diagram

```mermaid
flowchart TD
    A[Vocab created or changed] --> B[Postgres]
    B --> C[Sequin change feed]
    C -->|wake up only| D[Embedding worker]
    T[Timer, every 30 seconds] --> D
    D --> E[Find rows that are due]
    E --> F[Embedding provider]
    F --> G[Store vector in Qdrant]
    H[Semantic search] --> G
```

## Search and settings routes

| Route | Use |
|---|---|
| `GET /api/v1/vocabs/search/semantic` | Search words by meaning. |
| `GET /api/v1/vocabs/search/semantic/grouped` | Search results grouped. |
| `GET /api/v1/config/embedding` | Read the embedding model setting (admin). |
| `PUT /api/v1/config/embedding` | Change the embedding model setting (admin). |

## Webhook and retries

- **The CDC webhook ignores its payload (ADR 0001).** It only wakes the worker, with a debounce of at least 2 seconds. The worker finds the real changes with its own SQL fingerprint. If Sequin drops an event, results are stale for up to about 30 seconds, but never wrong.
- **Embedding retries have no attempt cap (ADR 0002).** A failed row retries about every 6 hours, with no limit. A row that always fails keeps costing one call per retry. `attempt` and `lastError` are stored, so a query can find stuck rows, but nothing shows them yet.

## Switching the embedding model

Source: ADR 0010 (`docs/adr/0010-admin-selectable-embedding-model.md` in the BE repo).

- An admin picks the model with `/config/embedding`. The value must be a key in the model registry (`EMBEDDING_MODELS`).
- The config keeps two pointers. `serving` is the model search reads. `target` is the model the worker builds.
- The worker embeds rows into `target`. `serving` moves to `target` only when no row is still pending for it. The old Qdrant collection stays until someone deletes it.
- A target change uses compare-and-set. Two admins saving at once get a 409, not a lost update.
- Vectors from two models are never mixed in one search.
- The first deploy after this change re-embeds every row once.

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
