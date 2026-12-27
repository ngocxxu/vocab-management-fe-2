# Đếm pass và chu kỳ nhắc kiểu Classic

Trainer kiểu Classic đếm số lần pass. Người dùng đặt số lần pass (`maxRepeat`, từ 3 đến 20, mặc định 6) và khoảng cách giữa các lần nhắc tính bằng ngày (`spacingDays`, từ 2 đến 30, mặc định 2). Trang này nói lần làm bài nào được tính và nhắc nhở ảnh hưởng thế nào đến việc đếm. Quy tắc nằm trong ADR 0009.

## Quy tắc

| Quy tắc | Nơi thực thi |
|---|---|
| Không tính gì khi một lời nhắc ban đầu của trainer đang chờ, đã nhận, đã xếp hàng hoặc đang gửi. | `countsAsAttempt` trong `pass-rules.util.ts` |
| Khi tắt nhắc, tối đa một lần làm được tính mỗi 24 giờ. | `PASS_RULES.countCooldownMs` |
| Sau 3 lần làm KHÔNG ĐẠT được tính liên tiếp, người dùng được hỏi có muốn giữ nhắc không. | `PASS_RULES.failStreakForPrompt` |
| Chuông nhắc được giữ 90 ngày. | `util.constant.ts` |

## Cách quyết định việc đếm

- Trắc nghiệm quyết định dưới khóa dòng của trainer (`SELECT ... FOR UPDATE`), trong cùng transaction với kết quả.
- Đường AI quyết định khi job được xếp hàng, dưới khóa job của người dùng. Job lưu kết quả, và processor không bao giờ quyết định lại.
- Trắc nghiệm trả về 409 khi một job AI của cùng trainer đang chạy.
- Xem ADR 0009 (`docs/adr/0009-count-pass-under-the-trainer-lock.md` trong repo BE).
- Lệnh ghi chạy trong transaction SERIALIZABLE. Khi có xung đột ghi (P2034), callback chạy lại, tối đa 3 lần (`MAX_SERIALIZABLE_ATTEMPTS`).
- Đường trắc nghiệm trả lời ngay trong request. Đường điền chỗ trống chạy như một job AI, nên thử lại hoặc gửi hai lần không được đếm hai lần.

## Sơ đồ

```mermaid
flowchart TD
  a["Bài làm được gửi"] --> b{"Có lời nhắc ban đầu đang chờ, đã nhận, đã xếp hàng hoặc đang gửi?"}
  b -- có --> c["Không được tính"]
  b -- không --> d{"Nhắc đang tắt?"}
  d -- có --> e{"Có lần được tính trong 24 giờ qua?"}
  e -- có --> c
  e -- không --> f["Được tính"]
  d -- không --> f
  f --> g{"Đạt?"}
  g -- có --> h["Cộng một pass"]
  g -- không --> i{"3 lần KHÔNG ĐẠT được tính liên tiếp?"}
  i -- có --> j["Hỏi người dùng: giữ nhắc không?"]
  i -- không --> k["Không làm thêm"]
```

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/vocab-trainer/utils/pass-rules.util.ts` | Quy tắc và giới hạn pass (`PASS_RULES`). |
| `vocab-management-be-2/src/domains/vocab-trainer/services/vocab-trainer.service.ts` | Quyết định việc đếm trong transaction serializable. |
| `vocab-management-be-2/src/domains/vocab-trainer/services/vocab-trainer-reminder.service.ts` | Hỏi nhắc và bật/tắt nhắc. |
| `vocab-management-be-2/src/database/base.repository.ts` | `runSerializableWithRetry`. |

## Liên quan

- [Luồng làm bài trainer](/docs/architecture/backend-vocab-trainer)
- [Nhắc nhở và thông báo](/docs/architecture/backend-reminders)
- [Lặp lại ngắt quãng FSRS](/docs/architecture/backend-fsrs)
