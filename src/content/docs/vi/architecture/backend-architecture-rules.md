# Quy tắc kiến trúc

Mỗi tính năng dùng cùng một bộ lớp. Controller xử lý HTTP. Service giữ các quy tắc nghiệp vụ. Repository làm việc với cơ sở dữ liệu.

## Các lớp trong một domain

Hầu hết domain có các thư mục: `controllers`, `services`, `repositories`, `mappers`, `dto`, `exceptions`, `pipes`, `processors`, `entities` và `types`. Domain từ vựng có đủ các thư mục này.

## Quy tắc

1. Controller gọi service. Nó không gọi repository.
2. Service kiểm tra quy tắc trước. Ví dụ, `VocabService` gọi `PlanQuotaService.assertCreationQuota` trước khi tạo từ.
3. Truy vấn của repository nhận user ID làm bộ lọc. Repository mastery của từ vựng tìm một dòng mastery theo ID từ và ID người dùng.
4. Mapper chuyển dòng database thành đối tượng phản hồi. Đầu ra MCP công khai dùng `PublicVocabMapper`, ẩn user ID, folder ID và trạng thái embedding.
5. DTO kiểm tra dữ liệu yêu cầu (xem [Route](/docs/architecture/backend-route)).
6. Mỗi lần ghi xóa cache của dữ liệu nó thay đổi (xem [Redis và cache](/docs/architecture/backend-redis-cache)).

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/vocab/controllers/vocab.controller.ts` | Ví dụ controller. |
| `vocab-management-be-2/src/domains/vocab/services/vocab.service.ts` | Ví dụ service có kiểm tra hạn mức. |
| `vocab-management-be-2/src/domains/vocab/repositories/vocab-mastery.repository.ts` | Repository lọc theo người dùng. |
| `vocab-management-be-2/src/domains/mcp/mappers/public-vocab.mapper.ts` | Mapper cho đầu ra công khai. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Cơ sở dữ liệu](/docs/architecture/backend-database)
