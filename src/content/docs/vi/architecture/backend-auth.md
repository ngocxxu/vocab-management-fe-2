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

## Sơ đồ

```mermaid
flowchart TD
    A[Request] --> B{OPTIONS hoặc route public?}
    B -->|Có| Z[Cho qua, không kiểm tra]
    B -->|Không| C{Có Bearer token?}
    C -->|Không| D[401 Không có token xác thực]
    C -->|Có| E{Token hợp lệ? RS256, issuer, audience, sub, exp}
    E -->|Không| F[401 Token không hợp lệ hoặc đã hết hạn]
    E -->|Có| G{Tìm thấy user nội bộ?}
    G -->|Không, route cho phép chưa đồng bộ| H[Đi tiếp, không có currentUser]
    G -->|Không| I[401 Unauthorized]
    G -->|Có| J{User còn hoạt động?}
    J -->|Không| K[401 Tài khoản đã bị xóa]
    J -->|Có| L[Gắn currentUser từ database]
    L --> M{Kiểm tra role từ database}
    M -->|Không được phép| N[403 Từ chối truy cập]
    M -->|Được phép| O[Chạy route]
```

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
