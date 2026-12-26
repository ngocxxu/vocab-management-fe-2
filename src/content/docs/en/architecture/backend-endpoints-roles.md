# Endpoints and roles

There are three roles: ADMIN, MEMBER and GUEST. A route can allow only some roles with `@Roles`. A route marked `@Public()` skips the auth guard. Some routes also set a rate limit with `@Throttle`.

## Roles

| Role | Meaning |
|---|---|
| ADMIN | Full access, including admin routes. |
| MEMBER | Normal signed-in user. |
| GUEST | Free plan. No MCP, and fewer AI chat steps and requests. |

The database role is the only source of truth. The roles guard returns 403 "Access denied. Required one of roles: ..." when the role does not match.

## Examples

| Route area | Allowed roles | Source |
|---|---|---|
| User admin routes | ADMIN | `user.controller.ts` |
| Cloudinary upload signature | ADMIN, MEMBER | `cloudinary.controller.ts` |
| Vocab trainer routes (some) | ADMIN, MEMBER, GUEST | `vocab-trainer.controller.ts` |
| Audio attempt regrade | Not GUEST | `vocab-trainer-regrade.service.ts` |
| Public MCP | Not GUEST | `mcp-auth.guard.ts` |

## Public routes

- The public MCP routes (see [Public MCP](/docs/architecture/backend-public-mcp)).
- The Sequin webhook `POST /internal/cdc/vocab-changed`. It checks the `Authorization` header itself (see [Search](/docs/architecture/backend-search)).

## Rate limits

Limits are per minute, from `@Throttle` on each route:

| Route | Limit |
|---|---|
| Start exam (`GET /vocab-trainers/:id/exam`) | 20 |
| Job status (`GET /vocab-trainers/:id/exam/jobs/:jobId`) | 30 |
| AI regrade (`POST /vocab-trainers/:id/exam/regrade`) | 10 |
| MCP endpoint | 120 per IP address (`MCP_IP_LIMIT_PER_MINUTE`) |
| Auth email and link routes | 3 to 10 |

Submit (`PATCH /vocab-trainers/:id/exam`) has no `@Throttle`. It can still queue AI grading.

Chat has its own limits per tier, set in the chat constants: ADMIN 100, MEMBER 30 and GUEST 10 per window.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/auth/guards/roles.guard.ts` | Checks roles. |
| `vocab-management-be-2/src/domains/vocab-trainer/controllers/vocab-trainer.controller.ts` | Trainer roles and throttles. |
| `vocab-management-be-2/src/domains/identity/auth/controllers/auth.controller.ts` | Auth throttles. |
| `vocab-management-be-2/src/domains/chat/constants/chat.constants.ts` | Chat limits per tier. |

## Related

- [Backend](/docs/architecture/backend)
- [Auth on every route](/docs/architecture/backend-auth)
- [Errors and logs](/docs/architecture/backend-errors-logging)
