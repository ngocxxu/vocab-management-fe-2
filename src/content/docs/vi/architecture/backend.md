# Backend

## Tổng quan

Backend là một API NestJS viết bằng TypeScript. NestJS chia code thành các module. Mỗi module phụ trách một tính năng, như từ vựng, trình luyện tập hoặc nhắc nhở.

Dữ liệu nằm trong PostgreSQL. Code đọc và ghi dữ liệu bằng Prisma, một bộ công cụ làm việc với cơ sở dữ liệu. Redis chạy các tác vụ nền và đếm số lần gọi để giới hạn. Qdrant, một cơ sở dữ liệu vector, lưu embedding. Embedding là một danh sách số biểu thị ý nghĩa của một đoạn văn bản. Nhờ đó, ứng dụng có thể tìm kiếm theo ý nghĩa.

## Cách hoạt động

Mỗi yêu cầu đi theo cùng một đường. Các mục dưới đây giải thích từng phần.

```mermaid
flowchart TD
  req["HTTP request"] --> auth["Global auth guard"]
  auth --> limit["Per-user rate limit (Redis)"]
  limit --> pipe["Validation"]
  pipe --> ctrl["Controller"]
  ctrl --> svc["Service and repository"]
  svc --> db["PostgreSQL"]
```

Đọc sơ đồ từ trên xuống. Mỗi yêu cầu đi qua guard xác thực, rồi giới hạn số lần gọi, rồi kiểm tra dữ liệu. Controller chuyển việc cho service. Service đọc hoặc ghi PostgreSQL qua repository.

1. **Route.** Route nằm dưới `/api/v1` và kiểm tra dữ liệu yêu cầu theo lớp DTO. Xem [Route](/docs/architecture/backend-route).
2. **Xác thực trên mọi route.** Một guard toàn cục kiểm tra token Auth0. Vai trò chỉ lấy từ cơ sở dữ liệu. Xem [Xác thực trên mọi route](/docs/architecture/backend-auth).
3. **Bảng identity.** Mỗi đăng nhập ánh xạ tới một người dùng theo issuer và subject. Email không bao giờ được dùng. Xem [Bảng identity](/docs/architecture/backend-identity).
4. **Tác vụ nền.** Các hàng đợi Bull trên Redis chạy email, thông báo đẩy, trò chuyện và việc AI. Xem [Tác vụ nền](/docs/architecture/backend-background-jobs).
5. **Cập nhật trực tiếp.** Socket.IO gửi cập nhật trò chuyện và thông báo. Xem [Cập nhật trực tiếp (Socket.IO)](/docs/architecture/backend-realtime-socketio).
6. **Tìm kiếm.** Một worker tạo embedding cho từ vựng đã thay đổi và lưu vào Qdrant. Xem [Tìm kiếm](/docs/architecture/backend-search).
7. **AI và MCP.** Một factory chọn nhà cung cấp AI. Endpoint MCP cung cấp công cụ cho ứng dụng AI. Xem [AI và MCP](/docs/architecture/backend-ai-mcp).

## Bộ điều phối tác vụ AI

Các tác vụ AI chạy nền: tạo câu hỏi và chấm điểm. Bộ điều phối quyết định tác vụ nào bắt đầu tiếp theo. Nó kiểm tra giới hạn trước mỗi lần bắt đầu.

### Vì sao cần bộ điều phối

Trước thay đổi này:

- Khóa theo người dùng. Trainer thứ hai của cùng người dùng bị lỗi 409: "Another exam is still being processed."
- Mỗi hàng đợi AI chạy 2 tác vụ cùng lúc. Không có giới hạn tổng trên mọi hàng đợi và người dùng, nên nhiều người có thể cùng chạm giới hạn của nhà cung cấp AI.
- Các tác vụ đang chờ không có thứ tự công bằng.

Hiện tại:

- Khóa theo trainer và loại tác vụ. Hai trainer của cùng người dùng đều có thể xếp hàng.
- Mỗi người dùng chạy tối đa 1 tác vụ cùng lúc.
- Người dùng lần lượt theo vòng (round-robin).
- Tối đa 4 tác vụ chạy cùng lúc, cho mọi người dùng (M).
- Tối đa 6 lần gọi nhà cung cấp đang thực hiện cùng lúc (N).
- Tối đa 20 lần gọi nhà cung cấp bắt đầu trong bất kỳ cửa sổ 60 giây nào (RPM).

### Luồng xử lý

