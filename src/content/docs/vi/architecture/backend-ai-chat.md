# Trò chuyện AI

Trả lời chat chạy trong nền. Model có thể gọi công cụ trong một vòng lặp. Mỗi bước được gửi tới trình duyệt qua socket chat.

## Các bước

1. Client gửi tin nhắn trên socket `/chat-bot`. Tin nhắn quá dài nhận `ai_error` với `MESSAGE_TOO_LONG`. Mỗi cấp có giới hạn số yêu cầu trong một cửa sổ: ADMIN 100, MEMBER 30 và GUEST 10. Vượt giới hạn nhận `ai_error` với `RATE_LIMITED`.
2. Tin nhắn được lưu và đưa vào hàng `AI_CHAT`. Server trả về `message_queued`.
3. Processor chạy vòng lặp agent. Mỗi bước, model trả lời hoặc gọi một công cụ. Vòng lặp dừng sau 10 bước với ADMIN, 7 với MEMBER và 3 với GUEST.
4. Nếu model chỉ trả lời bằng dấu hiệu ngoài phạm vi, app gửi một câu trả lời cố định và không gọi AI thêm.
5. Lệnh gọi công cụ cần xác nhận gửi `ai_confirm_required`. Việc dùng công cụ gửi `ai_tool_used`. Kết thúc một câu trả lời gửi `ai_done`. Lỗi gửi `ai_error` kèm mã.
6. Nếu vòng lặp hết bước, lỗi được báo về Sentry.

## Sơ đồ

```mermaid
flowchart TD
    A[Tin nhắn trên /chat-bot] --> B{Độ dài và giới hạn tần suất OK?}
    B -->|Không| C[ai_error]
    B -->|Có| D[Lưu và đưa vào queue AI_CHAT]
    D --> E[Model trả lời]
    E -->|Văn bản| F[Lưu câu trả lời, gửi ai_done]
    E -->|Gọi tool| G{Tool có ghi dữ liệu?}
    G -->|Có| H{Người dùng xác nhận?}
    H -->|Không| I[Hủy hành động]
    H -->|Có| J[Chạy tool, tóm tắt, dừng]
    G -->|Không| K[Chạy tool]
    K -->|Bước tiếp theo, tối đa theo gói| E
```

## Hủy

Khi hủy, hệ thống đặt một cờ trong Redis dưới khóa `CHAT_CANCEL_KEY`. Cờ tồn tại 300 giây. Processor kiểm tra cờ, và kênh `chat:cancel` mang tín hiệu.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/chat/gateway/chat-bot.gateway.ts` | Sự kiện socket chat. |
| `vocab-management-be-2/src/domains/chat/services/chat.service.ts` | Lưu và xếp hàng tin nhắn. |
| `vocab-management-be-2/src/domains/chat/processors/chat.processor.ts` | Vòng lặp agent và giới hạn bước. |
| `vocab-management-be-2/src/domains/chat/constants/chat.constants.ts` | Giới hạn và TTL. |
| `vocab-management-be-2/src/domains/chat/utils/out-of-scope-marker.util.ts` | Dấu hiệu ngoài phạm vi. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Thời gian thực: SSE và WebSocket](/docs/architecture/backend-realtime-sse-ws)
- [Xử lý lỗi và log](/docs/architecture/backend-errors-logging)
