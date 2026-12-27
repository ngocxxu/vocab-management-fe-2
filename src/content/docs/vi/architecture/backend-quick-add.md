# Thêm từ nhanh (API key)

Người dùng thêm một từ từ app khác, như iOS Shortcut, bằng API key cá nhân. Request không mang phiên đăng nhập. Key quyết định thư mục ngôn ngữ, nên body của request không có trường ngôn ngữ.

## API key

- Chỉ người dùng `ADMIN` và `MEMBER` mới tạo được key. Người dùng `GUEST` thì không.
- Key có tên và scope. Scope duy nhất là `QUICK_ADD_VOCAB`.
- Key chỉ gọi được route quick-add, và chỉ khi có đúng scope.

## API

```
POST /vocabs/quick-add
X-Api-Key: <key>
Content-Type: application/json

{ "textSource": "serendipity" }
```

| Kết quả | Mã |
|---|---|
| Đã tạo từ | `201` kèm từ |
| Thiếu header `X-Api-Key` hoặc key sai | `401` |
| Key không có scope `QUICK_ADD_VOCAB` | `403` |

## Sơ đồ

```mermaid
flowchart LR
  a["Shortcut hoặc client khác"] -->|"POST /vocabs/quick-add kèm X-Api-Key"| b["ApiKeyGuard"]
  b -->|"thiếu header hoặc key sai"| c["401"]
  b -->|"không có scope QUICK_ADD_VOCAB"| d["403"]
  b -->|"key hợp lệ"| e["VocabService.quickAdd"]
  e --> f["Lưu từ vào thư mục của key"]
  f --> g["201 kèm từ"]
```

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/vocab/controllers/vocab.controller.ts` | Route `quick-add`. |
| `vocab-management-be-2/src/shared/guards/api-key.guard.ts` | Đọc `X-Api-Key` và kiểm tra scope. |
| `vocab-management-be-2/src/domains/identity/api-key/services/api-key.service.ts` | Xác thực key. |
| `vocab-management-be-2/src/domains/identity/api-key/dto/create-api-key.input.ts` | Input tạo key. |

## Liên quan

- [CRUD từ vựng](/docs/architecture/backend-vocab-crud)
- [Job nền](/docs/architecture/backend-background-jobs)
