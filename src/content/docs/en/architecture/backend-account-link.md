# Account link

A signed-in user can connect a second sign-in method, such as Google. Both methods then open the same user. The session decides who is linked. Email never does.

## Core idea

- One row in the `Identity` table maps an `(issuer, subject)` pair to one user (`@@unique([issuer, subject])`).
- To prove the caller controls the second login, the FE sends an Auth0 ID token. The token must come from a sign-in started for this link, with a server-issued nonce and a fresh `auth_time`.

## Flow

1. The FE asks for a nonce: `POST /auth/identities/link-nonce`. The nonce lives 300 seconds (`LINK_NONCE_TTL_SECONDS`).
2. The FE starts a sign-in with `prompt=login` and `max_age=300`, so the user really signs in again.
3. The FE sends the ID token: `POST /auth/identities/link`.
4. The BE checks, in this order:

| Check | Failure |
|---|---|
| The ID token is valid (signature, issuer, audience, expiry) | `id_token_invalid` (401) |
| The nonce exists, belongs to this user, is unused and is not expired | `link_nonce_invalid` (403) |
| `auth_time` is at most 300 seconds old | `link_proof_stale` (403) |
| `email_verified` is `true`. The email is never compared with the user's email. | `email_not_verified` (403) |
| `(issuer, subject)` is free, or already belongs to this user | `identity_already_linked` (409) when another user owns it |

Rate limits (per minute): the nonce route allows 10 requests. The link route allows 5, on purpose, because a stolen proof should not be retried fast.

## Diagram

```mermaid
flowchart TD
  a["FE: POST /auth/identities/link-nonce"] --> b["Sign in again with prompt=login and max_age=300"]
  b --> c["FE: POST /auth/identities/link with the ID token"]
  c --> d{"ID token valid?"}
  d -- no --> e["401 id_token_invalid"]
  d -- yes --> f{"Nonce unused and owned by this user?"}
  f -- no --> g["403 link_nonce_invalid"]
  f -- yes --> h{"auth_time within 300 seconds?"}
  h -- no --> i["403 link_proof_stale"]
  h -- yes --> j{"email_verified is true?"}
  j -- no --> k["403 email_not_verified"]
  j -- yes --> l{"Who owns issuer and subject?"}
  l -- nobody --> m["Insert identity row: linked"]
  l -- same user --> n["No change"]
  l -- another user --> o["409 identity_already_linked"]
```

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/identity/auth/services/account-link.service.ts` | The link checks. |
| `vocab-management-be-2/src/domains/identity/auth/repositories/link-nonce.repository.ts` | Nonce storage. |
| `vocab-management-be-2/src/domains/identity/auth/controllers/auth.controller.ts` | The link routes and throttles. |
| `vocab-management-be-2/src/domains/identity/auth/dto/auth.input.ts` | The link request body. |

## Related

- [Identity table](/docs/architecture/backend-identity)
- [Auth on every route](/docs/architecture/backend-auth)