1. Người dùng gửi một tác vụ. Tác vụ được xếp vào cuối danh sách chờ của người dùng trong Redis. Nếu người dùng không có tác vụ đang chạy, người dùng vào danh sách lượt.
2. Bộ điều phối lấy người dùng tiếp theo trong lượt, nếu đang chạy ít hơn M tác vụ. Tác vụ nhận chỗ chạy của người dùng.
3. Tác vụ được đưa vào Bull, hàng đợi nền. Bull chạy tối đa 20 tác vụ trên mỗi hàng đợi AI, nên chỉ bộ điều phối giới hạn việc bắt đầu.
4. Mỗi lần gọi nhà cung cấp lấy một trong N quyền gọi, ai đến trước được trước. Sau đó chờ một chỗ trống theo RPM, chạy, rồi trả lại quyền gọi.
5. Kết quả được lưu: câu hỏi hoặc điểm.
6. Khi tác vụ kết thúc (thành công, lỗi cuối cùng, bị hủy, hoặc quá hạn), khóa và chỗ chạy của nó được giải phóng. Bộ điều phối sau đó bắt đầu tác vụ kế tiếp.

| Khóa Redis | Nội dung |
|---|---|
| `ai:dispatch:ready` | Danh sách người dùng đang chờ đến lượt, theo thứ tự. |
| `ai:dispatch:pending:<userId>` | Các tác vụ đang chờ của một người dùng. |
| `ai:dispatch:running` | Tập hợp người dùng đang có tác vụ chạy. |
| `ai:dispatch:running-job:<userId>` | Tác vụ đang chạy của một người dùng. |
| `ai:calls:holders`, `ai:calls:waiting` | Quyền gọi đang dùng và hàng chờ gọi. |
| `ai:calls:rpm` | Số lần gọi bắt đầu trong 60 giây gần nhất. |

Mỗi thay đổi là một script Lua trong Redis. Hai worker không thể bắt đầu hai tác vụ của cùng một người dùng.

### Khóa và hủy

- **Khóa:** `lock:vocab-trainer:trainer:<trainerId>:<jobType>`. Cùng trainer và loại tác vụ thì dùng lại tác vụ đang chạy. Trainer khác thì có tác vụ riêng.
- **Hủy tác vụ đang chờ:** tác vụ bị xóa khỏi danh sách chờ. Khóa được giải phóng. Batch cache bị xóa. Không gọi nhà cung cấp nào.
- **Hủy tác vụ đang chạy:** đặt cờ hủy, giữ 6 giờ. Nếu tác vụ chạy ở tiến trình server này, lần gọi nhà cung cấp đang chạy sẽ bị hủy. Batch cache bị xóa, chỗ chạy được giải phóng ngay, và job Bull đang chờ bị xóa. Các tiến trình server khác thấy cờ trước mỗi lô và trước mỗi lần lưu, nên dừng ở lần kiểm tra kế tiếp.
- **Endpoint:** `POST /vocab-trainers/:id/exam/jobs/:jobId/cancel`.

### Cấu hình và nhịp kiểm tra

| Cài đặt | Mặc định | Khoảng cho phép | Ý nghĩa |
|---|---|---|---|
| `ai.jobs.maxRunning` (M) | 4 | 1 đến 20 | Số tác vụ chạy cùng lúc. |
| `ai.calls.maxConcurrent` (N) | 6 | 1 đến 50 | Số lần gọi nhà cung cấp đang thực hiện cùng lúc. |
| `ai.calls.maxPerMinute` (RPM) | 20 | 1 đến 600 | Số lần gọi nhà cung cấp được bắt đầu trong 60 giây. |

- Ba cài đặt này là system config. Giá trị không hợp lệ bị bỏ qua, ghi một cảnh báo, và dùng giá trị mặc định.
- Bộ điều phối đọc chúng khi bắt đầu mỗi tác vụ, và cổng gọi đọc khi mỗi lần gọi. Thay đổi áp dụng cho tác vụ hoặc lần gọi kế tiếp.
- Mỗi lần gọi nhà cung cấp hết thời gian sau 90 giây. Quyền gọi hết hạn 30 giây sau đó, nên tiến trình bị lỗi không giữ quyền gọi mãi mãi.
- **Nhịp kiểm tra phục hồi:** mỗi 30 giây, nhịp này kiểm tra từng người dùng đang chạy. Nếu khóa mất hoặc thuộc về tác vụ khác, chỗ chạy được giải phóng, vì worker có thể đã dừng. Khóa của các tác vụ đang chờ được gia hạn để không hết hạn khi còn chờ. Sau đó bộ điều phối bắt đầu những tác vụ mà giới hạn cho phép.

## Nhóm A: Nền tảng và bảo mật

| Trang | Nội dung |
|---|---|
| [Route](/docs/architecture/backend-route) | Tiền tố route và kiểm tra yêu cầu. |
| [Xác thực trên mọi route](/docs/architecture/backend-auth) | Guard toàn cục và kiểm tra token. |
| [Bảng identity](/docs/architecture/backend-identity) | Cách một đăng nhập ánh xạ tới người dùng. |
| [Endpoint và phân quyền](/docs/architecture/backend-endpoints-roles) | Vai trò, `@Public()` và giới hạn `@Throttle`. |
| [Xử lý lỗi và log](/docs/architecture/backend-errors-logging) | Ngoại lệ, circuit breaker, log và Sentry. |

