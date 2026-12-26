# Auth on every route

Every route passes a global auth guard, unless it is marked `@Public()`. The guard checks the Auth0 access token on the server. Then it maps the token to a user in our database.

## Steps

| Step | What happens |
|---|---|
| 1 | Skip `OPTIONS` requests and routes marked `@Public()`. |
| 2 | Read the `Authorization: Bearer` token. No token gives 401 "No authentication token provided". |
| 3 | Check the token: RS256 signature from Auth0's keys, issuer, audience, allowed algorithm, and the `sub` and `exp` claims. A failed check gives 401 "Invalid or expired token". |
| 4 | Map the token to a local user (see [Identity table](/docs/architecture/backend-identity)). The database user is set on the request as `currentUser`. |
| 5 | Roles come only from the database. Role claims in the token are ignored. |

A route marked `@AllowUnprovisioned()` can run without a local user.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/auth/guards/global-auth.guard.ts` | The global guard and its steps. |
| `vocab-management-be-2/src/auth/services/auth-token.service.ts` | Checks the token with Auth0's keys. |
| `vocab-management-be-2/src/auth/utils/bind-request-user.util.ts` | Sets `currentUser` on the request. |
| `vocab-management-be-2/src/auth/guards/roles.guard.ts` | Checks the database role. |

## Related

- [Backend](/docs/architecture/backend)
- [Identity table](/docs/architecture/backend-identity)
- [Endpoints and roles](/docs/architecture/backend-endpoints-roles)
