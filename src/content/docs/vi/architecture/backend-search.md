# Tìm kiếm

Mỗi từ vựng có một embedding, tức là một dãy số biểu diễn ý nghĩa của nó. Các embedding được lưu trong Qdrant. Tìm kiếm ngữ nghĩa so sánh ý nghĩa, không chỉ chính tả.

## Các bước

1. Một từ được tạo hoặc thay đổi.
2. Sequin, một dòng thay đổi của Postgres, gửi tới `POST /internal/cdc/vocab-changed`. Route này là `@Public()` và kiểm tra header `Authorization`. Sau đó nó đánh thức worker embedding.
3. Worker embedding cũng chạy mỗi 30 giây. Việc này bù cho webhook bị mất.
4. Worker tạo embedding qua provider embedding. Provider này chạy sau circuit breaker. Worker sau đó lưu vector vào Qdrant.
5. Giữ kết nối Qdrant chạy vào thứ Hai và thứ Năm lúc 03:00.

## Sơ đồ

```mermaid
flowchart TD
    A[Tạo hoặc sửa từ vựng] --> B[Postgres]
    B --> C[Sequin change feed]
    C -->|chỉ đánh thức| D[Worker embedding]
    T[Timer, mỗi 30 giây] --> D
    D --> E[Tìm các dòng đến hạn]
    E --> F[Embedding provider]
    F --> G[Lưu vector vào Qdrant]
    H[Tìm kiếm ngữ nghĩa] --> G
```

## Route tìm kiếm và cài đặt

| Route | Dùng để |
|---|---|
| `GET /api/v1/vocabs/search/semantic` | Tìm từ theo ý nghĩa. |
| `GET /api/v1/vocabs/search/semantic/grouped` | Kết quả tìm kiếm được nhóm. |
| `GET /api/v1/config/embedding` | Đọc cài đặt model embedding (admin). |
| `PUT /api/v1/config/embedding` | Đổi cài đặt model embedding (admin). |

## Webhook và retry

- **Webhook CDC bỏ qua payload (ADR 0001).** Nó chỉ đánh thức worker, có debounce ít nhất 2 giây. Worker tự tìm thay đổi thật bằng SQL fingerprint của mình. Nếu Sequin làm mất một event, kết quả tìm kiếm cũ tối đa khoảng 30 giây, nhưng không bao giờ sai.
- **Retry embedding không có giới hạn số lần (ADR 0002).** Dòng lỗi được thử lại khoảng mỗi 6 giờ, không giới hạn. Dòng luôn lỗi sẽ tốn một lần gọi mỗi lần thử. `attempt` và `lastError` được lưu, nên có thể truy vấn các dòng bị kẹt, nhưng hiện chưa có chỗ nào hiển thị.

## Đổi model embedding

Nguồn: ADR 0010 (`docs/adr/0010-admin-selectable-embedding-model.md` trong repo BE).

- Admin chọn model qua `/config/embedding`. Giá trị phải là một key trong registry model (`EMBEDDING_MODELS`).
- Config giữ hai con trỏ. `serving` là model mà tìm kiếm đọc. `target` là model mà worker đang xây.
- Worker embed các dòng vào `target`. `serving` chuyển sang `target` chỉ khi không còn dòng nào đang chờ. Collection Qdrant cũ được giữ lại cho đến khi ai đó xóa.
- Đổi target dùng compare-and-set. Hai admin lưu cùng lúc sẽ nhận 409, không bị mất cập nhật.
- Vector của hai model không bao giờ trộn trong cùng một lần tìm kiếm.
- Lần deploy đầu tiên sau thay đổi này sẽ embed lại mọi dòng một lần.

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
