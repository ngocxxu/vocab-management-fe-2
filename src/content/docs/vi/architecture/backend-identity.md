# Bảng identity

Mỗi lần đăng nhập ánh xạ tới một người dùng theo cặp issuer và subject. Email không bao giờ được dùng để tìm hoặc liên kết người dùng.

## Chi tiết

- **Bảng.** Model `Identity` lưu một đăng nhập bên ngoài. Khóa duy nhất là `issuer` + `subject` (`@@unique([issuer, subject])`). Mỗi identity thuộc về một `User` nội bộ.
- **Tra cứu.** Repository identity của người dùng tìm người dùng theo issuer và subject.
- **Email.** Dịch vụ identity xác thực không bao giờ dùng email để tìm hoặc liên kết tài khoản.
- **Phương thức đăng nhập thứ hai.** Khi liên kết thêm một phương thức, hệ thống kiểm tra một ID token của Auth0. Việc kiểm tra gồm chữ ký RS256, issuer, audience (client ID của web app), và các claim `sub` và `exp`.
- **Đăng nhập bằng mật khẩu.** Dịch vụ thêm mật khẩu tạo đăng nhập cho email của chính người dùng. Nó ghi dòng identity khi tạo đăng nhập. Sau đó Auth0 xử lý việc đặt mật khẩu.

## Liên kết phương thức đăng nhập thứ hai

Luồng liên kết đầy đủ, nonce và các kiểm tra nằm ở [Liên kết tài khoản](/docs/architecture/backend-account-link). Các quy tắc trên trang này vẫn áp dụng: tìm đăng nhập theo issuer và subject, không bao giờ theo email.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/prisma/schema.prisma` | Model `Identity`. |
| `vocab-management-be-2/src/auth/services/auth-identity.service.ts` | Ánh xạ đăng nhập tới người dùng. |
| `vocab-management-be-2/src/domains/identity/user/repositories/user-identity.repository.ts` | Tìm người dùng theo issuer và subject. |
| `vocab-management-be-2/src/auth/services/auth-token.service.ts` | `verifyIdToken` cho việc liên kết. |
| `vocab-management-be-2/src/domains/identity/auth/services/add-password.service.ts` | Thêm đăng nhập bằng mật khẩu. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Xác thực trên mọi route](/docs/architecture/backend-auth)
