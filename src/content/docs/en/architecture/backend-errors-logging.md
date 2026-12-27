# Errors and logs

Errors leave the API as standard HTTP errors. Logs go through one logger. Sentry receives unexpected exceptions.

## Details

- **Domain exceptions.** Each domain has an `exceptions` folder. Each class extends a Nest HTTP exception. For example, `VocabNotFoundException` extends `NotFoundException`. MCP has its own set, such as `McpBadRequestException` and `McpPayloadTooLargeException`.
- **Global filters.** `server.ts` registers `PrismaExceptionFilter` and `HttpExceptionFilter`. Both write to the Winston logger.
- **Outside services.** Calls to outside services run through an opossum circuit breaker. The helper is `externalBreakerOptions(timeoutMs)`. The embedding provider and the mail provider use it.
- **Logger.** `LoggerService` wraps the Winston logger. It has `info`, `warn` and `error`.
- **Sentry.** Sentry starts in `src/instrument.ts`. Some errors are sent with tags. For example, the chat processor reports an exhausted AI loop.
- **Chat errors.** Chat sends errors to the browser as `ai_error` events with a `code`, such as `AUTH_REQUIRED`, `RATE_LIMITED` or `ENQUEUE_FAILED`.

## Sentry switch

Sentry starts only when `SENTRY_ENABLED` is exactly `true`. If the DSN is missing, the app logs a warning.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/common/filters/prisma-exception.filter.ts` | Maps Prisma errors. |
| `vocab-management-be-2/src/common/filters/http-exception.filter.ts` | Formats HTTP errors. |
| `vocab-management-be-2/src/shared/utils/circuit-breaker.util.ts` | Circuit breaker options. |
| `vocab-management-be-2/src/shared/services/logger.service.ts` | Logger wrapper. |
| `vocab-management-be-2/src/instrument.ts` | Starts Sentry. |
| `vocab-management-be-2/src/domains/vocab/exceptions/vocab-not-found.exception.ts` | A domain exception example. |

## Related

- [Backend](/docs/architecture/backend)
- [Endpoints and roles](/docs/architecture/backend-endpoints-roles)
- [AI chat](/docs/architecture/backend-ai-chat)
