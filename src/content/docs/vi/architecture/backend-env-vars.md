# Biến môi trường

Backend đọc cài đặt từ các biến môi trường. Một schema Joi kiểm tra các giá trị.

## Chi tiết

- **File mẫu.** `.env.example` liệt kê các biến, và `.env.e2e.example` chứa giá trị cho các bài kiểm thử end-to-end.
- **Schema.** `src/config/validation.schema.ts` xuất `validationSchema`. Nó kiểm tra từng biến.
- **Nhóm cấu hình.** Các cài đặt được nhóm theo khu vực bằng `registerAs`: app, auth0, database, firebase, jwt, mail, mcp, qdrant và redis.
- **Công tắc tính năng.** Endpoint MCP công khai tắt trừ khi `MCP_ENABLED` đúng bằng `true`. `MCP_RESOURCE_URL` có một quy tắc phụ thuộc vào `MCP_ENABLED`.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/.env.example` | Danh sách biến. |
| `vocab-management-be-2/.env.e2e.example` | Giá trị kiểm thử end-to-end. |
| `vocab-management-be-2/src/config/validation.schema.ts` | Schema Joi. |
| `vocab-management-be-2/src/config/index.ts` | Các export cấu hình. |
| `vocab-management-be-2/src/config/mcp.config.ts` | Cài đặt MCP. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [MCP công khai](/docs/architecture/backend-public-mcp)
