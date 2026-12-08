# Điều hướng URL và tối ưu tải trang Frontend

React Router BrowserRouter (đã có trong dependencies) là nguồn trạng thái điều hướng chính.
Không lưu JWT, thông tin cá nhân hoặc dữ liệu biên bản vào URL. ID chỉ dùng để yêu cầu dữ liệu với JWT, BE vẫn kiểm tra quyền.

| URL (ID 161 là ví dụ) | Trang |
| --- | --- |
| /dang-nhap | Đăng nhập |
| /tong-quan | Tổng quan |
| /lich-hop | Lịch họp |
| /de-xuat | Đề xuất được giao |
| /de-xuat-cua-toi | Đề xuất của tôi |
| /ho-so/161/thong-tin?nguon=de-xuat | Chi tiết hồ sơ |
| /ho-so/161/ke-hoach | Kế hoạch |
| /ho-so/161/bien-ban | Biên bản |
| /phong-hop/161/bau-chon | Bầu chọn trong phòng họp |
| /phong-hop/161/tai-lieu?xem=1 | Hồ sơ/tài liệu sau họp |
| /loi-moi?cuoc-hop=161 | Chi tiết lời mời |
| /lich-hop?lap-lich=161&nguon=de-xuat | Lập lịch từ hồ sơ |
| /ho-so-cho-duyet?tab=ke-hoach&duyet=161 | Yêu cầu duyệt kế hoạch |
| /van-ban-cho-phat-hanh?tab=ket-luan | Kết luận chờ phát hành |

Menu phụ thuộc vai trò hiện có. URL không hợp lệ hiển thị cảnh báo và đường về tổng quan. Các
link hash cũ #cuoc-hop/... tự chuyển sang URL mới; đường dẫn khách mời /loi-moi-khach#... giữ nguyên.
Đăng nhập lại từ deep link quay về đích đã yêu cầu. Back/Forward và tải lại giữ tab hồ sơ/phòng họp.
Query xem=1 là chế độ chỉ xem UI, không phải quyền truy cập. Các modal nhỏ/form chỉnh sửa và
bộ lọc nội bộ chưa chuyển thành URL riêng; UI quay về danh sách có thể đặt lại bộ lọc.

## Hiệu năng
- Lazy load layout và màn hình theo menu, giảm bundle JavaScript tải ban đầu; dùng Suspense skeleton.
- Ghép GET đang chạy và cache 750ms cho danh sách dùng chung giữa badged menu và màn hình. Key
  theo URL + headers (JWT); mỗi consumer có AbortSignal và response riêng. Không cache mutation,
  file, guest, chi tiết phân quyền hay lỗi. Xóa cache khi mutation thành công, WebSocket, đồng bộ
  định kỳ hoặc đăng xuất. Giữ WebSocket và polling dự phòng hiện có; không tự retry mutation.
- Không thêm dependency hoặc thay đổi BE/API.
- Khi triển khai static production, cấu hình server trả index.html cho URL FE chưa có file (SPA fallback).
  Không rewrite /api, /ws hay file tĩnh. Vite dev/preview đã hỗ trợ SPA fallback.

## Kiểm thử
```sh
cd FE
node --test tests/*.test.js
npm run build
npm run lint
```
Manual: đăng nhập từ URL chi tiết; chọn menu; chuyển tab; tải lại; Back/Forward; mở tab mới;
thử ID không có quyền; mở link cũ; kiểm tra lời mời khách và mutation cập nhật badge.
