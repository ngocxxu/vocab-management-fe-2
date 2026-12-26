# Thời gian thực: SSE và WebSocket

API có hai kênh trực tiếp. SSE gửi sự kiện từ server tới một client. WebSocket chạy hai chiều và được dùng cho socket thông báo và chat.

## So sánh

| | SSE | WebSocket |
|---|---|---|
| Endpoint | `GET /api/v1/sse/events` | Namespace `/notification` và `/chat-bot` |
| Chiều | Server tới client | Hai chiều |
| Xác thực | Request đi qua guard xác thực toàn cục | Socket kiểm tra khi kết nối |

## Chi tiết SSE

- Kiểu phản hồi là `text/event-stream`.
- Mỗi người dùng có một kết nối mở. Kết nối mới thay thế kết nối cũ của cùng người dùng.
- Server gửi một comment keep-alive mỗi 30 giây.
- Kết nối bị xóa khi client ngắt.
- Dịch vụ SSE có thể gửi sự kiện tới một người dùng (`sendToUser`), một danh sách người dùng (`sendToUsers`) hoặc tất cả người dùng (`broadcast`).

## Chi tiết WebSocket

- Socket thông báo được mô tả trong [Cập nhật trực tiếp (Socket.IO)](/docs/architecture/backend-realtime-socketio).
- Socket chat được mô tả trong [Trò chuyện AI](/docs/architecture/backend-ai-chat).

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/platform/sse/controllers/sse.controller.ts` | Route SSE. |
| `vocab-management-be-2/src/domains/platform/sse/services/sse.service.ts` | Kết nối và gửi sự kiện. |
| `vocab-management-be-2/src/domains/platform/sse/README.md` | Ghi chú SSE. |
| `vocab-management-be-2/src/domains/chat/gateway/chat-bot.gateway.ts` | Socket chat. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Cập nhật trực tiếp (Socket.IO)](/docs/architecture/backend-realtime-socketio)
- [Trò chuyện AI](/docs/architecture/backend-ai-chat)
