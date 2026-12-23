# Tra cứu giao diện frontend eMeeting

## Mục đích
Sử dụng tên file tiếng Việt không dấu để dễ tìm mã nguồn khi review. Mỗi trang có tên `Trang...`, mỗi khu vực có tên mô tả chức năng; hook React giữ tiền tố `use`. Không đổi URL, API hoặc phân quyền chỉ vì di chuyển giao diện.

## Khung dùng chung, đăng nhập và tổng quan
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
| Việc chờ xử lý | Tổng quan | `pages/tong-quan/ViecChoXuLy.jsx` |

## Xác định file ngay trên giao diện khi review

Khi chạy `npm run dev`, các vùng đã refactor có thuộc tính HTML `data-giao-dien` chứa đường dẫn file tính từ `FE/src/`. Mở Chrome/Edge DevTools (F12), chọn công cụ kiểm tra phần tử (Ctrl+Shift+C), bấm vùng cần chỉnh và xem thuộc tính này trên phần tử hoặc phần tử cha. Ví dụ:

```html
<header data-giao-dien="layouts/khung-chung/ThanhDauTrang.jsx">
```

Sao chép đường dẫn và mở file trong VS Code. Dấu nhận diện này chỉ xuất hiện ở chế độ phát triển (DEV), không thêm chữ lên màn hình cho người sử dụng bản build sản xuất.

Từ đợt chuẩn hóa dùng chung, toàn bộ dấu nhận diện được tạo bởi `utils/dauGiaoDien.js`. Component dùng `{...dauGiaoDien(import.meta.url)}`, nên không phải nhập hoặc sửa tên đường dẫn thủ công khi di chuyển file.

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

## Nguyên tắc dùng chung

- Dùng `NutBam` với `kieu="chinh"`, `"phu"`, `"nguyHiem"` cho các nút cùng quy chuẩn. Giữ `type`, `name`, `value`, handler, disabled và các thuộc tính aria của từng màn hình.
- Các nút có bố cục, class động hoặc nghiệp vụ đặc thù giữ riêng. Các biến thể của trường biểu mẫu cùng quy chuẩn nằm trong `components/giao-dien/quyChuanGiaoDien.js`.
- Tìm kiếm tiếng Việt trong menu, lịch và tài liệu dùng `utils/timKiem.js`. Nhãn hình thức họp chung nằm trong `utils/nhanCuocHop.js`.
- Chỉ hợp nhất các phần có cùng trách nhiệm. Quy tắc phê duyệt, bỏ phiếu, bầu cử, điểm danh và hiệu lực văn bản vẫn thuộc phân hệ của chúng.

## Tailwind trước, CSS đặc thù sau
- Ưu tiên class Tailwind cố định và các màu `@theme` đã có trong `index.css`; không tự ghép tên class động làm Tailwind bỏ sót.
- Dùng `NutBam` với `kieu="chinh"`, `kieu="phu"` hoặc `kieu="nguyHiem"`; giữ handler, disabled, aria và type.
- Khi tách component, giữ các selector `em-*` và `phong-toi:*` hiện có cho tương thích giao diện desktop/mobile/phòng họp tối.
- Chỉ xóa CSS trùng sau khi so sánh giao diện thực tế. CSS chuyên biệt cho A4, in ấn, trình soạn thảo, kéo giãn và thư viện ngoài được giữ khi cần.


## Tra cứu theo URL

Mã 177 là ví dụ. Dùng mã hồ sơ có quyền truy cập khi chạy thử. Các thư mục trong bảng tính từ `FE/src/pages/`. Nhiều mục menu dùng chung một trang với điều kiện hiển thị khác nhau.

