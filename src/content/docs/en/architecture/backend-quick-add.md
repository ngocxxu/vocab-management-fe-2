# Quick-add vocab (API key)

A user adds a word from another app, such as an iOS Shortcut, with a personal API key. The request does not carry a login session. The key decides the language folder, so the request body has no language fields.

## API keys

- Only `ADMIN` and `MEMBER` users can create keys. `GUEST` users cannot.
- A key has a name and a scope. The only scope is `QUICK_ADD_VOCAB`.
- A key can call only the quick-add route, and only with its scope.

## API

```
POST /vocabs/quick-add
X-Api-Key: <key>
Content-Type: application/json

{ "textSource": "serendipity" }
```

| Result | Code |
|---|---|
| Word created | `201` with the vocab |
| `X-Api-Key` header missing or key invalid | `401` |
| Key has no `QUICK_ADD_VOCAB` scope | `403` |

## Diagram

```mermaid
flowchart LR
  a["Shortcut or other client"] -->|"POST /vocabs/quick-add with X-Api-Key"| b["ApiKeyGuard"]
  b -->|"header missing or key invalid"| c["401"]
  b -->|"no QUICK_ADD_VOCAB scope"| d["403"]
  b -->|"valid key"| e["VocabService.quickAdd"]
  e --> f["Word saved in the key's folder"]
  f --> g["201 with the vocab"]
```

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/vocab/controllers/vocab.controller.ts` | The `quick-add` route. |
| `vocab-management-be-2/src/shared/guards/api-key.guard.ts` | Reads `X-Api-Key` and checks the scope. |
| `vocab-management-be-2/src/domains/identity/api-key/services/api-key.service.ts` | Authenticates keys. |
| `vocab-management-be-2/src/domains/identity/api-key/dto/create-api-key.input.ts` | Key creation input. |

## Related

- [Vocab CRUD](/docs/architecture/backend-vocab-crud)
- [Background jobs](/docs/architecture/backend-background-jobs)
