# Tìm kiếm

Mỗi từ vựng có một embedding, tức là một dãy số biểu diễn ý nghĩa của nó. Các embedding được lưu trong Qdrant. Tìm kiếm ngữ nghĩa so sánh ý nghĩa, không chỉ chính tả.

## Các bước

1. Một từ được tạo hoặc thay đổi.
2. Sequin, một dòng thay đổi của Postgres, gửi tới `POST /internal/cdc/vocab-changed`. Route này là `@Public()` và kiểm tra header `Authorization`. Sau đó nó đánh thức worker embedding.
3. Worker embedding cũng chạy mỗi 30 giây. Việc này bù cho webhook bị mất.
4. Worker tạo embedding qua provider embedding. Provider này chạy sau circuit breaker. Worker sau đó lưu vector vào Qdrant.
5. Giữ kết nối Qdrant chạy vào thứ Hai và thứ Năm lúc 03:00.

## Route tìm kiếm và cài đặt

| Route | Dùng để |
|---|---|
| `GET /api/v1/vocabs/search/semantic` | Tìm từ theo ý nghĩa. |
| `GET /api/v1/vocabs/search/semantic/grouped` | Kết quả tìm kiếm được nhóm. |
| `GET /api/v1/config/embedding` | Đọc cài đặt model embedding (admin). |
| `PUT /api/v1/config/embedding` | Đổi cài đặt model embedding (admin). |

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/vocab/services/vocab-embedding-worker.service.ts` | Worker embedding. |
| `vocab-management-be-2/src/domains/vocab/services/qdrant.service.ts` | Client Qdrant và giữ kết nối. |
| `vocab-management-be-2/src/domains/vocab/controllers/cdc-webhook.controller.ts` | Webhook Sequin. |
| `vocab-management-be-2/src/domains/vocab/controllers/embedding-model.controller.ts` | Cài đặt model embedding. |
| `vocab-management-be-2/src/domains/ai/providers/embedding.provider.ts` | Provider embedding. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Lịch chạy định kỳ](/docs/architecture/backend-scheduled-jobs)
- [AI và MCP](/docs/architecture/backend-ai-mcp)
