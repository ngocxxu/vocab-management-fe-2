# Lịch chạy định kỳ

Việc theo thời gian chạy theo lịch. Một số job chạy mỗi vài giây, còn job khác chạy mỗi ngày hoặc mỗi tuần.

## Lịch

| Job | Kích hoạt | Khi nào |
|---|---|---|
| Poller lịch nhắc nhở | `@Interval` | Mỗi 10 giây |
| Đối soát nhắc nhở | `@Interval` | Mỗi 60 giây |
| Worker embedding từ vựng | `@Interval` | Mỗi 30 giây |
| Nhịp dispatcher job AI | `@Interval` | Mỗi 30 giây |
| Giữ kết nối Qdrant | `@Cron` `0 3 * * 1,4` | Thứ Hai và thứ Năm lúc 03:00 |
| Gộp log gọi AI | `@Cron` `20 3 * * *` | Mỗi ngày lúc 03:20 |
| Xóa log gọi AI | `@Cron` `30 3 * * *` | Mỗi ngày lúc 03:30 |

## Ghi chú

- Các job dùng `@nestjs/schedule`: `@Interval` cho khoảng thời gian cố định và `@Cron` cho giờ trong lịch.
- `@Interval` không chờ hàm chạy xong. Một promise bị từ chối sẽ mất, nên các hàm này tự bắt và ghi lỗi.
- Nhịp dispatcher job AI được mô tả trong [AI job dispatcher](/docs/architecture/backend#ai-job-dispatcher).

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/reminder/scheduler/scheduler-poller.service.ts` | Poller nhắc nhở. |
| `vocab-management-be-2/src/domains/reminder/reconciliation/reminder-reconciliation.service.ts` | Đối soát nhắc nhở. |
| `vocab-management-be-2/src/domains/vocab/services/vocab-embedding-worker.service.ts` | Worker embedding. |
| `vocab-management-be-2/src/domains/ai/services/ai-job-dispatcher.tick.ts` | Nhịp dispatcher. |
| `vocab-management-be-2/src/domains/vocab/services/qdrant.service.ts` | Giữ kết nối Qdrant. |
| `vocab-management-be-2/src/domains/ai/services/ai-call-log.service.ts` | Gộp và xóa log gọi AI. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Tác vụ nền](/docs/architecture/backend-background-jobs)
- [Tìm kiếm](/docs/architecture/backend-search)
