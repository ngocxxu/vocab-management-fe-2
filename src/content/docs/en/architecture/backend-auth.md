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

## Diagram

```mermaid
flowchart TD
    A[Request] --> B{OPTIONS or public route?}
    B -->|Yes| Z[Allow, no check]
    B -->|No| C{Bearer token sent?}
    C -->|No| D[401 No authentication token provided]
    C -->|Yes| E{Token valid? RS256, issuer, audience, sub, exp}
    E -->|No| F[401 Invalid or expired token]
    E -->|Yes| G{Local user found?}
    G -->|No, route allows unprovisioned| H[Continue without currentUser]
    G -->|No| I[401 Unauthorized]
    G -->|Yes| J{User still active?}
    J -->|No| K[401 This account has been deleted]
    J -->|Yes| L[Set currentUser from the database]
    L --> M{Role check with database role}
    M -->|Not allowed| N[403 Access denied]
    M -->|Allowed| O[Run the route]
```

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
