# AI và MCP

App gọi nhiều provider AI qua một factory. Chat có registry công cụ riêng, nên AI có thể gọi các hành động của app. Endpoint MCP công khai có một danh sách riêng gồm chín công cụ.

## Provider AI

`AiProviderFactory` chọn provider theo tên. Các provider nằm trong `src/domains/ai/providers`:

| Provider | File |
|---|---|
| Gemini | `gemini.provider.ts` |
| Groq | `groq.provider.ts` |
| OmniRoute | `omniroute.provider.ts` |
| Tương thích OpenAI | `openai-compatible.provider.ts` (lớp cơ sở) |

Danh sách model và tác vụ được đọc từ `GET /api/v1/config/ai-models` và `GET /api/v1/config/ai-tasks`.

## Công cụ của chat

Registry công cụ chat (`McpToolRegistry`) có 12 công cụ. Gồm `list_vocab`, `search_vocab_semantic`, `create_vocab`, `update_vocab`, `delete_vocab`, `create_subject`, `delete_subject`, `submit_multiple_choice_answers` và `cancel_reminder`. Các cấp được xếp theo thứ tự GUEST, MEMBER, ADMIN.

## Công cụ MCP công khai

Endpoint công khai có chín công cụ. Xem [MCP công khai](/docs/architecture/backend-public-mcp).

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/ai/providers/ai-provider.factory.ts` | Chọn provider. |
| `vocab-management-be-2/src/domains/ai/controllers/ai-model-catalog.controller.ts` | Danh sách model và tác vụ. |
| `vocab-management-be-2/src/domains/chat/services/mcp-tool-registry.service.ts` | Công cụ chat. |
| `vocab-management-be-2/src/domains/mcp/services/public-mcp-tool-registry.service.ts` | Công cụ MCP công khai. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Trò chuyện AI](/docs/architecture/backend-ai-chat)
- [MCP công khai](/docs/architecture/backend-public-mcp)
