# Ứng dụng di động

## Tổng quan

Ứng dụng di động là một app Expo chạy trên điện thoại. Nó dùng React Native và TypeScript. Ứng dụng lấy dữ liệu từ cùng API backend với ứng dụng web. Ứng dụng gửi access token của Auth0 tới API này.

Ứng dụng dùng React Navigation cho các màn hình, React Query cho dữ liệu từ server, và NativeWind cho giao diện.

## Cách hoạt động

- **Màn hình.** Một nhóm màn hình chứa đăng nhập và đăng ký. Sau khi đăng nhập, thanh tab hiện `Dashboard`, `Library`, `VocabTrainer` và `Settings`. Tab `VocabTrainer` là một placeholder.
- **Yêu cầu.** Một interceptor của axios thêm access token vào mỗi yêu cầu, trong header `Authorization`.
- **Backend kiểm tra token.** Backend kiểm tra token của Auth0 ở mỗi route được bảo vệ. Backend tìm hồ sơ người dùng của bạn theo issuer và subject của Auth0. Người dùng mới có thể chưa có hồ sơ.

## File chính

- `src/lib/axios.ts`: thêm token vào mỗi yêu cầu.
- `src/services/api.ts`: các route backend mà ứng dụng gọi.
- `src/navigation/AppNavigator.tsx`: màn hình đăng nhập và các màn hình chính.

## Trang liên quan

- [Tổng quan](/docs/architecture/overview)
- [Backend](/docs/architecture/backend)
- [Tiện ích trình duyệt](/docs/architecture/extension)
