# Environment variables

The backend reads its settings from environment variables. A Joi schema checks the values.

## Details

- **Example files.** `.env.example` lists the variables, and `.env.e2e.example` holds the values for end-to-end tests.
- **Schema.** `src/config/validation.schema.ts` exports `validationSchema`. It checks each variable.
- **Config groups.** Settings are grouped by area with `registerAs`: app, auth0, database, firebase, jwt, mail, mcp, qdrant and redis.
- **Feature switch.** The public MCP endpoint is off unless `MCP_ENABLED` is exactly `true`. `MCP_RESOURCE_URL` has a rule that depends on `MCP_ENABLED`.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/.env.example` | Variable list. |
| `vocab-management-be-2/.env.e2e.example` | End-to-end test values. |
| `vocab-management-be-2/src/config/validation.schema.ts` | Joi schema. |
| `vocab-management-be-2/src/config/index.ts` | Config exports. |
| `vocab-management-be-2/src/config/mcp.config.ts` | MCP settings. |

## Related

- [Backend](/docs/architecture/backend)
- [Public MCP](/docs/architecture/backend-public-mcp)
