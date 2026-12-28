# eMeeting · Hướng dẫn đọc và sửa Frontend

Ứng dụng dùng React, Vite, Tailwind và Axios. Các đường dẫn bên dưới tính từ thư mục `FE/src`. Trong VS Code, nhấn **Ctrl + P** để tìm tên tệp, **Ctrl + Shift + F** để tìm tên hàm và **F12** để đi tới khai báo.

## Tìm đúng chỗ sửa giao diện bằng F12

1. Chạy `npm run dev` trong thư mục `FE`. Mở ứng dụng hoặc thêm `/xem-thu/` vào địa chỉ Vite để xem dữ liệu mẫu. Ví dụ [http://localhost:5173/xem-thu/](http://localhost:5173/xem-thu/).
2. Mở **F12 → Elements**, bấm **Ctrl + Shift + C** rồi chọn nút, ô nhập hoặc dòng cần chỉnh. Tìm thuộc tính `data-jsx` trên thẻ đang chọn.
3. Sao chép giá trị, ví dụ `FE/src/pages/ho-so/DanhSachHoSo.jsx:25:9`. Trong VS Code đang mở cả dự án, bấm **Ctrl + P**, dán rồi Enter. Hai số cuối là dòng và cột tính từ 1. Nếu chỉ mở thư mục FE, bỏ tiền tố `FE/`.
4. Sửa JSX, lưu và kiểm tra lại trên trình duyệt. Để tìm quy tắc CSS đang áp dụng, xem **Styles**. Chọn **Network → Fetch/XHR** khi cần xem dữ liệu API.

Thẻ do thư viện tạo như biểu tượng SVG có thể không có nhãn. Chọn phần tử cha gần nhất có `data-jsx`. Với nút dùng chung, nhãn trỏ đến nơi tạo nút. Xem tiếp phần tử cha để tìm trang sử dụng nút. Các hàng lặp trong cùng một bảng có thể trỏ đến cùng một dòng JSX.

Vite thêm nhãn vào thẻ HTML trong chế độ phát triển qua `scripts/vi-tri-jsx.mjs`. Không cần tự ghi số dòng khi sửa code. Bản build triển khai không kèm nhãn hoặc trang xem thử. Đường dẫn JSX không xác định nơi tải dữ liệu, kiểm tra quyền hay xử lý nghiệp vụ.

### Các phần có thể chỉnh độc lập

| Cần chỉnh | Tệp tính từ FE/src |
| --- | --- |
| Vị trí các khối trên Tổng quan | `pages/tong-quan/TrangTongQuan.jsx` |
| Hồ sơ gần đây, lịch sắp tới, văn bản sau họp | `pages/tong-quan/HoSoGanDay.jsx`, `LichSapToi.jsx`, `VanBanSauHop.jsx` |
| Mục và số lượng trên thanh trạng thái | `components/giao-dien/thongKeTrangThai.js` |
| Màu sắc và khoảng cách thanh trạng thái | `components/giao-dien/ThanhTrangThai.css` |
| Ô tìm kiếm, phạm vi, trạng thái và ngày | `pages/ho-so/DanhSachHoSo.jsx` |
| Cột và nút trong từng dòng hồ sơ | `pages/ho-so/BangDeXuatDuocGiao.jsx` |
| Cách xếp từng hồ sơ trên điện thoại | `components/giao-dien/BangHoSo.css` |
| Tiêu đề và thanh điều hướng phòng họp | `pages/phong-hop/DauTrangPhongHop.jsx`, `DieuHuongPhongHop.jsx` |
| Danh sách tab và điều kiện hiển thị | `pages/phong-hop/mucPhongHop.js` |

Trang xem thử dùng các component của ứng dụng với dữ liệu trong `FE/xem-thu/duLieu.js`. Có thể lọc, tìm kiếm, chuyển sang danh sách trống và chuyển tab. Phòng họp mẫu chỉ mô phỏng phần đầu trang và thanh điều hướng. Các thao tác mở hồ sơ và soạn văn bản chỉ hiện thông báo tại chỗ. Muốn kiểm tra phân quyền hoặc lưu dữ liệu, hãy dùng ứng dụng chính với backend.

## Chạy và kiểm tra

Mở terminal trong thư mục `FE`. Dùng `npm ci` để cài theo tệp khóa, sau đó chạy `npm run dev`. Vite chuyển tiếp `/api` và `/ws` đến Backend ở cổng 8080 theo `vite.config.js`.

| Lệnh | Phạm vi |
| --- | --- |
| `npm test` | Tất cả kiểm thử Node được tự động phát hiện |
| `npm run test:bo-cuc` | Render React với dữ liệu giả lập, kiểm tra lịch, quyền, điều hướng và lời chào |
| `npm run test:workflow` | Một số quy tắc nghiệp vụ về lịch, đề xuất, điều hành và kết thúc |
| `npm run test:route` | Điều hướng theo URL |
| `npm run test:realtime` | Cơ chế đồng bộ dữ liệu |
| `npm run lint` | Phát hiện lỗi và cảnh báo tĩnh |
| `npm run build` | Tạo bản triển khai trong `dist` |

## Tìm đúng nơi cần sửa

| Thao tác | Màn hình hoặc thành phần | Hàm hoặc tệp xử lý |
| --- | --- | --- |
| Đổi menu và đường dẫn | `layouts/KhongGianLamViec.jsx` | `layouts/menuKhongGianLamViec.js`, `layouts/dieuHuongUrl.js` |
| Mở hồ sơ từ thông báo | `components/HopThongBao.jsx` | `layouts/useMoThongBao.js` |
| Tạo, sao chép và gửi đề xuất | `pages/de-xuat/TrangDeXuatCuaToi.jsx` | `useDeXuatCuaToi.js`, `useGuiBanNhap.js`, `mauDeXuat.js` |
| Đổi quyền hiển thị tab hồ sơ | `pages/ho-so/TrangChiTietHoSo.jsx` | `useChiTietHoSo.js` lọc `TABS` và xác định `duocBatDau` |
| Đổi cách trình kế hoạch | `pages/ke-hoach/TaiLieuKeHoach.jsx` | `useLichTrinhKeHoach.js`, `useTaiLieuKeHoach.js`, `api/keHoachApi.js` |
| Sửa lịch ngày, tuần hoặc bộ lọc | `lich-hop/LichCuocHop.jsx` | `LuoiLich.jsx`, `BoLocLich.jsx`, `lichHopHienThi.js` |
| Đề nghị dời lịch và theo dõi phản hồi | `pages/lich-hop/LichCuaHoSo.jsx` | `FormDoiLich.jsx`, `ChoPhanHoiLich.jsx`, `EmailDoiLich.jsx` |
| Mời và mời lại thành viên | `pages/loi-moi/ThanhVienCuocHop.jsx` | `useTaiThanhVien.js`, `useGuiLaiLoiMoi.js` |
| Mời khách và chia sẻ tài liệu | `pages/loi-moi/KhachNgoaiCuocHop.jsx` | `useXuLyKhach.js`, `ChiaSeVoiKhach.jsx` |
| Điểm danh | `pages/diem-danh/TrangDiemDanh.jsx` | `BangDiemDanh.jsx`, `pages/tham-du/dieuHanh.js` |
| Bắt đầu hoặc kết thúc | `pages/ho-so/DieuKienBatDau.jsx`, `pages/phong-hop/TrangPhongCuocHop.jsx` | `pages/ho-so/useKetThucHoSo.js`, `pages/phong-hop/useKiemTraKetThuc.js`, `api/dieuHanhApi.js` |
| Bỏ phiếu biểu quyết | `pages/bieu-quyet/TrangThamGiaBieuQuyet.jsx` | `PhieuDangMo.jsx`, `api/bieuQuyetApi.js` |
| Đề cử và bầu chọn | `pages/bau-chon/BauChonCuocHop.jsx` | `DeCuMo.jsx`, `VongBau.jsx`, `dieuKienBauChon.js`, `useBauChon.js` |
| Ghi chú trực tiếp | `pages/ghi-chu/TrangSoThuKy.jsx` | `BieuMauGhiChu.jsx`, `CongCuSoThuKy.jsx` |
| Ghi âm, phiên âm và chèn ghi chú | `features/ghi-chu/AiHoSoPanel.jsx` | `BuocGhiAm.jsx`, `BuocPhienAm.jsx`, `KetQuaPhienAm.jsx`, `ChenGhiChuAI.jsx` |
| Lưu biên bản, nhập Word và trình duyệt | `pages/bien-ban/TrangBienBan.jsx` | `useSoanBienBan.js`, `useNhapXuatWord.js`, `useTrinhDuyetBienBan.js` |
| Soạn và lưu kết luận | `pages/ket-luan/TrangKetLuan.jsx` | `BieuMauKetLuan.jsx`, `useLuuKetLuan.js` |
| Thay đổi biểu mẫu quản trị | `pages/quan-tri/TrangDanhMucQuanTri.jsx` | `NganSuaDanhMuc.jsx`, `TruongDanhMuc.jsx` |

## Ba luồng nên tự chạy khi ôn phản biện

### 1. Vì sao thành viên chưa thể bỏ phiếu?

1. Trong `VongBau.jsx`, đặt breakpoint tại `coTheBoPhieu`. Kiểm tra trạng thái mở, quyền của thành viên, chế độ chỉ xem và việc đã gửi phiếu.
2. Mở `dieuKienBauChon.js` để xem `kiemTraPhieuHopLe`. Với giới hạn 2, chọn 1 người hợp lệ nếu kiểu là `MAX_N`. Kiểu `EXACT_N` cần chọn đủ 2 người.
3. Khi xác nhận, `PhieuBauChon.jsx` gửi danh sách ID cho `guiYeuCauBauChon` trong `useBauChon.js`. Hàm `goiBauChon` ở `api/nghiepVuCuocHopApi.js` ghép đường dẫn.
4. Trong DevTools, mở Network và tìm yêu cầu `POST /api/cuoc-hop/{cuocHopId}/bau-chon/vong/{vongBauId}/phieu`. Kiểm tra trường `ungVienIds`. Sau khi gửi thành công, hook tăng `lanTai` để lấy lại dữ liệu.
5. Kiểm tra nhanh bằng `node --test src/pages/bau-chon/dieuKienBauChon.test.js`. Backend vẫn quyết định tính hợp lệ và quyền bỏ phiếu.

### 2. Vì sao đã lưu biên bản nhưng chưa trình được?

Trong `useSoanBienBan.js`, `xuLyLuu` phân biệt nút lưu và nút lưu kèm trình. Sau khi lưu, hàm chuyển ID của bản vừa lưu cho `trinhBanDaLuu` trong `useTrinhDuyetBienBan.js`. Hàm này gọi `doiChieuBienBan`. Nếu `duocTrinh` là false, giao diện hiển thị lý do và bản đã lưu vẫn được giữ. Khi kiểm tra lỗi, xem lần lượt phản hồi lưu, đối chiếu và trình trong Network.

### 3. Khi nào nên tải lại dữ liệu?

`services/useDongBoDuLieu.js` cung cấp phiên đồng bộ. Ví dụ trong `useBauChon.js`, dữ liệu được tải khi đổi cuộc họp, token, phiên đồng bộ hoặc sau một thao tác thành công. Hàm dọn dẹp hủy yêu cầu cũ bằng `AbortController`. Thử chuyển nhanh giữa hai cuộc họp và kiểm tra phản hồi đến muộn không ghi đè dữ liệu đang xem.

## Quy ước khi bổ sung tính năng

- Đặt màn hình, component, hook và hàm nghiệp vụ cùng thư mục chức năng. Đặt tên hook bắt đầu bằng `use`. Chỉ đưa thành phần dùng chung sang `components` hoặc `services`.
- Dùng tên mô tả trạng thái, chẳng hạn `dangGui`, `setDangGui`, `daBoPhieu`. Đặt điều kiện có nhiều nhánh trong hàm có tên và kiểm thử riêng.
- Dùng `api/apiClient.js` cho Axios. Chọn module theo chức năng trong `api`. Tệp `cuocHopApi.js` giữ các export cũ để tương thích.
- Thư mục `pages/thu-ky` chứa tiện ích dành cho thư ký. `pages/tham-du` chứa quy tắc tham dự. `lich-hop` chứa thành phần lịch dùng lại, còn `pages/lich-hop` chứa nghiệp vụ lịch của hồ sơ.
- Khi sửa quyền hoặc trạng thái, thử cả vai trò được phép và bị giới hạn. Với cập nhật realtime, mở hai phiên đăng nhập để kiểm tra dữ liệu và bản nháp khi chuyển tab.
