# Nhắc nhở và thông báo

Nhắc nhở gửi email và thông báo trong app vào giờ đã đặt. Một poller tìm các nhắc nhở đến hạn mỗi 10 giây. Email và thông báo được gửi bởi job nền.

## Route nhắc nhở

| Route | Dùng để |
|---|---|
| `POST /api/v1/reminders/immediate` | Gửi nhắc nhở ngay. |
| `POST /api/v1/reminders/schedule` | Gửi nhắc nhở một lần, vào lúc sau. |
| `POST /api/v1/reminders/recurring` | Gửi nhắc nhở theo mẫu cron. |
| `POST /api/v1/reminders/immediate/create-notification` | Tạo thông báo trong app ngay. |
| `POST /api/v1/reminders/schedule/create-notification` | Tạo thông báo trong app vào lúc sau. |
| `POST /api/v1/reminders/cancel` | Hủy nhắc nhở. |

## Luồng

1. Poller (mỗi 10 giây) tìm các nhắc nhở đến hạn.
2. Job được đưa vào hàng `EMAIL_REMINDER`.
3. Send guard kiểm tra nhắc nhở trước. Nếu kiểm tra lỗi, nhắc nhở không được gửi.
4. Mail provider gửi email qua Resend. Provider chạy sau circuit breaker.
5. Một dòng thông báo được lưu, và sự kiện `notification` được gửi tới phòng của người dùng.

## Sơ đồ

```mermaid
flowchart TD
    A[Poller, mỗi 10 giây] --> B[Nhận các nhắc nhở đến hạn]
    B --> C[Queue EMAIL_REMINDER]
    C --> D{Qua được send guard?}
    D -->|Không| E[Hủy nhắc nhở]
    D -->|Có| F[Gửi email qua Resend]
    F -->|Lỗi| G[Thử lại sau, hoặc dừng]
    F -->|Đã gửi| H[Lưu thông báo và gửi sự kiện socket]
    F -->|Đã gửi, nhắc lần đầu| I[Lên lịch leo thang]
```

## Route thông báo

| Route | Dùng để |
|---|---|
| `GET /api/v1/notifications/my` | Thông báo của người dùng. |
| `GET /api/v1/notifications/my/unread` | Thông báo chưa đọc. |
| `GET /api/v1/notifications/my/unread-count` | Số thông báo chưa đọc. |
| `PATCH /api/v1/notifications/:id/my/mark-as-read` | Đánh dấu một thông báo đã đọc. |
| `PATCH /api/v1/notifications/my/mark-all-as-read` | Đánh dấu tất cả đã đọc. |
| `DELETE /api/v1/notifications/:id/my` | Xóa một thông báo của người dùng. |
| `POST /api/v1/notifications/broadcast` | Gửi thông báo chung (admin). |
| `GET /api/v1/notifications/broadcasts` | Lịch sử thông báo chung (admin). |

Thông báo đẩy dùng hàng `NOTIFICATION_FCM` và thư mục `fcm` trong `push`.

## Leo thang

- Nếu nhắc không được xử lý, nhắc sẽ leo thang. Mỗi lần leo thang cách lần trước 1 ngày (`escalationIntervalDays`).
- Tối đa 3 lần leo thang (`maxEscalations`). Nhắc bài kiểm tra dùng cùng giá trị.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/reminder/controllers/reminder.controller.ts` | Route nhắc nhở. |
| `vocab-management-be-2/src/domains/reminder/scheduler/scheduler-poller.service.ts` | Poller. |
| `vocab-management-be-2/src/domains/reminder/services/reminder-send-guard.service.ts` | Send guard. |
| `vocab-management-be-2/src/domains/notification/controllers/notification.controller.ts` | Route thông báo. |
| `vocab-management-be-2/src/domains/notification/email/providers/mail.provider.ts` | Email provider. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Lịch chạy định kỳ](/docs/architecture/backend-scheduled-jobs)
- [Cập nhật trực tiếp (Socket.IO)](/docs/architecture/backend-realtime-socketio)
