# Cơ sở dữ liệu

Ứng dụng lưu dữ liệu trong PostgreSQL. Prisma là bộ công cụ làm việc với cơ sở dữ liệu mà code dùng để đọc và ghi dữ liệu.

## Chi tiết

- **Schema.** Schema Prisma nằm ở `prisma/schema.prisma`. Nó dùng provider `postgresql` và client `prisma-client-js`.
- **Tên bảng.** `@@map` đặt tên bảng. Schema có 32 model được ánh xạ. Ví dụ, model `Subject` ánh xạ tới bảng `subject`.
- **Tên cột.** `@map` đặt tên cột theo snake_case. Ví dụ là `price_label`, `subject_id` và `question_type`.
- **Migration.** Các file migration nằm trong `prisma/migrations`.
- **Seed.** `prisma/seed.ts` nạp dữ liệu mẫu ban đầu.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/prisma/schema.prisma` | Model, tên và quan hệ. |
| `vocab-management-be-2/prisma/migrations` | Lịch sử migration. |
| `vocab-management-be-2/prisma/seed.ts` | Script seed. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Quy tắc kiến trúc](/docs/architecture/backend-architecture-rules)
- [Redis và cache](/docs/architecture/backend-redis-cache)
