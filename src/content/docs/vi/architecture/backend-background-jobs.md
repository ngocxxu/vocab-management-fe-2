# Tác vụ nền

Việc chậm chạy trong hàng đợi nền trên Redis, dùng Bull. Request trả về ngay. Kết quả đến sau qua sự kiện socket hoặc route xem trạng thái job.

## Hàng đợi

App có 12 hàng đợi công việc. Tên lấy từ enum `EReminderType`:

| Hàng đợi | Dùng cho |
|---|---|
| `EMAIL_REMINDER` | Email nhắc nhở. |
| `NOTIFICATION` | Thông báo trong app. |
| `NOTIFICATION_FCM` | Thông báo đẩy. |
| `AUDIO_EVALUATION` | Chấm câu trả lời audio dịch. |
| `MULTIPLE_CHOICE_GENERATION` | Tạo câu hỏi trắc nghiệm. |
| `FILL_IN_BLANK_CHOICE_GENERATION` | Tạo câu hỏi điền từ có lựa chọn. |
| `FILL_IN_BLANK_EVALUATION` | Chấm câu điền từ. |
| `DIALOGUE_GENERATION` | Tạo hội thoại cho bài nghe dịch. |
| `VOCAB_TRANSLATION` | AI dịch từ mới. |
| `SUBJECT_GENERATE` | AI gợi ý chủ đề. |
| `VOCAB_GENERATE_TEXT_TARGET` | AI tạo text target cho một từ. |
| `AI_CHAT` | Trả lời chat. |

Một hàng đợi thư chết tên `dead-letter` giữ các job lỗi. Một listener theo dõi lỗi của các hàng đợi công việc.

## Luồng

1. Một service gọi producer, như producer dịch từ vựng, để thêm job.
2. Producer thêm job vào hàng đợi. Request trả về mà không chờ.
3. Processor chạy job. Các hàng đợi AI được dispatcher khởi chạy (xem [AI job dispatcher](/docs/architecture/backend#ai-job-dispatcher)).
4. Processor lưu kết quả và gửi sự kiện socket cho người dùng (xem [Cập nhật trực tiếp](/docs/architecture/backend-realtime-socketio)).

Mỗi hàng đợi có cài đặt riêng trong `queue.config.ts`.

## Sơ đồ

```mermaid
flowchart TD
    A[Service cần việc chậm] --> B[Producer thêm job vào queue Bull]
    B --> C[Request trả về ngay]
    B --> D{Là queue AI?}
    D -->|Có| E[Dispatcher cho job chạy khi còn trong giới hạn]
    D -->|Không| F[Processor chạy job]
    E --> F
    F -->|Thành công| G[Lưu kết quả, gửi sự kiện socket]
    F -->|Lỗi hẳn| H[Dead-letter queue, dòng JobFailure, Sentry]
```

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/queues/queues.module.ts` | Đăng ký hàng đợi Bull. |
| `vocab-management-be-2/src/queues/constants/queue.constants.ts` | Tên hàng đợi. |
| `vocab-management-be-2/src/queues/config/queue.config.ts` | Cài đặt từng hàng đợi. |
| `vocab-management-be-2/src/queues/dlq/queue-failure.listener.ts` | Listener job lỗi. |
| `vocab-management-be-2/src/queues/producers/vocab-translation.producer.ts` | Ví dụ producer. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Lịch chạy định kỳ](/docs/architecture/backend-scheduled-jobs)
- [Cập nhật trực tiếp](/docs/architecture/backend-realtime-socketio)
