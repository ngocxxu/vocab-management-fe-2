# Endpoint và phân quyền

Có ba vai trò: ADMIN, MEMBER và GUEST. Một route có thể chỉ cho phép một số vai trò bằng `@Roles`. Route có `@Public()` bỏ qua guard xác thực. Một số route còn đặt giới hạn số lần gọi bằng `@Throttle`.

## Vai trò

| Vai trò | Ý nghĩa |
|---|---|
| ADMIN | Toàn quyền, gồm các route quản trị. |
| MEMBER | Người dùng đã đăng nhập thông thường. |
| GUEST | Gói miễn phí. Không dùng được MCP, và số bước và số yêu cầu chat ít hơn. |

Vai trò trong database là nguồn duy nhất. Roles guard trả 403 "Access denied. Required one of roles: ..." khi vai trò không khớp.

## Ví dụ

| Nhóm route | Vai trò được phép | Nguồn |
|---|---|---|
| Route quản trị người dùng | ADMIN | `user.controller.ts` |
| Chữ ký tải lên Cloudinary | ADMIN, MEMBER | `cloudinary.controller.ts` |
| Một số route trainer từ vựng | ADMIN, MEMBER, GUEST | `vocab-trainer.controller.ts` |
| Chấm lại lượt trả lời audio | Không cho GUEST | `vocab-trainer-regrade.service.ts` |
| MCP công khai | Không cho GUEST | `mcp-auth.guard.ts` |

## Route công khai

- Các route MCP công khai (xem [MCP công khai](/docs/architecture/backend-public-mcp)).
- Webhook Sequin `POST /internal/cdc/vocab-changed`. Webhook tự kiểm tra header `Authorization` (xem [Tìm kiếm](/docs/architecture/backend-search)).

## Giới hạn số lần gọi

Giới hạn tính theo phút, lấy từ `@Throttle` của từng route:

| Route | Giới hạn |
|---|---|
| Bắt đầu bài thi (`GET /vocab-trainers/:id/exam`) | 20 |
| Trạng thái job (`GET /vocab-trainers/:id/exam/jobs/:jobId`) | 30 |
| Chấm lại bằng AI (`POST /vocab-trainers/:id/exam/regrade`) | 10 |
| Endpoint MCP | 120 mỗi địa chỉ IP (`MCP_IP_LIMIT_PER_MINUTE`) |
| Route email và liên kết xác thực | 3 đến 10 |

Nộp bài (`PATCH /vocab-trainers/:id/exam`) không có `@Throttle`. Nó vẫn có thể xếp hàng chấm điểm bằng AI.

Chat có giới hạn riêng theo từng cấp, đặt trong hằng số của chat: ADMIN 100, MEMBER 30 và GUEST 10 mỗi cửa sổ thời gian.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/auth/guards/roles.guard.ts` | Kiểm tra vai trò. |
| `vocab-management-be-2/src/domains/vocab-trainer/controllers/vocab-trainer.controller.ts` | Vai trò và giới hạn của trainer. |
| `vocab-management-be-2/src/domains/identity/auth/controllers/auth.controller.ts` | Giới hạn của route xác thực. |
| `vocab-management-be-2/src/domains/chat/constants/chat.constants.ts` | Giới hạn chat theo cấp. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Xác thực trên mọi route](/docs/architecture/backend-auth)
- [Xử lý lỗi và log](/docs/architecture/backend-errors-logging)
