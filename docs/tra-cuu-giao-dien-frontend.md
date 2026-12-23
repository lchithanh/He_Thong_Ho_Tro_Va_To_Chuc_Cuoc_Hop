# Tra cứu giao diện frontend eMeeting

## Mục đích
Sử dụng tên file tiếng Việt không dấu để dễ tìm mã nguồn khi review. Mỗi trang có tên `Trang...`, mỗi khu vực có tên mô tả chức năng; hook React giữ tiền tố `use`. Không đổi URL, API hoặc phân quyền chỉ vì di chuyển giao diện.

## Đợt 1: khung dùng chung, đăng nhập, tổng quan
Tất cả đường dẫn dưới đây tính từ `FE/src/`.

| Màn hình / khu vực | Đường dẫn hoặc vị trí | File chính |
| --- | --- | --- |
| Đăng nhập nội bộ | `/` (khi chưa đăng nhập) | `pages/dang-nhap/TrangDangNhap.jsx` |
| Xác thực và chọn không gian | Khởi tạo ứng dụng | `App.jsx` |
| Khung làm việc / quản trị | Tất cả trang nội bộ | `layouts/BoCucChung.jsx` |
| Header + tài khoản + chuông thông báo | Thanh trên cùng | `layouts/khung-chung/ThanhDauTrang.jsx` |
| Tìm chức năng (Ctrl+K) | Header | `layouts/khung-chung/TimKiemChucNang.jsx` |
| Sidebar | Thanh bên | `layouts/khung-chung/ThanhBen.jsx` |
| Mỗi mục sidebar | Thanh bên | `layouts/khung-chung/NutDieuHuong.jsx` |
| Thứ tự, phân nhóm menu | Thanh bên | `layouts/khung-chung/nhomDieuHuong.js` |
| Menu theo vai trò | Điều hướng nghiệp vụ | `layouts/menuKhongGianLamViec.js` |
| Tổng quan nghiệp vụ | `#/lam-viec/tong-quan` | `pages/tong-quan/TrangTongQuan.jsx` |
| Lời chào, điều hướng nhanh | Tổng quan | `pages/tong-quan/TieuDeTongQuan.jsx` |
| Lịch họp sắp tới | Tổng quan | `pages/tong-quan/LichSapToi.jsx` |
| Tải dữ liệu lịch sắp tới | Tổng quan | `pages/tong-quan/useLichSapToi.js` |
| Việc chờ xử lý | Tổng quan | `pages/ViecChoXuLy.jsx` (chưa di chuyển) |

## Xác định file ngay trên giao diện khi review

Khi chạy `npm run dev`, các vùng đã refactor có thuộc tính HTML `data-giao-dien` chứa đường dẫn file tính từ `FE/src/`. Mở Chrome/Edge DevTools (F12), chọn công cụ kiểm tra phần tử (Ctrl+Shift+C), bấm vùng cần chỉnh và xem thuộc tính này trên phần tử hoặc phần tử cha. Ví dụ:

```html
<header data-giao-dien="layouts/khung-chung/ThanhDauTrang.jsx">
```

Sao chép đường dẫn và mở file trong VS Code. Dấu nhận diện này chỉ xuất hiện ở chế độ phát triển (DEV), không thêm chữ lên màn hình cho người sử dụng bản build sản xuất.

## Bộ giao diện dùng chung

| Thành phần | File |
| --- | --- |
| Quy chuẩn nút, trường, thẻ, màu và hộp thoại | `components/giao-dien/quyChuanGiaoDien.js` |
| Nút thao tác Tailwind | `components/giao-dien/NutBam.jsx` |
| Tiêu đề hồ sơ | `components/giao-dien/TieuDeHoSo.jsx` |
| Nhãn trạng thái | `components/giao-dien/NhanHoSo.jsx` |
| Nút tạo + | `components/giao-dien/NutTaoHoSo.jsx` |
| Tìm kiếm và bộ lọc hồ sơ | `components/giao-dien/LocHoSo.jsx` |
| Lọc khoảng thời gian | `components/giao-dien/LocKhoangNgay.jsx` |
| Hộp thoại hồ sơ | `components/giao-dien/HopThoaiHoSo.jsx` |

Các file `components/GiaoDienPhongHop.jsx`, `components/giaoDienPhongHop.js`, `pages/TongQuanCuocHop.jsx`, `pages/TieuDeTongQuanCuocHop.jsx` chỉ xuất lại tên cũ; nội dung giao diện nằm ở file mới. Điều này giúp các phân hệ chưa chuyển không bị hỏng import.

## Tailwind trước, CSS đặc thù sau
- Ưu tiên class Tailwind cố định và các màu `@theme` đã có trong `index.css`; không tự ghép tên class động làm Tailwind bỏ sót.
- Dùng `NutBam` với `kieu="chinh"`, `kieu="phu"` hoặc `kieu="nguyHiem"`; giữ handler, disabled, aria và type.
- Khi tách component, giữ các selector `em-*` và `phong-toi:*` hiện có cho tương thích giao diện desktop/mobile/phòng họp tối.
- Chỉ xóa CSS trùng sau khi so sánh giao diện thực tế. CSS chuyên biệt cho A4, in ấn, trình soạn thảo, kéo giãn và thư viện ngoài được giữ khi cần.

## Các vùng nghiệp vụ chưa di chuyển (đợt tiếp theo)

| Màn hình | URL mẫu | File hiện tại |
| --- | --- | --- |
| Đề xuất, danh sách hồ sơ | `#/lam-viec/de-xuat` | `pages/thuky/DanhSachDeXuatThuKy.jsx` |
| Chi tiết hồ sơ | `#/ho-so/177/thong-tin` | `pages/thuky/ChiTietDeXuat.jsx` |
| Lịch họp | `#/lam-viec/lich-hop` | `pages/thuky/LichHopThuKy.jsx` |
| Phòng cuộc họp | `#/cuoc-hop/177` | `pages/thamdu/PhongCuocHop.jsx` |
| Biên bản | `#/ho-so/177/bien-ban` | `pages/thuky/BienBanThuKy.jsx` |
| Kết luận | `#/ho-so/177/ket-luan` | `pages/thuky/KetLuanThuKy.jsx` |
| Danh mục quản trị | `#/quan-tri/tai-khoan` | `pages/quantri/DanhMucQuanTri.jsx` |
| Cổng khách | `/khach` | `pages/thamdu/CongKhach.jsx` |

Đường dẫn URL dùng mã cuộc họp minh họa. Không thay đổi `layouts/dieuHuongUrl.js` hoặc logic quyền nghiệp vụ trong đợt này.

## Kiểm thử trước khi hợp nhất

Tại `FE`:
```sh
npm ci
npm run test:giao-dien
npm run test:route
npm run test:workflow
npm run test:realtime
npm run build
```

Chạy hệ thống và kiểm tra thêm đăng nhập/đăng xuất, tìm chức năng bằng Ctrl+K, Escape, đóng/mở thanh bên trên mobile, badge số việc chờ, thông báo mở đúng hồ sơ, lịch/tổng quan, bộ lọc hồ sơ, hộp thoại và giao diện phòng họp tối.
