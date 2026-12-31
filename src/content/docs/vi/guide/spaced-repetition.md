# Lặp lại ngắt quãng

Bộ luyện tập lặp lại ngắt quãng có các buổi ôn ngắn mỗi ngày. Mỗi từ quay lại ngay trước khi bạn sắp quên.

## Trang này làm gì

- Cho bạn học theo một trong ba chiều: `Nguồn sang đích`, `Đích sang nguồn` hoặc `Trộn`. `Nguồn sang đích`: thấy từ nguồn, trả lời bằng từ đích. `Đích sang nguồn`: thấy từ đích, trả lời bằng từ nguồn. `Trộn`: mỗi từ được hỏi theo một chiều ngẫu nhiên. Bật `Thẻ riêng cho mỗi chiều` để mỗi từ có một thẻ cho mỗi chiều, mỗi thẻ có lịch học riêng.
- Hiện `Thống kê` gồm `Mới`, `Đang ôn`, `Đã thành thạo`, `Câu hay quên` và `30 ngày tới`.

![Danh sách bộ luyện tập với các bộ Lặp lại ngắt quãng và trạng thái của chúng.](/docs/guide/spaced-repetition-1.png)

## Cách dùng

1. Mở `Luyện từ vựng` từ menu rồi bấm `Tạo bộ luyện tập`.
2. Chọn `Lặp lại ngắt quãng` ở `Chế độ học`, rồi chọn `Loại câu hỏi`.
3. Chọn từ, rồi chọn `Hướng dịch`.
4. Tùy chọn: đặt `Hạn chót`. Trong `Nâng cao`, đổi `Tỉ lệ nhớ mong muốn`, `Số câu mới mỗi ngày` hoặc `Khoảng cách ôn lại lâu nhất (ngày)`.
5. Bấm `Tạo bộ luyện tập`, rồi bấm `Bắt đầu ôn tập`. Trên điện thoại, biểu mẫu hiện toàn màn hình với `Hủy` ở góc trên bên trái và `Tạo bộ luyện tập` ở góc trên bên phải. Nếu đóng khi có thay đổi chưa lưu, ứng dụng sẽ hỏi trước khi bỏ.
6. Với mỗi thẻ, chọn mức nhớ: `Quên`, `Khó`, `Nhớ` hoặc `Dễ`. Với câu trả lời bằng chữ, bấm `Kiểm tra`. Nếu không nhớ, bấm `Tôi không biết` hoặc `Hiện đáp án`. Nhấn Enter để tiếp tục.
7. Khi xong, `Hoàn thành phiên` hiện `Kết quả của bạn`. Vòng ôn lại chỉ để luyện tập, lịch không đổi.

## Cách lịch ôn hoạt động

- Sau mỗi lần ôn, thẻ quay lại sau ít nhất 1 ngày. Không có bước học ngắn.
- Mỗi khoảng cách có một chút ngẫu nhiên, nên các thẻ không quay lại cùng một ngày.
- Nếu một khoảng cách thông thường sẽ vượt qua `Hạn chót`, ứng dụng rút ngắn khoảng cách đó. Lượt ôn khi đó rơi vào khoảng 1 đến 3 ngày trước hạn.

## Phương pháp FSRS

Lịch ôn dùng FSRS. FSRS là viết tắt của Free Spaced Repetition Scheduler, nghĩa là bộ lập lịch lặp lại ngắt quãng miễn phí. Đây là phương pháp mã nguồn mở. Nó quyết định khi nào mỗi thẻ quay lại. FSRS dùng một mô hình trí nhớ với ba chỉ số cho mỗi thẻ:

| Chỉ số | Ý nghĩa |
|---|---|
| `Độ khó` | Thẻ khó với bạn đến mức nào, từ 1 (dễ) đến 10 (khó). |
| `Độ bền` | Trí nhớ chắc đến mức nào. Đây là số ngày cho đến khi khả năng nhớ còn 90%. Độ bền càng cao thì khoảng cách càng dài. |
| `Khả năng nhớ` | Xác suất bạn nhớ thẻ ngay lúc này, từ 0% đến 100%. |

Mỗi khi bạn chấm một thẻ:

- `Quên` làm trí nhớ yếu đi. `Khó`, `Nhớ` và `Dễ` làm trí nhớ mạnh lên. `Dễ` làm độ bền tăng nhiều nhất.
- Ứng dụng chọn khoảng cách tiếp theo, để khả năng nhớ vào ngày đó gần bằng `Tỉ lệ nhớ mong muốn`. Mặc định là 90%.

Cài đặt trong ứng dụng này:

- `Tỉ lệ nhớ mong muốn`: mục tiêu khả năng bạn nhớ thẻ khi nó quay lại. Giá trị cao hơn nghĩa là ôn nhiều hơn. Giá trị thấp hơn nghĩa là ôn ít hơn nhưng dễ quên hơn. Phạm vi từ 70% đến 97%.
- `Khoảng cách ôn lại lâu nhất (ngày)`: khoảng cách dài nhất ứng dụng có thể đặt. Tối đa là 36500 ngày.
- Không có bước học ngắn: mọi mức chấm, kể cả `Quên`, đều đặt khoảng cách ít nhất 1 ngày.
- Mỗi khoảng cách có một chút ngẫu nhiên, gọi là "fuzz". Nhờ vậy các buổi ôn trải đều trên các ngày.

Giới hạn cần biết:

