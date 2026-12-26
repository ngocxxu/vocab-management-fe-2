# Route

Every API route starts with `/api/v1`. Each controller sets its own path. A global validation pipe checks every request body against its DTO class.

## Details

- **Prefix.** `src/server.ts` sets the global prefix to `/api/v1/`. The `API_PREFIX` environment variable can replace it. The MCP metadata route is excluded from the prefix.
- **Validation.** The global `ValidationPipe` runs with `transform: true`, so payloads become DTO class instances. The `whitelist` option is commented out in code, so unknown fields are not stripped.
- **Route order.** Fixed paths must come before `:id` routes. For example, `search/semantic` is declared above `:id` in the vocab controller.

Example vocab routes:

| Method | Path | Action |
|---|---|---|
| GET | `/api/v1/vocabs` | List words |
| POST | `/api/v1/vocabs` | Create a word |
| GET | `/api/v1/vocabs/:id` | Get one word |
| PUT | `/api/v1/vocabs/:id` | Update a word |
| DELETE | `/api/v1/vocabs/:id` | Delete a word |
| GET | `/api/v1/vocabs/search/semantic` | Search by meaning |

Errors on these routes use the format described in [Errors and logs](/docs/architecture/backend-errors-logging).

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/server.ts` | Sets the prefix, validation pipe and filters. |
| `vocab-management-be-2/src/domains/vocab/controllers/vocab.controller.ts` | Vocab routes. |
| `vocab-management-be-2/src/domains/vocab/controllers/text-target.controller.ts` | Text target routes. |

## Related

- [Backend](/docs/architecture/backend)
- [Auth on every route](/docs/architecture/backend-auth)
