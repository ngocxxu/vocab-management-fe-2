# AI and MCP

The app calls several AI providers through one factory. The chat has its own tool registry, so the AI can call app actions. The public MCP endpoint has a separate list of nine tools.

## AI providers

`AiProviderFactory` picks a provider by name. The providers are in `src/domains/ai/providers`:

| Provider | File |
|---|---|
| Gemini | `gemini.provider.ts` |
| Groq | `groq.provider.ts` |
| OmniRoute | `omniroute.provider.ts` |
| OpenAI-compatible | `openai-compatible.provider.ts` (base class) |

Model and task lists are read from `GET /api/v1/config/ai-models` and `GET /api/v1/config/ai-tasks`.

## Chat tools

The chat tool registry (`McpToolRegistry`) lists 12 tools. They include `list_vocab`, `search_vocab_semantic`, `create_vocab`, `update_vocab`, `delete_vocab`, `create_subject`, `delete_subject`, `submit_multiple_choice_answers` and `cancel_reminder`. Tiers are ordered GUEST, then MEMBER, then ADMIN.

## Public MCP tools

The public endpoint exposes nine tools. See [Public MCP](/docs/architecture/backend-public-mcp).

## Key files

| File | Role |
|---|---|
| `vocab-management-be-2/src/domains/ai/providers/ai-provider.factory.ts` | Picks a provider. |
| `vocab-management-be-2/src/domains/ai/controllers/ai-model-catalog.controller.ts` | Model and task lists. |
| `vocab-management-be-2/src/domains/chat/services/mcp-tool-registry.service.ts` | Chat tools. |
| `vocab-management-be-2/src/domains/mcp/services/public-mcp-tool-registry.service.ts` | Public MCP tools. |

## Related

- [Backend](/docs/architecture/backend)
- [AI chat](/docs/architecture/backend-ai-chat)
- [Public MCP](/docs/architecture/backend-public-mcp)