## Nhóm B: Quy tắc và dữ liệu

| Trang | Nội dung |
|---|---|
| [Quy tắc kiến trúc](/docs/architecture/backend-architecture-rules) | Các lớp mà mỗi tính năng theo. |
| [Cơ sở dữ liệu](/docs/architecture/backend-database) | Prisma, PostgreSQL, tên bảng và tên cột. |
| [Redis và cache](/docs/architecture/backend-redis-cache) | Tiền tố khóa và xóa cache. |
| [Biến môi trường](/docs/architecture/backend-env-vars) | File cấu hình và schema Joi. |

## Nhóm C: Chạy nền và thời gian thực

| Trang | Nội dung |
|---|---|
| [Tác vụ nền](/docs/architecture/backend-background-jobs) | Hàng đợi, producer và hàng đợi thư chết. |
| [Lịch chạy định kỳ](/docs/architecture/backend-scheduled-jobs) | Bộ hẹn giờ và job cron. |
| [Cập nhật trực tiếp (Socket.IO)](/docs/architecture/backend-realtime-socketio) | Namespace và sự kiện thông báo. |
| [Thời gian thực: SSE và WebSocket](/docs/architecture/backend-realtime-sse-ws) | Luồng SSE và hai namespace socket. |

## Nhóm D: Từ vựng và luyện tập

| Trang | Nội dung |
|---|---|
| [Từ vựng: CRUD](/docs/architecture/backend-vocab-crud) | Tạo, sửa, xóa, hạn mức và nhập CSV. |
| [Thống kê và mức độ thuộc](/docs/architecture/backend-statistics-mastery) | Route thống kê và cập nhật mastery theo FSRS. |
| [Luồng bài thi của trainer](/docs/architecture/backend-vocab-trainer) | Bắt đầu, nộp, hủy và chấm lại bài thi. |
| [Nhắc nhở và thông báo](/docs/architecture/backend-reminders) | Poller nhắc nhở, route email và thông báo. |
| [Danh mục](/docs/architecture/backend-catalog) | Ngôn ngữ, thư mục, chủ đề, loại từ và gói. |
| [Tải lên media](/docs/architecture/backend-media-upload) | Chữ ký tải lên Cloudinary. |

## Nhóm E: AI và tích hợp

| Trang | Nội dung |
|---|---|
| [Tìm kiếm](/docs/architecture/backend-search) | Embedding, Qdrant và webhook thay đổi. |
| [AI và MCP](/docs/architecture/backend-ai-mcp) | Nhà cung cấp AI và registry công cụ. |
| [Trò chuyện AI](/docs/architecture/backend-ai-chat) | Vòng lặp chat, giới hạn và hủy. |
| [MCP công khai](/docs/architecture/backend-public-mcp) | Endpoint MCP công khai, scope và thời hạn token. |

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/server.ts` | Khởi động API. |
| `vocab-management-be-2/src/app/application.module.ts` | Liệt kê các module gốc. |
| `vocab-management-be-2/src/auth/guards/global-auth.guard.ts` | Kiểm tra token trên mỗi route. |
| `vocab-management-be-2/src/auth/services/auth-token.service.ts` | Xác minh token của Auth0. |
| `vocab-management-be-2/src/queues/queues.module.ts` | Thiết lập hàng đợi nền. |
| `vocab-management-be-2/src/domains/mcp/guards/mcp-auth.guard.ts` | Kiểm tra quyền truy cập MCP. |
| `vocab-management-be-2/prisma/schema.prisma` | Các model cơ sở dữ liệu. |
| `vocab-management-be-2/src/domains/ai/services/ai-job-dispatcher.service.ts` | Bắt đầu, hủy và giải phóng tác vụ AI. |
| `vocab-management-be-2/src/domains/ai/services/ai-dispatch.scripts.ts` | Các script Lua cho hàng đợi và cổng gọi. |
| `vocab-management-be-2/src/domains/ai/services/ai-call-gate.service.ts` | Giới hạn lần gọi nhà cung cấp (N và RPM). |
| `vocab-management-be-2/src/domains/ai/services/ai-job-dispatcher.tick.ts` | Nhịp kiểm tra phục hồi mỗi 30 giây. |
| `vocab-management-be-2/src/domains/ai/constants/ai-dispatch.constant.ts` | Giới hạn, mặc định và khóa Redis. |

## Trang liên quan

- [Tổng quan](/docs/architecture/overview)
- [Frontend](/docs/architecture/frontend)
- [Connect AI](/docs/guide/connect-ai)
