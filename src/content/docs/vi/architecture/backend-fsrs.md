# Lặp lại ngắt quãng FSRS

Trainer FSRS lên lịch từng từ bằng thuật toán FSRS (thư viện `ts-fsrs`). Mỗi từ có một thẻ cho mỗi hướng. Mỗi lần đánh giá cập nhật thẻ và thêm một dòng vào nhật ký đánh giá. Trainer Classic không dùng các bảng này.

## Khái niệm

- **Trainer**: một bộ từ học có một mode. Mode `FSRS` dùng thẻ. Mode `CLASSIC` dùng pass.
- **Thẻ**: một thẻ cho mỗi trainer, từ và hướng.
- **Nhật ký đánh giá**: một dòng cho mỗi lần đánh giá. Không bao giờ sửa.

## Cài đặt

| Cài đặt | Giới hạn |
|---|---|
| Độ nhớ mong muốn | 0.70 đến 0.97 |
| Khoảng lặp tối đa | 1 đến 36500 ngày |
| Thẻ mới mỗi ngày | `null` nghĩa là không giới hạn |
| Hạn chót | Giới hạn khoảng lặp để thẻ quay lại trước hạn |

Khoảng lặp có xáo trộn nhẹ (`enable_fuzz: true`), nên các thẻ không quay lại cùng một ngày.

## Trả lời bằng gõ chữ

Với câu trả lời gõ, bước kiểm tra gợi ý một đánh giá. Lần bấm của người dùng là đánh giá được lưu.

- Khớp chính xác, bỏ qua hoa thường và dấu, gợi ý `GOOD`.
- Từ 3 ký tự trở xuống không cho phép gõ sai.
- Từ tối đa 7 ký tự cho phép sai 1 lỗi. Từ dài hơn cho phép sai 2 lỗi.
- Các trường hợp khác gợi ý `AGAIN`.

## Phiên và ngày học

- Một phiên trả về tối đa 20 thẻ mặc định (`DEFAULT_SESSION_LIMIT`).
- Ngày học bắt đầu tại một mốc giờ địa phương. Múi giờ mặc định là `Asia/Ho_Chi_Minh`.
- Thẻ mới bị giới hạn bởi `newPerDay` trong ngày.

## Tính lũy đẳng

Mỗi đánh giá gửi một `answerId`. Dùng lại id này cho thẻ khác sẽ trả về `409 AnswerIdReused`.

## Nhãn

- **Đã thuộc**: độ ổn định từ 180 ngày trở lên (`MASTERED_MIN_STABILITY_DAYS`).
- **Từ khó**: từ 8 lần quên trở lên (`LEECH_MIN_LAPSES`).

## Nhắc nhở

- Lời nhắc FSRS được gửi sau một số giờ cố định kể từ đầu ngày địa phương (`sendHoursAfterDayStart`: 5).
- Nhắc dừng sau 3 lời nhắc liên tiếp mà không có lần ôn nào ở giữa (`maxIgnoredInRow`).

## API

| Route | Mục đích |
|---|---|
| `GET /vocab-trainers/:id/review-queue` | Các thẻ trong phiên. |
| `GET /vocab-trainers/:id/review-summary` | Số đếm của trainer. |
| `POST /vocab-trainers/:id/review-answer` | Ghi một đánh giá. |
| `POST /vocab-trainers/:id/review-check` | Kiểm tra câu trả lời gõ. Không ghi gì. |

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/vocab/services/fsrs.service.ts` | Gọi `ts-fsrs`. |
| `vocab-management-be-2/src/domains/vocab/services/fsrs-review.service.ts` | Ghi một đánh giá, mỗi `answerId` một lần. |
| `vocab-management-be-2/src/domains/vocab/services/fsrs-session.service.ts` | Hàng đợi phiên và tóm tắt. |
| `vocab-management-be-2/src/domains/vocab/utils/fsrs-answer-check.util.ts` | Kiểm tra câu trả lời gõ. |
| `vocab-management-be-2/src/domains/vocab/utils/fsrs-local-day.util.ts` | Mốc ngày địa phương và múi giờ. |
| `vocab-management-be-2/src/domains/reminder/services/fsrs-reminder.service.ts` | Thời điểm nhắc FSRS. |

## Liên quan

- [Luồng làm bài trainer](/docs/architecture/backend-vocab-trainer)
- [Thống kê và mastery](/docs/architecture/backend-statistics-mastery)
- [Đếm pass](/docs/architecture/backend-pass-counting)
