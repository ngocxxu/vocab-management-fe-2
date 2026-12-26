# Redis and cache

Redis holds cache entries, locks, queues and short-lived flags. Each key starts with a prefix that names its area.

## Prefixes

The prefixes come from the `RedisPrefix` enum:

| Prefix | Used for |
|---|---|
| `vocab:` | Vocab cache. |
| `vocab-trainer:` | Trainer data and locks. |
| `user:` | User data. |
| `session:` | Sessions. |
| `cache:` | General cache. |
| `lock:` | Locks. |
| `queue:` | Queue data. |
| `notification:` | Notifications. |
| `subject:`, `word-type:`, `language:`, `language-folder:` | Catalog caches. |

The enum has more prefixes than this table lists.

## Cache rules

- Vocab reads are cached under the `vocab:` prefix.
- After a vocab write, the repository clears the cache for that word (`clearCacheById`) and the list caches (`clearListCaches`). The write flow calls both.
- The language, subject and word type repositories use Redis for their caches.
- The chat cancel flag lasts 300 seconds (`CHAT_CANCEL_TTL_SECONDS`).
- A trainer job lock uses the key `lock:vocab-trainer:trainer:<trainerId>:<jobType>`.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/shared/utils/redis-key.util.ts` | `RedisPrefix` enum. |
| `vocab-management-be-2/src/domains/vocab/repositories/vocab.repository.ts` | Vocab cache and clearing. |
| `vocab-management-be-2/src/domains/chat/constants/chat.constants.ts` | Chat cancel TTL. |

## Related

- [Backend](/docs/architecture/backend)
- [Database](/docs/architecture/backend-database)
- [Background jobs](/docs/architecture/backend-background-jobs)
