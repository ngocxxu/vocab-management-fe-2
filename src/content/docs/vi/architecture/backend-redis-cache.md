# Redis và cache

Redis giữ các mục cache, khóa (lock), hàng đợi và cờ tồn tại ngắn. Mỗi khóa bắt đầu bằng một tiền tố cho biết khu vực của nó.

## Tiền tố

Các tiền tố lấy từ enum `RedisPrefix`:

| Tiền tố | Dùng cho |
|---|---|
| `vocab:` | Cache từ vựng. |
| `vocab-trainer:` | Dữ liệu và khóa của trainer. |
| `user:` | Dữ liệu người dùng. |
| `session:` | Phiên đăng nhập. |
| `cache:` | Cache chung. |
| `lock:` | Khóa. |
| `queue:` | Dữ liệu hàng đợi. |
| `notification:` | Thông báo. |
| `subject:`, `word-type:`, `language:`, `language-folder:` | Cache của danh mục. |

Enum còn có nhiều tiền tố hơn bảng này.

## Quy tắc cache

- Dữ liệu từ vựng được đọc và lưu cache dưới tiền tố `vocab:`.
- Sau mỗi lần ghi từ vựng, repository xóa cache của từ đó (`clearCacheById`) và các danh sách đã cache (`clearListCaches`). Luồng ghi gọi cả hai.
- Các repository ngôn ngữ, chủ đề và loại từ dùng Redis cho cache của chúng.
- Cờ hủy chat tồn tại 300 giây (`CHAT_CANCEL_TTL_SECONDS`).
- Khóa của job trainer dùng key `lock:vocab-trainer:trainer:<trainerId>:<jobType>`.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/shared/utils/redis-key.util.ts` | Enum `RedisPrefix`. |
| `vocab-management-be-2/src/domains/vocab/repositories/vocab.repository.ts` | Cache và việc xóa cache từ vựng. |
| `vocab-management-be-2/src/domains/chat/constants/chat.constants.ts` | TTL hủy chat. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Cơ sở dữ liệu](/docs/architecture/backend-database)
- [Tác vụ nền](/docs/architecture/backend-background-jobs)
