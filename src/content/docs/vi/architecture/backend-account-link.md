# Liên kết tài khoản

Người dùng đã đăng nhập có thể nối thêm một phương thức đăng nhập thứ hai, như Google. Khi đó cả hai phương thức mở cùng một người dùng. Phiên đăng nhập quyết định ai được liên kết. Email không bao giờ quyết định việc này.

## Ý tưởng chính

- Một dòng trong bảng `Identity` ánh xạ cặp `(issuer, subject)` tới một người dùng (`@@unique([issuer, subject])`).
- Để chứng minh người gọi kiểm soát đăng nhập thứ hai, FE gửi một Auth0 ID token. Token phải đến từ lần đăng nhập bắt đầu cho việc liên kết, có nonce do server cấp và `auth_time` còn mới.

## Luồng

1. FE xin nonce: `POST /auth/identities/link-nonce`. Nonce sống 300 giây (`LINK_NONCE_TTL_SECONDS`).
2. FE bắt đầu đăng nhập với `prompt=login` và `max_age=300`, để người dùng thật sự đăng nhập lại.
3. FE gửi ID token: `POST /auth/identities/link`.
4. BE kiểm tra theo thứ tự:

| Kiểm tra | Lỗi |
|---|---|
| ID token hợp lệ (chữ ký, issuer, audience, hạn) | `id_token_invalid` (401) |
| Nonce tồn tại, chưa dùng và gắn với người dùng này | `link_nonce_invalid` (403) |
| `auth_time` không quá 300 giây | `link_proof_stale` (403) |
| `email_verified` là `true`. Email không bao giờ được so với email của người dùng. | `email_not_verified` (403) |
| `(issuer, subject)` còn trống, hoặc đã thuộc về chính người dùng này | `identity_already_linked` (409) khi người khác đã sở hữu |

Giới hạn tần suất (mỗi phút): route nonce cho 10 request. Route liên kết cho 5, có chủ đích, vì một bằng chứng bị đánh cắp không nên được thử lại nhanh.

## Sơ đồ

```mermaid
flowchart TD
  a["FE: POST /auth/identities/link-nonce"] --> b["Đăng nhập lại với prompt=login và max_age=300"]
  b --> c["FE: POST /auth/identities/link kèm ID token"]
  c --> d{"ID token hợp lệ?"}
  d -- không --> e["401 id_token_invalid"]
  d -- có --> f{"Nonce chưa dùng và thuộc người dùng này?"}
  f -- không --> g["403 link_nonce_invalid"]
  f -- có --> h{"auth_time trong 300 giây?"}
  h -- không --> i["403 link_proof_stale"]
  h -- có --> j{"email_verified là true?"}
  j -- không --> k["403 email_not_verified"]
  j -- có --> l{"Ai sở hữu issuer và subject?"}
  l -- chưa ai --> m["Thêm dòng identity: đã liên kết"]
  l -- cùng người dùng --> n["Không đổi"]
  l -- người khác --> o["409 identity_already_linked"]
```

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/identity/auth/services/account-link.service.ts` | Các kiểm tra liên kết. |
| `vocab-management-be-2/src/domains/identity/auth/repositories/link-nonce.repository.ts` | Lưu nonce. |
| `vocab-management-be-2/src/domains/identity/auth/controllers/auth.controller.ts` | Các route liên kết và giới hạn tần suất. |
| `vocab-management-be-2/src/domains/identity/auth/dto/auth.input.ts` | Body của request liên kết. |

## Liên quan

- [Bảng identity](/docs/architecture/backend-identity)
- [Xác thực trên mọi route](/docs/architecture/backend-auth)
