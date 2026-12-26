# MCP công khai

Endpoint MCP công khai cho phép app AI bên ngoài đọc và thay đổi từ vựng của người dùng. Người dùng đăng nhập bằng Auth0 và đồng ý trước. MCP tắt trừ khi `MCP_ENABLED` đúng bằng `true`.

## Route

| Route | Dùng để |
|---|---|
| `GET /.well-known/oauth-protected-resource` | Metadata cho client. Nằm ngoài `/api/v1`. |
| `POST /api/v1/mcp` | Endpoint MCP. Streamable HTTP không trạng thái, trả về JSON. |
| `GET` và `DELETE` trên `/api/v1/mcp` | Trả về 405. |

## Kiểm tra request

Mỗi request đi qua các kiểm tra sau (`McpRequestGuard`):

| Kiểm tra | Lỗi |
|---|---|
| HTTPS trên production | 400 `https_required` |
| Origin nằm trong danh sách cho phép, khi có gửi Origin | 403 `origin_not_allowed` |
| Giới hạn kích thước body | 413 `body_too_large` |

Route còn có `@Throttle`, giới hạn 120 request mỗi phút cho mỗi địa chỉ IP.

## Xác thực và scope

- `McpAuthGuard` kiểm tra access token của Auth0. Audience phải khớp với `MCP_RESOURCE_URL`.
- Issuer và subject sau đó được ánh xạ tới một người dùng (xem [Bảng identity](/docs/architecture/backend-identity)).
- Token thiếu hoặc sai nhận 401 kèm header `WWW-Authenticate`.
- Người dùng gói miễn phí (GUEST) không dùng được MCP.
- Các scope là `vocab:read`, `vocab:write` và `vocab:delete`. Gọi công cụ thiếu scope trả về lỗi công cụ `insufficient_scope`.

## Công cụ

Endpoint có chín công cụ: `list_vocab`, `add_vocab`, `update_vocab`, `delete_vocab`, `list_word_types`, `list_subjects`, `create_subject`, `list_folders` và `create_folder`.

Đầu ra dùng `PublicVocabMapper`. Nó ẩn user ID, folder ID và trạng thái embedding.

## Thời hạn token và thu hồi

- Thời hạn access token được đặt trong Auth0. Nó không nằm trong repo này: 900 giây theo cài đặt Auth0, chưa kiểm tra trong code.
- Backend tự kiểm tra token, nên token vẫn dùng được cho tới khi hết hạn, kể cả sau khi thu hồi.
- Thu hồi grant trong Auth0 làm mất hiệu lực refresh token. Client không lấy được access token mới, nên phải kết nối lại.
- Client bị thu hồi vẫn gọi được endpoint tối đa 900 giây, theo cài đặt Auth0 (chưa kiểm tra trong code).

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/mcp/controllers/mcp.controller.ts` | Route MCP và throttle. |
| `vocab-management-be-2/src/domains/mcp/guards/mcp-request.guard.ts` | Kiểm tra request. |
| `vocab-management-be-2/src/domains/mcp/guards/mcp-auth.guard.ts` | Kiểm tra token và gói. |
| `vocab-management-be-2/src/domains/mcp/constants/mcp.constants.ts` | Scope và giới hạn IP. |
| `vocab-management-be-2/src/domains/mcp/services/public-mcp-tool-registry.service.ts` | Danh sách công cụ. |
| `vocab-management-be-2/src/config/mcp.config.ts` | Công tắc `MCP_ENABLED`. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [AI và MCP](/docs/architecture/backend-ai-mcp)
- [Bảng identity](/docs/architecture/backend-identity)
