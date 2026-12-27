# eMeeting · Hướng dẫn đọc và sửa Frontend

Ứng dụng dùng React, Vite, Tailwind và Axios. Các đường dẫn bên dưới tính từ thư mục `FE/src`. Trong VS Code, nhấn **Ctrl + P** để tìm tên tệp, **Ctrl + Shift + F** để tìm tên hàm và **F12** để đi tới khai báo.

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
