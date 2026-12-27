# Identity table

Each login maps to one user by its issuer and subject pair. Email is never used to find or link a user.

## Details

- **Table.** The `Identity` model stores one external login. Its unique key is `issuer` + `subject` (`@@unique([issuer, subject])`). Each identity belongs to one internal `User`.
- **Lookup.** The user identity repository finds the user by issuer and subject.
- **Email.** The auth identity service never uses email to find or link an account.
- **Second sign-in method.** Linking a second method checks an Auth0 ID token. The check covers the RS256 signature, the issuer, the audience (the web app client ID), and the `sub` and `exp` claims.
- **Password login.** The add-password service creates the login for the user's own email. It writes the identity row when the login is created. Auth0 then handles setting the password.

## Linking a second sign-in method

The full link flow, its nonce, and its checks are in [Account link](/docs/architecture/backend-account-link). The rules on this page still apply: a login is found by issuer and subject, never by email.

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/prisma/schema.prisma` | The `Identity` model. |
| `vocab-management-be-2/src/auth/services/auth-identity.service.ts` | Resolves a login to a user. |
| `vocab-management-be-2/src/domains/identity/user/repositories/user-identity.repository.ts` | Finds a user by issuer and subject. |
| `vocab-management-be-2/src/auth/services/auth-token.service.ts` | `verifyIdToken` for linking. |
| `vocab-management-be-2/src/domains/identity/auth/services/add-password.service.ts` | Adds a password login. |

## Related

- [Backend](/docs/architecture/backend)
- [Auth on every route](/docs/architecture/backend-auth)
