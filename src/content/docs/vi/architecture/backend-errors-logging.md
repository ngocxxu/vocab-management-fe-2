# Xử lý lỗi và log

Lỗi rời khỏi API dưới dạng lỗi HTTP chuẩn. Log đi qua một logger chung. Sentry nhận các ngoại lệ không mong muốn.

## Chi tiết

- **Ngoại lệ của domain.** Mỗi domain có một thư mục `exceptions`. Mỗi lớp kế thừa một ngoại lệ HTTP của Nest. Ví dụ, `VocabNotFoundException` kế thừa `NotFoundException`. MCP có bộ riêng, như `McpBadRequestException` và `McpPayloadTooLargeException`.
- **Filter toàn cục.** `server.ts` đăng ký `PrismaExceptionFilter` và `HttpExceptionFilter`. Cả hai ghi log vào Winston logger.
- **Dịch vụ bên ngoài.** Các lệnh gọi tới dịch vụ bên ngoài chạy qua circuit breaker opossum. Hàm hỗ trợ là `externalBreakerOptions(timeoutMs)`. Embedding provider và mail provider đều dùng nó.
- **Logger.** `LoggerService` bọc Winston logger. Nó có `info`, `warn` và `error`.
- **Sentry.** Sentry khởi động trong `src/instrument.ts`. Một số lỗi được gửi kèm tag. Ví dụ, chat processor báo cáo khi vòng lặp AI hết bước.
- **Lỗi chat.** Chat gửi lỗi tới trình duyệt dưới dạng sự kiện `ai_error` kèm `code`, như `AUTH_REQUIRED`, `RATE_LIMITED` hoặc `ENQUEUE_FAILED`.

## Công tắc Sentry

Sentry chỉ khởi động khi `SENTRY_ENABLED` đúng bằng `true`. Nếu thiếu DSN, app ghi một cảnh báo.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/common/filters/prisma-exception.filter.ts` | Chuyển lỗi Prisma. |
| `vocab-management-be-2/src/common/filters/http-exception.filter.ts` | Định dạng lỗi HTTP. |
| `vocab-management-be-2/src/shared/utils/circuit-breaker.util.ts` | Tùy chọn circuit breaker. |
| `vocab-management-be-2/src/shared/services/logger.service.ts` | Lớp bọc logger. |
| `vocab-management-be-2/src/instrument.ts` | Khởi động Sentry. |
| `vocab-management-be-2/src/domains/vocab/exceptions/vocab-not-found.exception.ts` | Ví dụ ngoại lệ của domain. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Endpoint và phân quyền](/docs/architecture/backend-endpoints-roles)
- [Trò chuyện AI](/docs/architecture/backend-ai-chat)
