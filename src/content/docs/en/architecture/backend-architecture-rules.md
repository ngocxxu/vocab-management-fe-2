# Architecture rules

Each feature uses the same layers. Controllers handle HTTP. Services hold the business rules. Repositories talk to the database.

## Layers in a domain

Most domains have these folders: `controllers`, `services`, `repositories`, `mappers`, `dto`, `exceptions`, `pipes`, `processors`, `entities` and `types`. The vocab domain has all of them.

## Rules

1. A controller calls a service. It does not call a repository.
2. A service checks the rules first. For example, `VocabService` asks `PlanQuotaService.assertCreationQuota` before it creates a word.
3. Repository queries take the user ID as a filter. The vocab mastery repository finds a mastery row by word ID and user ID.
4. Mappers turn database rows into response objects. The public MCP output uses `PublicVocabMapper`, which hides the user ID, folder ID and embedding state.
5. DTOs check request data (see [Route](/docs/architecture/backend-route)).
6. Each write clears the cache for the data it changed (see [Redis and cache](/docs/architecture/backend-redis-cache)).

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/vocab/controllers/vocab.controller.ts` | Controller example. |
| `vocab-management-be-2/src/domains/vocab/services/vocab.service.ts` | Service example with quota check. |
| `vocab-management-be-2/src/domains/vocab/repositories/vocab-mastery.repository.ts` | Repository filtered by user. |
| `vocab-management-be-2/src/domains/mcp/mappers/public-vocab.mapper.ts` | Mapper for public output. |

## Related

- [Backend](/docs/architecture/backend)
- [Database](/docs/architecture/backend-database)
