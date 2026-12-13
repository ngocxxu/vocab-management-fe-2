# Ứng dụng di động

## Tổng quan

Ứng dụng di động là một app Expo chạy trên điện thoại. Nó dùng React Native và TypeScript. Ứng dụng lấy dữ liệu từ cùng API backend với ứng dụng web. Ứng dụng không dùng Auth0. Nó đăng nhập người dùng bằng Supabase.

Ứng dụng dùng React Navigation cho các màn hình, React Query cho dữ liệu từ server, và NativeWind cho giao diện.

## Cách hoạt động

- **Màn hình.** Một nhóm màn hình chứa đăng nhập và đăng ký. Sau khi đăng nhập, thanh tab hiện `Dashboard`, `Library`, `VocabTrainer` và `Settings`. Tab `VocabTrainer` là một placeholder.
- **Email và mật khẩu.** Ứng dụng gọi route `/auth/signin` của backend. Backend đăng nhập qua Supabase và trả về các token phiên.
- **Google.** Ứng dụng bắt đầu đăng nhập Google trực tiếp với Supabase.
- **Phiên đăng nhập.** Client Supabase lưu phiên trên điện thoại và tự làm mới phiên.
- **Yêu cầu.** Một interceptor của axios thêm access token vào mỗi yêu cầu, trong header `Authorization`.
- **Backend kiểm tra token.** Trong khi chuyển sang Auth0, backend vẫn nhận token Supabase ở các route được bảo vệ. Backend tìm hồ sơ người dùng của bạn theo ID người dùng Supabase. Người dùng mới có thể chưa có hồ sơ.

## File chính

- `src/lib/supabase.ts`: tạo client Supabase.
- `src/lib/axios.ts`: thêm token vào mỗi yêu cầu.
- `src/features/auth/hooks/useSupabaseAuth.ts`: đăng nhập Google và quản lý phiên.
- `src/services/api.ts`: các route backend mà ứng dụng gọi.
- `src/navigation/AppNavigator.tsx`: màn hình đăng nhập và các màn hình chính.

## Trang liên quan

- [Tổng quan](/docs/architecture/overview)
- [Backend](/docs/architecture/backend)
- [Tiện ích trình duyệt](/docs/architecture/extension)