| URL | Trang hoặc thành phần |
| --- | --- |
| `#/lam-viec/de-xuat-cua-toi` | `de-xuat/TrangDeXuatCuaToi.jsx` |
| `#/lam-viec/de-xuat` | `ho-so/TrangDanhSachHoSo.jsx` |
| `#/lam-viec/ho-so-ra-soat` | `ho-so/DanhSachRaSoat.jsx` |
| `#/lam-viec/ho-so-chuyen-cap` | `ho-so/DanhSachChuyenCap.jsx` |
| `#/lam-viec/phan-hoi-ke-hoach` | `ho-so/DanhSachPhanHoi.jsx` |
| `#/lam-viec/cuoc-hop-duoc-giao` | `ho-so/DanhSachBanGiao.jsx` |
| `#/lam-viec/ho-so-cho-duyet` và `#/lam-viec/van-ban-cho-phat-hanh` | `phe-duyet/TrangHoSoVanBan.jsx` |
| `#/ho-so/177/thong-tin` | `ho-so/TrangChiTietHoSo.jsx` và `ho-so/ThongTinHoSo.jsx` |
| `#/ho-so/177/ke-hoach` | `ho-so/KeHoachHoSo.jsx` và `ke-hoach/BieuMauKeHoach.jsx` |
| `#/ho-so/177/loi-moi` | `ho-so/LoiMoiHoSo.jsx` |
| `#/ho-so/177/diem-danh` | `ho-so/DiemDanhHoSo.jsx` |
| `#/ho-so/177/lich-su` | `ho-so/LichSuHoSo.jsx` |
| `#/lam-viec/lich-hop` | `lich-hop/TrangLichHop.jsx` |
| `#/lam-viec/loi-moi` | `loi-moi/TrangPhanHoiLoiMoi.jsx` |
| `#/lam-viec/phan-hoi-doi-lich` | `doi-lich/TrangPhanHoiDoiLich.jsx` |
| `#/cuoc-hop/177` | `phong-hop/TrangPhongCuocHop.jsx` và `phong-hop/NoiDungPhongHop.jsx` |
| `#/cuoc-hop/177/ghi-chu` | `ghi-chu/TrangSoThuKy.jsx` |
| `#/cuoc-hop/177/diem-danh` | `diem-danh/TrangDiemDanh.jsx` |
| `#/lam-viec/tao-bieu-quyet` | `bieu-quyet/TrangTaoBieuQuyet.jsx` |
| `#/lam-viec/tham-gia-bieu-quyet` | `bieu-quyet/TrangThamGiaBieuQuyet.jsx` |
| `#/lam-viec/bau-chon` | `bau-chon/TrangBauChonCuaToi.jsx` |
| `#/cuoc-hop/177/bau-chon` | `bau-chon/BauChonCuocHop.jsx` |
| `#/cuoc-hop/177/nghi-quyet` | `nghi-quyet/TrangNghiQuyet.jsx` |
| `#/ho-so/177/bien-ban` | `bien-ban/TrangBienBan.jsx` (soạn thảo) |
| `#/ho-so/177/ket-luan` | `ket-luan/TrangKetLuan.jsx` (soạn thảo) |
| `#/lam-viec/van-ban-da-phat-hanh` | `van-ban/TrangVanBanDaPhatHanh.jsx` |
| `#/lam-viec/ho-so-sau-hop` | `sau-hop/TrangHoSoSauHop.jsx` |
| `#/quan-tri/tong-quan` | `quan-tri/TrangTongQuanQuanTri.jsx` |
| `#/quan-tri/tai-khoan`, `phong-ban`, `phong-hop`, `thiet-bi` | `quan-tri/TrangDanhMucQuanTri.jsx` |
| `#/quan-tri/phan-cong-thu-ky` | `quan-tri/TrangPhanCongThuKy.jsx` |
| `#/quan-tri/doi-soat-kho-tep` | `quan-tri/TrangDoiSoatKhoTep.jsx` |
| `/khach` và `/loi-moi-khach` | `khach/TrangCongKhach.jsx` và `khach/TrangPhongKhach.jsx` |

## Tìm theo tên file cũ

Các liên kết sau dẫn tới file trên nhánh đang xem. Các hàm nghiệp vụ, test và tệp CSS đặc thù có thể vẫn nằm trong thư mục cũ.

