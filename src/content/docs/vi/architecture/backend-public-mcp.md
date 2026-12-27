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

## Cài đặt Auth0

Nguồn: ADR 0006 và ADR 0007 trong repo BE.

1. Dùng một tenant Auth0 cho mỗi môi trường. Bật CIMD Registration và Resource Parameter Compatibility Profile. Giữ đăng ký client động tắt.
2. Tạo một API có identifier giống `MCP_RESOURCE_URL`. Thêm các scope `vocab:read`, `vocab:write` và `vocab:delete`.
3. Đặt `MCP_ENABLED=true`, `AUTH0_ISSUER` và `MCP_RESOURCE_URL`. Khi `MCP_ENABLED` không phải `true`, endpoint và metadata trả về 404.
4. Admin import CIMD URL của từng client. Chỉ client đã import mới nhận token.
5. Promote từng connection mà client dùng lên mức domain. Việc này ảnh hưởng mọi app bên thứ ba trong tenant, nên cần xem lại trước khi lên production.
6. Đặt thời hạn access token của MCP API là 900 giây.

## Xác thực và scope

- `McpAuthGuard` kiểm tra access token của Auth0. Audience phải khớp với `MCP_RESOURCE_URL`.
- Issuer và subject sau đó được ánh xạ tới một người dùng (xem [Bảng identity](/docs/architecture/backend-identity)).
- Token thiếu hoặc sai nhận 401 kèm header `WWW-Authenticate`.
- Quyền dùng MCP theo gói (ADR 0007). Người dùng `GUEST` nhận 403 `mcp_requires_plan`. `MEMBER` và `ADMIN` dùng được MCP.
- `mcpAccess` là công tắc tắt của admin, mặc định bật. Người dùng bị admin tắt nhận 403 `mcp_access_disabled`. Cờ này không bao giờ cấp quyền cho `GUEST`.
- Vai trò và cờ được đọc từ database ở mỗi request, nên hạ gói hoặc tắt quyền có hiệu lực ở lần gọi kế tiếp.
- Các scope là `vocab:read`, `vocab:write` và `vocab:delete`. Gọi công cụ thiếu scope trả về lỗi công cụ `insufficient_scope`.

## Công cụ

Endpoint có chín công cụ: `list_vocab`, `add_vocab`, `update_vocab`, `delete_vocab`, `list_word_types`, `list_subjects`, `create_subject`, `list_folders` và `create_folder`.

Đầu ra dùng `PublicVocabMapper`. Nó ẩn user ID, folder ID và trạng thái embedding.

## Thời hạn token và thu hồi

- Access token MCP sống 900 giây (15 phút). Giá trị này đặt trên MCP API trong Auth0 (ADR 0006). Mặc định web là 86400 giây là quá dài.
- Backend tự kiểm tra token, nên token vẫn dùng được cho tới khi hết hạn, kể cả sau khi thu hồi.
- Thu hồi grant của người dùng làm Auth0 từ chối refresh token mới. Client phải kết nối lại khi access token hết hạn. Trong thử nghiệm trên dev, ChatGPT vẫn hoạt động ngay sau khi thu hồi. Sau 15 phút, nó không còn kết nối và yêu cầu người dùng kết nối lại.
- Management API liệt kê và thu hồi grant của người dùng (ADR 0006).

## Sơ đồ

```mermaid
sequenceDiagram
  participant C as Client AI
  participant A as Auth0
  participant M as Endpoint MCP
  C->>A: Đăng nhập bằng PKCE và resource = MCP_RESOURCE_URL
  A-->>C: Đồng ý, rồi access token (900 giây)
  C->>M: POST /api/v1/mcp kèm Bearer token
  M->>M: McpRequestGuard: HTTPS, Origin, kích thước body
  M->>M: McpAuthGuard: audience, người dùng, gói, mcpAccess
  M->>M: Công cụ kiểm tra scope
  M-->>C: Kết quả công cụ
```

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
