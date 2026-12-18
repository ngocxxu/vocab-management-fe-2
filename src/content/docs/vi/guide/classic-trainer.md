# Bộ luyện tập Cổ điển

Bộ luyện tập Cổ điển là bài kiểm tra có giới hạn thời gian với các từ bạn chọn, lặp lại theo lịch nhắc. `Số lần đạt tối đa` là số lần đạt cần có để hoàn thành bài.

## Trang này làm gì

- Gửi nhắc nhở theo lịch bạn đặt.
- Hiện `Kết quả bài kiểm tra` sau mỗi lần làm.

![Hộp thoại Tạo bộ luyện tập với Chế độ học là Cổ điển.](/docs/guide/classic-trainer-1.png)

## Cách dùng

1. Mở `Luyện từ vựng` từ menu rồi bấm `Tạo bộ luyện tập`.
2. Chọn `Cổ điển` ở `Chế độ học`. Chế độ này không đổi sau khi tạo.
3. Nhập `Tên bộ luyện tập` và chọn `Loại câu hỏi`.
4. Chọn từ trong danh sách. Chúng hiện ở `Từ đã chọn`.
5. Trong `Bài kiểm tra có giới hạn`, đặt `Giới hạn thời gian`. Trong `Lịch nhắc`, đặt `Số ngày giữa các lần nhắc` và `Số lần đạt tối đa`.
6. Bấm `Tạo bộ luyện tập`. Trên điện thoại, biểu mẫu hiện toàn màn hình. `Hủy` ở góc trên bên trái và `Tạo bộ luyện tập` ở góc trên bên phải. Nếu đóng khi có thay đổi chưa lưu, ứng dụng sẽ hỏi trước khi bỏ.
7. Khi có bài kiểm tra, bấm `Bắt đầu kiểm tra`.
8. Làm xong bài, rồi bấm `Nộp bài`. Trên điện thoại, bài kiểm tra hiện toàn màn hình. `Quay lại` ở góc trên bên trái. Nếu bạn đã trả lời câu nào, ứng dụng sẽ hỏi trước khi bạn rời đi.
9. Đọc `Kết quả bài kiểm tra`. Kết quả hiện điểm, `ĐẠT` hoặc `CHƯA ĐẠT`, và `Mục tiêu`.
10. Để làm lại, bấm `Làm lại bài kiểm tra`. Nếu hiện `Làm lại sau` kèm số giây, hãy chờ đếm ngược.

## Loại câu hỏi

- `Trắc nghiệm`, `Điền vào chỗ trống (chọn đáp án)` và `Điền vào chỗ trống`: mỗi câu đúng cộng 1 điểm, mỗi câu sai trừ 1 điểm vào `Điểm thành thạo` của từ đó. Điểm luôn nằm từ 0 đến 10.
- `Dịch bằng âm thanh`: AI chấm bản ghi âm của bạn. Lượt này không tính vào số lần đạt và không đổi `Điểm thành thạo`.
- `Thẻ lật`: bạn chỉ học thẻ. Không có gì được nộp, nên lượt này không tính vào số lần đạt và không đổi `Điểm thành thạo`.

## Số lần đạt

- Lần đạt là một bài được tính, với điểm từ 70% trở lên.
- `Số lần đạt tối đa` là số lần đạt để hoàn thành bộ luyện tập. Mặc định là 6. Bạn đặt được từ 3 đến 20.
- Khi đạt đủ `Số lần đạt tối đa`, bộ luyện tập hoàn thành. Bộ luyện tập bị gỡ khỏi danh sách, và bạn nhận thông báo hoàn thành.

## Khi nào một bài được tính

- Khi tắt nhắc nhở: nhiều nhất một bài được tính mỗi 24 giờ.
- Khi bật nhắc nhở: bài đầu tiên được tính. Các bài sau chỉ được tính khi email nhắc của lần tính trước đã được gửi, gửi lỗi hẳn, hoặc bị hủy.
- Bài không được tính khi email nhắc của bộ luyện tập này đang chờ gửi hoặc đang được gửi.
- Bài không được tính vẫn lưu điểm. Điểm vẫn đổi `Điểm thành thạo` với các loại câu hỏi đổi điểm. Bài đó không thêm lần đạt và không đổi số lần sai liên tiếp.

## Email nhắc

- Sau một bài được tính, email nhắc đến sau số ngày bạn đặt ở `Số ngày giữa các lần nhắc`.
- Nếu bạn không làm bài sau lần nhắc đó, bạn nhận thêm tối đa 3 email, cách nhau một ngày.
- Nếu bạn làm bài sau một lần nhắc, các email tiếp theo sẽ dừng.

## Quy tắc

- `Số ngày giữa các lần nhắc` phải từ 2 đến 30 ngày.
- `Số lần đạt tối đa` phải từ 3 đến 20. Không thể thấp hơn số lần bạn đã đạt.
- Kết quả có thể mất vài phút. Nếu chấm lỗi, kết quả hiện `Chấm lỗi`. Bấm `Chấm lại`, và kết quả cho biết còn bao nhiêu lượt. Hết lượt thì làm lại bài.
- `Dịch bằng âm thanh` cần gói trả phí.
- Bạn phải chờ 60 giây giữa hai lần bắt đầu bài kiểm tra, ở mọi bộ luyện tập trên trình duyệt này. Nếu bắt đầu sớm, ứng dụng hiện `Vui lòng chờ trước khi bắt đầu bài kiểm tra khác`.
- Khi nhắc nhở đang bật và 3 bài được tính liên tiếp đều có kết quả `CHƯA ĐẠT`, ứng dụng hỏi `Giữ nhắc nhở không?`. `Có, giữ nhắc nhở` giữ nhắc nhở và đặt lại số lần sai. `Không, tắt nhắc nhở` tắt nhắc nhở.

## Trang liên quan

- [Danh sách từ vựng](/docs/guide/vocab-list)
- [Lặp lại ngắt quãng](/docs/guide/spaced-repetition)
- [Thông báo](/docs/guide/notifications)
- [Bảng điều khiển](/docs/guide/dashboard)
