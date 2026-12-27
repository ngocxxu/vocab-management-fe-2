# Public MCP

The public MCP endpoint lets outside AI apps read and change a user's vocab. The user signs in with Auth0 and gives consent first. MCP is off unless `MCP_ENABLED` is exactly `true`.

## Routes

| Route | Use |
|---|---|
| `GET /.well-known/oauth-protected-resource` | Metadata for the client. It is outside `/api/v1`. |
| `POST /api/v1/mcp` | The MCP endpoint. Stateless Streamable HTTP with JSON responses. |
| `GET` and `DELETE` on `/api/v1/mcp` | Return 405. |

## Request checks

Each request passes these checks (`McpRequestGuard`):

| Check | Failure |
|---|---|
| HTTPS in production | 400 `https_required` |
| Origin in the allow list, when an Origin is sent | 403 `origin_not_allowed` |
| Body size limit | 413 `body_too_large` |

The route also has `@Throttle`, limited to 120 requests per minute per IP address.

## Auth0 setup

Source: ADR 0006 and ADR 0007 in the BE repo.

1. Use one Auth0 tenant per environment. Turn on CIMD Registration and the Resource Parameter Compatibility Profile. Keep dynamic client registration off.
2. Create an API whose identifier is the same as `MCP_RESOURCE_URL`. Add the scopes `vocab:read`, `vocab:write` and `vocab:delete`.
3. Set `MCP_ENABLED=true`, `AUTH0_ISSUER` and `MCP_RESOURCE_URL`. While `MCP_ENABLED` is not `true`, the endpoint and its metadata return 404.
4. An admin imports each client's CIMD URL. Only imported clients get tokens.
5. Promote each connection the clients use to domain level. This affects every third-party app in the tenant, so review it before production.
6. Set the access token lifetime of the MCP API to 900 seconds.

## Auth and scopes

- `McpAuthGuard` checks the Auth0 access token. Its audience must match `MCP_RESOURCE_URL`.
- The issuer and subject are then mapped to a user (see [Identity table](/docs/architecture/backend-identity)).
- A missing or bad token gets 401 with a `WWW-Authenticate` header.
- Access follows the plan (ADR 0007). A `GUEST` user gets 403 `mcp_requires_plan`. `MEMBER` and `ADMIN` can use MCP.
- `mcpAccess` is an admin off-switch, on by default. A user the admin switched off gets 403 `mcp_access_disabled`. The flag never grants access to a `GUEST`.
- The role and the flag are read from the database on every request, so a downgrade or switch-off takes effect on the next call.
- Scopes are `vocab:read`, `vocab:write` and `vocab:delete`. A tool called without its scope returns an `insufficient_scope` tool error.

## Tools

The endpoint exposes nine tools: `list_vocab`, `add_vocab`, `update_vocab`, `delete_vocab`, `list_word_types`, `list_subjects`, `create_subject`, `list_folders` and `create_folder`.

Output uses `PublicVocabMapper`. It hides the user ID, folder ID and embedding state.

## Token lifetime and revoke

- The MCP access token lives 900 seconds (15 minutes). This is set on the MCP API in Auth0 (ADR 0006). The web default of 86400 seconds was too long.
- The backend checks the token itself, so a token works until it expires, even after a revoke.
- Revoking a user's grant makes Auth0 refuse new refresh tokens. The client must connect again once its access token expires. In the dev test, ChatGPT still worked right after the revoke. After 15 minutes it had no working connection and asked the user to connect again.
- The Management API lists and revokes a user's grants (ADR 0006).

## Diagram

```mermaid
sequenceDiagram
  participant C as AI client
  participant A as Auth0
  participant M as MCP endpoint
  C->>A: Sign in with PKCE and resource = MCP_RESOURCE_URL
  A-->>C: Consent, then access token (900 seconds)
  C->>M: POST /api/v1/mcp with Bearer token
  M->>M: McpRequestGuard: HTTPS, Origin, body size
  M->>M: McpAuthGuard: audience, user, plan, mcpAccess
  M->>M: Tool checks its scope
  M-->>C: Tool result
```

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/mcp/controllers/mcp.controller.ts` | MCP routes and throttle. |
| `vocab-management-be-2/src/domains/mcp/guards/mcp-request.guard.ts` | Request checks. |
| `vocab-management-be-2/src/domains/mcp/guards/mcp-auth.guard.ts` | Token and plan check. |
| `vocab-management-be-2/src/domains/mcp/constants/mcp.constants.ts` | Scopes and the IP limit. |
| `vocab-management-be-2/src/domains/mcp/services/public-mcp-tool-registry.service.ts` | Tool list. |
| `vocab-management-be-2/src/config/mcp.config.ts` | `MCP_ENABLED` switch. |

## Related

- [Backend](/docs/architecture/backend)
- [AI and MCP](/docs/architecture/backend-ai-mcp)
- [Identity table](/docs/architecture/backend-identity)
