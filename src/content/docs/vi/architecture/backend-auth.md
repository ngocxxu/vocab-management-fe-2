# Xác thực trên mọi route

Mọi route đều đi qua một guard xác thực toàn cục, trừ khi được đánh dấu `@Public()`. Guard kiểm tra access token của Auth0 ngay trên server. Sau đó nó ánh xạ token tới một người dùng trong cơ sở dữ liệu.

## Các bước

| Bước | Việc xảy ra |
|---|---|
| 1 | Bỏ qua yêu cầu `OPTIONS` và các route có `@Public()`. |
| 2 | Đọc token `Authorization: Bearer`. Không có token thì trả 401 "No authentication token provided". |
| 3 | Kiểm tra token: chữ ký RS256 bằng khóa của Auth0, issuer, audience, thuật toán được phép, và các claim `sub` và `exp`. Nếu lỗi thì trả 401 "Invalid or expired token". |
| 4 | Ánh xạ token tới người dùng cục bộ (xem [Bảng identity](/docs/architecture/backend-identity)). Người dùng trong database được gắn vào request dưới tên `currentUser`. |
| 5 | Vai trò chỉ lấy từ database. Claim vai trò trong token bị bỏ qua. |

Route có `@AllowUnprovisioned()` có thể chạy mà không cần người dùng cục bộ.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/auth/guards/global-auth.guard.ts` | Guard toàn cục và các bước của nó. |
| `vocab-management-be-2/src/auth/services/auth-token.service.ts` | Kiểm tra token bằng khóa của Auth0. |
| `vocab-management-be-2/src/auth/utils/bind-request-user.util.ts` | Gắn `currentUser` vào request. |
| `vocab-management-be-2/src/auth/guards/roles.guard.ts` | Kiểm tra vai trò trong database. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Bảng identity](/docs/architecture/backend-identity)
- [Endpoint và phân quyền](/docs/architecture/backend-endpoints-roles)