- Ứng dụng dùng bộ trọng số mặc định của thư viện FSRS. Nó không học các số này từ lịch sử ôn của bạn. Vì vậy lịch là ước lượng tốt cho đa số người học, nhưng không khớp chính xác với trí nhớ của bạn.
- Quy tắc `Hạn chót` không thuộc FSRS. Ứng dụng tự thêm.
- `Đã thành thạo` và `Câu hay quên` cũng là quy tắc của ứng dụng, không phải một phần của FSRS.

## Ý nghĩa các số thống kê

| Số liệu | Ý nghĩa |
|---|---|
| `Mới` | Thẻ bạn chưa ôn lần nào. |
| `Đang ôn` | Thẻ bạn đã học. Thẻ quay lại theo lịch của nó. |
| `Đã thành thạo` | Thẻ bạn biết chắc. Độ bền ghi nhớ ít nhất 180 ngày. Độ bền là số ngày ứng dụng dự kiến bạn sẽ giữ thẻ trong trí nhớ. Ngoài ra, trong 3 lần ôn gần nhất, bạn không bấm `Quên` khi thẻ đã được biết. |
| `Câu hay quên` | Thẻ bạn quên hết lần này đến lần khác. Thẻ có 8 lần quên trở lên. Một lần quên là khi bạn bấm `Quên` trên thẻ đã biết. |
| `30 ngày tới` | Dự báo số thẻ sẽ quay lại trong mỗi ngày của 30 ngày tới. |

`Đã thành thạo` ở đây nói về một thẻ. Không giống `Điểm thành thạo` của một từ trong [Danh sách từ vựng](/docs/guide/vocab-list).

## Hạn chót và chu kỳ

- `Hạn chót` là cuối ngày bạn chọn, lúc 23:59:59 theo giờ trên thiết bị của bạn. Bạn có thể chọn hôm nay. Bạn không thể chọn ngày đã qua.
- Khi hạn chót qua, chu kỳ kết thúc. Lượt ôn dừng lại, nhưng tiến độ vẫn được giữ.
- Bộ luyện tập không có `Hạn chót` sẽ không bao giờ kết thúc.
- Khi chu kỳ đã kết thúc, bộ luyện tập hiện `Gia hạn` và `Chu kỳ mới`.
  - `Gia hạn` mở form chỉnh sửa, nơi bạn dời `Hạn chót`.
  - `Chu kỳ mới` tạo bộ luyện tập mới với cùng từ, chiều học và cài đặt: `Tỉ lệ nhớ mong muốn`, `Khoảng cách ôn lại lâu nhất (ngày)` và `Số câu mới mỗi ngày`. Bạn đặt tên và có thể đặt `Hạn chót` mới. Thẻ của bộ mới bắt đầu ở trạng thái `Mới`. Bộ luyện tập cũ không thay đổi.

## Quy tắc

- `Loại câu hỏi` là `Thẻ lật` hoặc `Điền vào chỗ trống`.
- `Thẻ riêng cho mỗi chiều` chỉ hiện khi chọn `Trộn`. Tắt: mỗi từ một thẻ, chiều ngẫu nhiên. Bật: mỗi từ hai thẻ. Không đổi được chiều sau khi tạo bộ luyện tập.
- Không đổi được chiều học sau khi tạo bộ luyện tập.
- Một bộ luyện tập chứa tối đa 30 từ. Bộ luyện tập mới có hơn 30 từ sẽ được tách thành nhiều bộ luyện tập, đặt tên `Tên (1/2)`, `Tên (2/2)` và tiếp tục như vậy. Sửa để có hơn 30 từ sẽ bị từ chối. Đổi từ cũng xóa câu hỏi đã lưu.
- `Tỉ lệ nhớ mong muốn` phải từ 70% đến 97%.
- Để trống `Số câu mới mỗi ngày` là không giới hạn. Nếu nhập, số phải từ 1 trở lên.
- `Khoảng cách ôn lại lâu nhất (ngày)` phải từ 1 đến 36500 ngày.
- `Hạn chót` không thể là ngày đã qua. Khi hết hạn, chu kỳ kết thúc nhưng tiến độ vẫn được giữ.
- Gỡ một từ sẽ xóa lịch ôn của từ đó trong bộ luyện tập, nhưng giữ lịch sử ôn. Ứng dụng hỏi xác nhận bằng `Gỡ và cập nhật`.
- Ngày ôn bắt đầu lúc 04:00 theo `Múi giờ` bạn đặt trong `Hồ sơ`.

## Nguồn tham khảo

- Wiki thuật toán FSRS, có công thức và bài báo: [The Algorithm](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm)
- Dự án FSRS, giấy phép MIT: [free-spaced-repetition-scheduler](https://github.com/open-spaced-repetition/free-spaced-repetition-scheduler)
- ts-fsrs, thư viện TypeScript mà ứng dụng dùng, giấy phép MIT: [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) và [hướng dẫn mô hình](https://open-spaced-repetition.github.io/ts-fsrs/guide/model/)
- Bài báo: Ye, Su và Cao, "A Stochastic Shortest Path Algorithm for Optimizing Spaced Repetition Scheduling", ACM SIGKDD 2022. Liên kết từ wiki FSRS: [các bài báo MaiMemo](http://www.maimemo.com/paper/)
- Bài báo: "Optimizing Spaced Repetition Schedule by Capturing the Dynamics of Memory", IEEE TKDE 2023. Được liệt kê trong [wiki FSRS](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm)

## Trang liên quan

- [Danh sách từ vựng](/docs/guide/vocab-list)
- [Bộ luyện tập Cổ điển](/docs/guide/classic-trainer)
- [Hồ sơ](/docs/guide/profile)
