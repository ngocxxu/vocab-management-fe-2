# Cập nhật trực tiếp (Socket.IO)

Socket.IO đẩy tiến độ và kết quả tới trình duyệt. Socket thông báo nằm ở namespace `/notification`. Socket chat nằm ở namespace `/chat-bot` (xem [Trò chuyện AI](/docs/architecture/backend-ai-chat)).

## Namespace thông báo

1. Client kết nối tới `/notification` và gửi `join-user-room`.
2. Server thêm socket vào phòng `user-<id>` và trả lời `joined-user-room`.
3. Server gửi sự kiện tới phòng đó, nên chỉ socket của người dùng nhận được.

Các sự kiện trên namespace này:

| Sự kiện | Ý nghĩa |
|---|---|
| `notification` | Thông báo mới trong app. |
| `multiple-choice-generation-progress` | Trạng thái tạo câu trắc nghiệm. |
| `fill-in-blank-choice-generation-progress` | Trạng thái tạo câu điền từ có lựa chọn. |
| `fill-in-blank-evaluation-progress` | Trạng thái chấm câu điền từ. |
| `audio-evaluation-progress` | Trạng thái chấm bài nghe dịch. |
| `dialogue-generation-progress` | Trạng thái tạo hội thoại. |
| `subject-generate-result` | Gợi ý chủ đề đã sẵn sàng. |
| `vocab-generate-text-target-result` | Một text target đã sẵn sàng. |

Nếu client bỏ lỡ một sự kiện, route trạng thái job `GET /api/v1/vocab-trainers/:id/exam/jobs/:jobId` trả về trạng thái hiện tại.

## Nhiều server

`RedisIoAdapter` dùng adapter Redis. Sự kiện gửi từ worker trên một server tới được socket trên server khác. Adapter chỉ dùng transport WebSocket. Polling giữ phiên trong bộ nhớ của một server, nên sẽ lỗi khi request chuyển sang server khác.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/platform/events/gateway/notification.gateway.ts` | Namespace và sự kiện thông báo. |
| `vocab-management-be-2/src/shared/adapters/redis-io.adapter.ts` | Adapter Redis cho nhiều server. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Thời gian thực: SSE và WebSocket](/docs/architecture/backend-realtime-sse-ws)
- [Tác vụ nền](/docs/architecture/backend-background-jobs)
