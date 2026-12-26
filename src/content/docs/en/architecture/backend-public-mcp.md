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

## Auth and scopes

- `McpAuthGuard` checks the Auth0 access token. Its audience must match `MCP_RESOURCE_URL`.
- The issuer and subject are then mapped to a user (see [Identity table](/docs/architecture/backend-identity)).
- A missing or bad token gets 401 with a `WWW-Authenticate` header.
- Free-plan (GUEST) users cannot use MCP.
- Scopes are `vocab:read`, `vocab:write` and `vocab:delete`. A tool called without its scope returns an `insufficient_scope` tool error.

## Tools

The endpoint exposes nine tools: `list_vocab`, `add_vocab`, `update_vocab`, `delete_vocab`, `list_word_types`, `list_subjects`, `create_subject`, `list_folders` and `create_folder`.

Output uses `PublicVocabMapper`. It hides the user ID, folder ID and embedding state.

## Token lifetime and revoke

- The access token lifetime is set in Auth0. It is not in this repo: 900 seconds per the Auth0 setting, not checked in code.
- The backend checks the token itself, so a token keeps working until it expires, even after a revoke.
- Revoking the grant in Auth0 invalidates the refresh token. The client cannot get a new access token, so it must connect again.
- A revoked client can still call the endpoint for at most 900 seconds, per the Auth0 setting (not checked in code).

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