| Trước | Sau |
| --- | --- |
| `pages/BaoCaoCuocHop.jsx` | [pages/tong-quan/BaoCaoCuocHop.jsx](../FE/src/pages/tong-quan/BaoCaoCuocHop.jsx) |
| `pages/ViecChoXuLy.jsx` | [pages/tong-quan/ViecChoXuLy.jsx](../FE/src/pages/tong-quan/ViecChoXuLy.jsx) |
| `pages/dexuat/ComboboxDeXuat.jsx` | [pages/de-xuat/OChonDeXuat.jsx](../FE/src/pages/de-xuat/OChonDeXuat.jsx) |
| `pages/dexuat/DanhSachDeXuatCuaToi.jsx` | [pages/de-xuat/DanhSachDeXuatCuaToi.jsx](../FE/src/pages/de-xuat/DanhSachDeXuatCuaToi.jsx) |
| `pages/dexuat/DeXuatCuaToi.jsx` | [pages/de-xuat/TrangDeXuatCuaToi.jsx](../FE/src/pages/de-xuat/TrangDeXuatCuaToi.jsx) |
| `pages/pheduyet/BienBanChoDuyet.jsx` | [pages/phe-duyet/BienBanChoDuyet.jsx](../FE/src/pages/phe-duyet/BienBanChoDuyet.jsx) |
| `pages/pheduyet/BienBanChoPhatHanh.jsx` | [pages/phe-duyet/BienBanChoPhatHanh.jsx](../FE/src/pages/phe-duyet/BienBanChoPhatHanh.jsx) |
| `pages/pheduyet/ChiTietKeHoachChoDuyet.jsx` | [pages/phe-duyet/ChiTietKeHoachChoDuyet.jsx](../FE/src/pages/phe-duyet/ChiTietKeHoachChoDuyet.jsx) |
| `pages/pheduyet/DanhSachBieuQuyetChuTri.jsx` | [pages/bieu-quyet/DanhSachBieuQuyetChuTri.jsx](../FE/src/pages/bieu-quyet/DanhSachBieuQuyetChuTri.jsx) |
| `pages/pheduyet/HoSoDeNghiHuyChoDuyet.jsx` | [pages/phe-duyet/HoSoDeNghiHuyChoDuyet.jsx](../FE/src/pages/phe-duyet/HoSoDeNghiHuyChoDuyet.jsx) |
| `pages/pheduyet/HoSoMoLaiChoDuyet.jsx` | [pages/phe-duyet/HoSoMoLaiChoDuyet.jsx](../FE/src/pages/phe-duyet/HoSoMoLaiChoDuyet.jsx) |
| `pages/pheduyet/HoSoVanBan.jsx` | [pages/phe-duyet/TrangHoSoVanBan.jsx](../FE/src/pages/phe-duyet/TrangHoSoVanBan.jsx) |
| `pages/pheduyet/KeHoachChoDuyet.jsx` | [pages/phe-duyet/KeHoachChoDuyet.jsx](../FE/src/pages/phe-duyet/KeHoachChoDuyet.jsx) |
| `pages/pheduyet/KetLuanChoPhatHanh.jsx` | [pages/phe-duyet/KetLuanChoPhatHanh.jsx](../FE/src/pages/phe-duyet/KetLuanChoPhatHanh.jsx) |
| `pages/pheduyet/TaoBieuQuyet.jsx` | [pages/bieu-quyet/TrangTaoBieuQuyet.jsx](../FE/src/pages/bieu-quyet/TrangTaoBieuQuyet.jsx) |
| `pages/quantri/DanhMucQuanTri.jsx` | [pages/quan-tri/TrangDanhMucQuanTri.jsx](../FE/src/pages/quan-tri/TrangDanhMucQuanTri.jsx) |
| `pages/quantri/DoiSoatKhoTep.jsx` | [pages/quan-tri/TrangDoiSoatKhoTep.jsx](../FE/src/pages/quan-tri/TrangDoiSoatKhoTep.jsx) |
| `pages/quantri/PhanCongThuKy.jsx` | [pages/quan-tri/TrangPhanCongThuKy.jsx](../FE/src/pages/quan-tri/TrangPhanCongThuKy.jsx) |
| `pages/quantri/TongQuanQuanTri.jsx` | [pages/quan-tri/TrangTongQuanQuanTri.jsx](../FE/src/pages/quan-tri/TrangTongQuanQuanTri.jsx) |
| `pages/quantri/uiQuanTri.jsx` | [pages/quan-tri/GiaoDienQuanTri.jsx](../FE/src/pages/quan-tri/GiaoDienQuanTri.jsx) |
| `pages/thamdu/BangKiemTraKetThuc.jsx` | [pages/phong-hop/BangKiemTraKetThuc.jsx](../FE/src/pages/phong-hop/BangKiemTraKetThuc.jsx) |
| `pages/thamdu/BauChonCuaToi.jsx` | [pages/bau-chon/TrangBauChonCuaToi.jsx](../FE/src/pages/bau-chon/TrangBauChonCuaToi.jsx) |
| `pages/thamdu/BauChonCuocHop.jsx` | [pages/bau-chon/BauChonCuocHop.jsx](../FE/src/pages/bau-chon/BauChonCuocHop.jsx) |
| `pages/thamdu/BieuQuyetThamDu.jsx` | [pages/bieu-quyet/TrangThamGiaBieuQuyet.jsx](../FE/src/pages/bieu-quyet/TrangThamGiaBieuQuyet.jsx) |
| `pages/thamdu/CongKhach.jsx` | [pages/khach/TrangCongKhach.jsx](../FE/src/pages/khach/TrangCongKhach.jsx) |
| `pages/thamdu/CuocHopDangDienRa.jsx` | [pages/phong-hop/CuocHopDangDienRa.jsx](../FE/src/pages/phong-hop/CuocHopDangDienRa.jsx) |
| `pages/thamdu/DieuHanhTrucTiep.jsx` | [pages/phong-hop/DieuHanhTrucTiep.jsx](../FE/src/pages/phong-hop/DieuHanhTrucTiep.jsx) |
| `pages/thamdu/GiaHanCuocHop.jsx` | [pages/phong-hop/GiaHanCuocHop.jsx](../FE/src/pages/phong-hop/GiaHanCuocHop.jsx) |
| `pages/thamdu/HoSoSauHop.jsx` | [pages/sau-hop/TrangHoSoSauHop.jsx](../FE/src/pages/sau-hop/TrangHoSoSauHop.jsx) |
| `pages/thamdu/HoSoTaiLieuPhongHop.jsx` | [pages/phong-hop/HoSoTaiLieuPhongHop.jsx](../FE/src/pages/phong-hop/HoSoTaiLieuPhongHop.jsx) |
| `pages/thamdu/KetQuaBieuQuyetThamDu.jsx` | [pages/bieu-quyet/KetQuaBieuQuyetThamDu.jsx](../FE/src/pages/bieu-quyet/KetQuaBieuQuyetThamDu.jsx) |
| `pages/thamdu/KhoTaiLieuSauHop.jsx` | [pages/sau-hop/KhoTaiLieuSauHop.jsx](../FE/src/pages/sau-hop/KhoTaiLieuSauHop.jsx) |
| `pages/thamdu/LoiMoiKhachNgoai.jsx` | [pages/khach/LoiMoiKhachNgoai.jsx](../FE/src/pages/khach/LoiMoiKhachNgoai.jsx) |
| `pages/thamdu/NghiQuyetCuocHop.jsx` | [pages/nghi-quyet/TrangNghiQuyet.jsx](../FE/src/pages/nghi-quyet/TrangNghiQuyet.jsx) |
| `pages/thamdu/PhanHoiDoiLich.jsx` | [pages/doi-lich/TrangPhanHoiDoiLich.jsx](../FE/src/pages/doi-lich/TrangPhanHoiDoiLich.jsx) |
| `pages/thamdu/PhanHoiLoiMoi.jsx` | [pages/loi-moi/TrangPhanHoiLoiMoi.jsx](../FE/src/pages/loi-moi/TrangPhanHoiLoiMoi.jsx) |
| `pages/thamdu/PhongCuocHop.jsx` | [pages/phong-hop/TrangPhongCuocHop.jsx](../FE/src/pages/phong-hop/TrangPhongCuocHop.jsx) |
| `pages/thamdu/PhongKhach.jsx` | [pages/khach/TrangPhongKhach.jsx](../FE/src/pages/khach/TrangPhongKhach.jsx) |
| `pages/thamdu/TheoDoiThongBaoHop.jsx` | [pages/phong-hop/TheoDoiThongBaoHop.jsx](../FE/src/pages/phong-hop/TheoDoiThongBaoHop.jsx) |
| `pages/thamdu/VanBanDaPhatHanh.jsx` | [pages/van-ban/TrangVanBanDaPhatHanh.jsx](../FE/src/pages/van-ban/TrangVanBanDaPhatHanh.jsx) |
| `pages/thuky/BanXemTruocVanBan.jsx` | [pages/van-ban/BanXemTruocVanBan.jsx](../FE/src/pages/van-ban/BanXemTruocVanBan.jsx) |
| `pages/thuky/BienBanDaPhatHanh.jsx` | [pages/bien-ban/BienBanDaPhatHanh.jsx](../FE/src/pages/bien-ban/BienBanDaPhatHanh.jsx) |
| `pages/thuky/BienBanThuKy.jsx` | [pages/bien-ban/TrangBienBan.jsx](../FE/src/pages/bien-ban/TrangBienBan.jsx) |
| `pages/thuky/BoLocThanhPhan.jsx` | [pages/loi-moi/BoLocThanhPhan.jsx](../FE/src/pages/loi-moi/BoLocThanhPhan.jsx) |
| `pages/thuky/ChiTietDeXuat.jsx` | [pages/ho-so/TrangChiTietHoSo.jsx](../FE/src/pages/ho-so/TrangChiTietHoSo.jsx) |
| `pages/thuky/ChiaKhungVanBan.jsx` | [pages/van-ban/ChiaKhungVanBan.jsx](../FE/src/pages/van-ban/ChiaKhungVanBan.jsx) |
| `pages/thuky/ChuyenKeHoachCapTren.jsx` | [pages/ke-hoach/ChuyenKeHoachCapTren.jsx](../FE/src/pages/ke-hoach/ChuyenKeHoachCapTren.jsx) |
| `pages/thuky/DanhSachDeXuatThuKy.jsx` | [pages/ho-so/TrangDanhSachHoSo.jsx](../FE/src/pages/ho-so/TrangDanhSachHoSo.jsx) |
| `pages/thuky/DeNghiHuyCuocHop.jsx` | [pages/ho-so/DeNghiHuyCuocHop.jsx](../FE/src/pages/ho-so/DeNghiHuyCuocHop.jsx) |
| `pages/thuky/DeNghiMoLaiKeHoach.jsx` | [pages/ke-hoach/DeNghiMoLaiKeHoach.jsx](../FE/src/pages/ke-hoach/DeNghiMoLaiKeHoach.jsx) |
| `pages/thuky/DeXuatGoc.jsx` | [pages/ho-so/DeXuatGoc.jsx](../FE/src/pages/ho-so/DeXuatGoc.jsx) |
| `pages/thuky/DiemDanhThuKy.jsx` | [pages/diem-danh/TrangDiemDanh.jsx](../FE/src/pages/diem-danh/TrangDiemDanh.jsx) |
| `pages/thuky/DieuKienBatDau.jsx` | [pages/ho-so/DieuKienBatDau.jsx](../FE/src/pages/ho-so/DieuKienBatDau.jsx) |
| `pages/thuky/DoiChieuKeHoach.jsx` | [pages/ke-hoach/DoiChieuKeHoach.jsx](../FE/src/pages/ke-hoach/DoiChieuKeHoach.jsx) |
| `pages/thuky/DoiChieuKetLuan.jsx` | [pages/ket-luan/DoiChieuKetLuan.jsx](../FE/src/pages/ket-luan/DoiChieuKetLuan.jsx) |
| `pages/thuky/DoiChieuLichHop.jsx` | [pages/lich-hop/DoiChieuLichHop.jsx](../FE/src/pages/lich-hop/DoiChieuLichHop.jsx) |
| `pages/thuky/FormKeHoachThuKy.jsx` | [pages/ke-hoach/BieuMauKeHoach.jsx](../FE/src/pages/ke-hoach/BieuMauKeHoach.jsx) |
| `pages/thuky/GhiChuCuocHop.jsx` | [pages/ghi-chu/TrangSoThuKy.jsx](../FE/src/pages/ghi-chu/TrangSoThuKy.jsx) |
| `pages/thuky/HoSoDaTrinh.jsx` | [pages/ho-so/HoSoDaTrinh.jsx](../FE/src/pages/ho-so/HoSoDaTrinh.jsx) |
| `pages/thuky/KetLuanThuKy.jsx` | [pages/ket-luan/TrangKetLuan.jsx](../FE/src/pages/ket-luan/TrangKetLuan.jsx) |
| `pages/thuky/KhachNgoaiCuocHop.jsx` | [pages/loi-moi/KhachNgoaiCuocHop.jsx](../FE/src/pages/loi-moi/KhachNgoaiCuocHop.jsx) |
| `pages/thuky/KhongGianVanBan.jsx` | [pages/van-ban/KhongGianVanBan.jsx](../FE/src/pages/van-ban/KhongGianVanBan.jsx) |
| `pages/thuky/LichCuaHoSo.jsx` | [pages/lich-hop/LichCuaHoSo.jsx](../FE/src/pages/lich-hop/LichCuaHoSo.jsx) |
| `pages/thuky/LichHopThuKy.jsx` | [pages/lich-hop/TrangLichHop.jsx](../FE/src/pages/lich-hop/TrangLichHop.jsx) |
| `pages/thuky/LichSuKeHoach.jsx` | [pages/ke-hoach/LichSuKeHoach.jsx](../FE/src/pages/ke-hoach/LichSuKeHoach.jsx) |
| `pages/thuky/NhanTrangThaiDeXuat.jsx` | [pages/ho-so/NhanTrangThaiDeXuat.jsx](../FE/src/pages/ho-so/NhanTrangThaiDeXuat.jsx) |
| `pages/thuky/NoiDungPhanHoi.jsx` | [pages/ho-so/NoiDungPhanHoi.jsx](../FE/src/pages/ho-so/NoiDungPhanHoi.jsx) |
| `pages/thuky/TaiLieuKeHoachThuKy.jsx` | [pages/ke-hoach/TaiLieuKeHoach.jsx](../FE/src/pages/ke-hoach/TaiLieuKeHoach.jsx) |
| `pages/thuky/TaiLieuKetLuan.jsx` | [pages/ket-luan/TaiLieuKetLuan.jsx](../FE/src/pages/ket-luan/TaiLieuKetLuan.jsx) |
| `pages/thuky/TaiLieuTongQuanCuocHop.jsx` | [pages/ho-so/TaiLieuTongQuanCuocHop.jsx](../FE/src/pages/ho-so/TaiLieuTongQuanCuocHop.jsx) |
| `pages/thuky/TepThuMoiFields.jsx` | [pages/loi-moi/TruongTepThuMoi.jsx](../FE/src/pages/loi-moi/TruongTepThuMoi.jsx) |
| `pages/thuky/ThanhVienCuocHopThuKy.jsx` | [pages/loi-moi/ThanhVienCuocHop.jsx](../FE/src/pages/loi-moi/ThanhVienCuocHop.jsx) |
| `pages/thuky/ThaoTacKeHoach.jsx` | [pages/ke-hoach/ThaoTacKeHoach.jsx](../FE/src/pages/ke-hoach/ThaoTacKeHoach.jsx) |
| `pages/thuky/TheoDoiTyLeThamDu.jsx` | [pages/loi-moi/TheoDoiTyLeThamDu.jsx](../FE/src/pages/loi-moi/TheoDoiTyLeThamDu.jsx) |
| `pages/thuky/ThongTinCuocHop.jsx` | [pages/ho-so/ThongTinCuocHop.jsx](../FE/src/pages/ho-so/ThongTinCuocHop.jsx) |
| `pages/thuky/TienDoCuocHop.jsx` | [pages/ho-so/TienDoCuocHop.jsx](../FE/src/pages/ho-so/TienDoCuocHop.jsx) |
| `pages/thuky/TrangExcel.jsx` | [pages/van-ban/TrangExcel.jsx](../FE/src/pages/van-ban/TrangExcel.jsx) |
| `pages/thuky/TrangWord.jsx` | [pages/van-ban/TrangWord.jsx](../FE/src/pages/van-ban/TrangWord.jsx) |
| `pages/thuky/VanBanCuaHoSo.jsx` | [pages/van-ban/VanBanCuaHoSo.jsx](../FE/src/pages/van-ban/VanBanCuaHoSo.jsx) |
| `pages/thuky/XemTruocTepKeHoach.jsx` | [pages/ke-hoach/XemTruocTepKeHoach.jsx](../FE/src/pages/ke-hoach/XemTruocTepKeHoach.jsx) |
| `pages/thuky/thaoTacKeHoach/ChuyenLanhDaoAction.jsx` | [pages/ke-hoach/ChuyenLanhDaoThaoTac.jsx](../FE/src/pages/ke-hoach/ChuyenLanhDaoThaoTac.jsx) |
| `pages/thuky/thaoTacKeHoach/NutThaoTac.jsx` | [pages/ke-hoach/NutThaoTac.jsx](../FE/src/pages/ke-hoach/NutThaoTac.jsx) |
| `pages/thuky/thaoTacKeHoach/PheDuyetAction.jsx` | [pages/ke-hoach/PheDuyetThaoTac.jsx](../FE/src/pages/ke-hoach/PheDuyetThaoTac.jsx) |
| `pages/thuky/thaoTacKeHoach/TiepNhanAction.jsx` | [pages/ke-hoach/TiepNhanThaoTac.jsx](../FE/src/pages/ke-hoach/TiepNhanThaoTac.jsx) |
| `pages/thuky/thaoTacKeHoach/TiepNhanDeXuatAction.jsx` | [pages/ke-hoach/TiepNhanDeXuatThaoTac.jsx](../FE/src/pages/ke-hoach/TiepNhanDeXuatThaoTac.jsx) |
| `pages/thuky/thaoTacKeHoach/TraLaiAction.jsx` | [pages/ke-hoach/TraLaiThaoTac.jsx](../FE/src/pages/ke-hoach/TraLaiThaoTac.jsx) |
| `pages/thuky/thaoTacKeHoach/TuChoiAction.jsx` | [pages/ke-hoach/TuChoiThaoTac.jsx](../FE/src/pages/ke-hoach/TuChoiThaoTac.jsx) |

## Kiểm tra

Trong thư mục `FE`, chạy `npm run test:giao-dien`, `npm run test:route`, `npm run test:workflow`, `npm run test:realtime`, `npm run test:report`, `npm run test:ai`, `npm run lint` và `npm run build`. Kiểm tra thêm các thao tác với dữ liệu thật theo vai trò, đặc biệt là giữ nội dung đang nhập, cập nhật WebSocket, bỏ phiếu và xem trước A4.
