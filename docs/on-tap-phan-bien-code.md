# Ôn tập và tra cứu mã nguồn khi phản biện eMeeting

Phạm vi: đối chiếu mã frontend, một số Controller/Service/Repository trọng tâm và file SQL trên nhánh `refactor/chuan-hoa-ui-ux`. Đây là bản hướng dẫn đọc code, không phải kết luận kiểm thử tích hợp hoặc kiểm toán an toàn thông tin. Không thay đổi nghiệp vụ để phục vụ việc ôn tập.

## 1. Cách tìm đúng đoạn code

1. Tìm trang theo [bảng URL và tên file giao diện](tra-cuu-giao-dien-frontend.md).
2. Tìm chữ trên màn hình bằng Ctrl+Shift+F trong VS Code, giới hạn `FE/src`.
3. Tìm sự kiện `onClick`, `onSubmit` và lần theo hàm xử lý bằng F12 (Go to Definition).
4. Mở hàm trong thư mục `api`, xác định HTTP method và URL. Dùng tab Network của trình duyệt để xem yêu cầu thật.
5. Tìm URL tương ứng với `@RequestMapping` + `@GetMapping`, `@PostMapping`, `@PutMapping` trong Controller. Đọc Service được gọi; sau đó Repository, Entity hoặc SQL.
6. Giải thích việc kiểm tra quyền/trạng thái ở máy chủ, không chỉ cách ẩn nút trên giao diện.

Cấu trúc: `FE/src/pages` (màn hình), `components/giao-dien` (thành phần dùng chung), `api` (HTTP), `services` (đồng bộ và tiện ích). Backend ở `BE/src/main/java/com/example/demo`: Controller nhận yêu cầu, DTO chuyển dữ liệu, Service điều phối nghiệp vụ, Repository truy cập dữ liệu, Entity ánh xạ bảng. Các đường dẫn trong bảng dưới đây tính từ hai thư mục gốc đó; tên Java được ghi kèm package tương đối.

## 2. Bảng tra cứu luồng chức năng

Cột Repository/bảng là điểm đọc dữ liệu chính, không phải danh sách mọi bảng bị tác động. Các API là ví dụ thật từ Controller, không phải toàn bộ endpoint.

| Chức năng | Frontend: trang và API | Backend: Controller, Service | Repository / bảng trọng tâm |
| --- | --- | --- | --- |
| Đăng nhập | `pages/dang-nhap/TrangDangNhap.jsx`, `App.jsx`, `api/authApi.js` | `controller/AuthController.java` (POST /api/auth/login), `service/AuthService.java`, `security/JwtAuthenticationFilter.java` | `NguoiDungRepository`, `NguoiDungVaiTroRepository`; nguoi_dung, nguoi_dung_vai_tro, vai_tro |
| Đề xuất và tiếp nhận | `pages/de-xuat/TrangDeXuatCuaToi.jsx`, `pages/ho-so/TrangChiTietHoSo.jsx`, `api/cuocHopApi.js` | `CuocHopController` (POST /api/cuoc-hop/{id}/tiep-nhan), `DeXuatCuocHopService` | `CuocHopRepository`; de_xuat_cuoc_hop, cuoc_hop, thanh_phan_de_xuat |
| Kế hoạch và phê duyệt | `pages/ke-hoach/BieuMauKeHoach.jsx`, `pages/ho-so/KeHoachHoSo.jsx`, `api/cuocHopApi.js` | `CuocHopController`, `QuyTrinhKeHoachController` (POST /api/quy-trinh-ke-hoach/{id}/trinh), `QuyTrinhKeHoachService`, `PheDuyetKeHoachService` | cuoc_hop, yeu_cau_phe_duyet, lich_su_phe_duyet |
| Bố trí lịch và phòng | `pages/lich-hop/LichCuaHoSo.jsx`, `api/cuocHopApi.js` | `LichHopController` (GET /api/lich-hop/cuoc-hop/{id}/goi-y), `LichHopService`, `DeXuatLichHopService`, `BoXepHangLichHop` | `GoiYLichHopRepository`, `LichHopRepository`, `PhongHopRepository`; lich_hop, phong_hop |
| Dời lịch và phòng bảo trì | `pages/doi-lich/TrangPhanHoiDoiLich.jsx`, `pages/lich-hop/LichCuaHoSo.jsx`, `api/nghiepVuCuocHopApi.js` | `LichHopController` (POST /api/lich-hop/{id}/doi-lich), `LichHopService`, `PhongHopController`, `PhongHopService`, `ThongBaoSuCoPhongHopService` | `LichHopRepository`; lich_hop, phong_hop, phan_hoi_doi_lich |
| Mời và phản hồi | `pages/loi-moi/ThanhVienCuocHop.jsx`, `pages/loi-moi/TrangPhanHoiLoiMoi.jsx`, `api/thanhVienCuocHopApi.js` | `ThanhVienCuocHopController` (PUT /api/cuoc-hop/{id}/thanh-vien/phan-hoi), `ThanhVienCuocHopService` | `ThanhVienCuocHopRepository`; thanh_vien_cuoc_hop |
| Điểm danh và bắt đầu | `pages/diem-danh/TrangDiemDanh.jsx`, `pages/ho-so/DieuKienBatDau.jsx`, `api/cuocHopApi.js` | `CuocHopController` (POST /api/cuoc-hop/{id}/bat-dau), `CuocHopService.batDauCuocHop`, `DieuKienBatDauService`, `ThaoTacCuocHop` | `CuocHopRepository`, `ThanhVienCuocHopRepository`, `KhachMoiCuocHopRepository`; cuoc_hop, thanh_vien_cuoc_hop, khach_moi_cuoc_hop |
| Ghi chú thư ký | `pages/ghi-chu/TrangSoThuKy.jsx`, `features/ghi-chu/useGhiChuCuocHop.js`, `api/ghiChuCuocHopApi.js` | `GhiChuCuocHopController`, `GhiChuCuocHopService` | `GhiChuCuocHopRepository`; ghi_chu_cuoc_hop |
| Biểu quyết | `pages/bieu-quyet/TrangTaoBieuQuyet.jsx`, `pages/bieu-quyet/TrangThamGiaBieuQuyet.jsx`, `api/bieuQuyetApi.js` | `BieuQuyetController` (POST /api/cuoc-hop/{id}/bieu-quyet/{bieuQuyetId}/phieu), `BieuQuyetService` | `BieuQuyetRepository`, `PhieuBieuQuyetRepository`, `LuaChonBieuQuyetRepository`; bieu_quyet, phieu_bieu_quyet, lua_chon_bieu_quyet, thanh_vien_bieu_quyet |
| Bầu chọn | `pages/bau-chon/BauChonCuocHop.jsx`, `pages/bau-chon/PhieuBauChon.jsx`, `api/nghiepVuCuocHopApi.js` (goiBauChon) | `BauChonController` (POST /api/cuoc-hop/{id}/bau-chon/vong/{vongId}/phieu), `BauChonService`, `PhieuBauChonService`, `QuyTacTongHopBauChon` | `BauChonRepository`, `VongBauChonRepository`, `PhieuBauChonRepository`; cuoc_bau, vong_bau, phieu_bau, lua_chon_phieu_bau |
| Kết thúc | `pages/phong-hop/TrangPhongCuocHop.jsx`, `pages/phong-hop/BangKiemTraKetThuc.jsx`, `api/cuocHopApi.js` | `CuocHopController` (POST /api/cuoc-hop/{id}/ket-thuc), `CuocHopService.ketThucCuocHop`, `QuyTacKetThucCuocHop` | `CuocHopRepository`, `BieuQuyetRepository`; cuoc_hop, bieu_quyet, vong_bau |
| Biên bản | `pages/bien-ban/TrangBienBan.jsx`, `api/bienBanApi.js` | `BienBanController` (POST /api/bien-ban/{id}/trinh-duyet), `BienBanService`, `QuyTrinhBienBanService` | `BienBanCuocHopRepository`, `PhienBanBienBanRepository`; bien_ban_cuoc_hop, phien_ban_bien_ban |
| Kết luận và phát hành | `pages/ket-luan/TrangKetLuan.jsx`, `pages/van-ban/TrangVanBanDaPhatHanh.jsx`, `api/ketLuanCuocHopApi.js` | `KetLuanCuocHopController` (POST /api/cuoc-hop/{id}/ket-luan/phat-hanh), `KetLuanCuocHopService`, `VanBanSauPhatHanhController`, `PhatHanhKemTepController` | `KetLuanCuocHopRepository`, `KetLuanCuocHopJdbcRepository`; ket_luan_cuoc_hop, tai_lieu_cuoc_hop |
| Khách ngoài | `pages/khach/TrangCongKhach.jsx`, `pages/khach/TrangPhongKhach.jsx`, `api/phongKhach.js` | `LoiMoiKhachController` (POST /api/loi-moi-khach/dang-nhap), `PhongKhachController`, `TaiKhoanKhachService`, `PhongKhachService` | `TaiKhoanKhachRepository`, `KhachNgoaiCuocHopRepository`; khach_moi, khach_moi_cuoc_hop, quyen_tai_lieu_khach và migration cổng khách |
| AI hỗ trợ | `features/ghi-chu/AiHoSoPanel.jsx`, `api/aiApi.js` | `ai/controller/AiCuocHopController.java`, `ai/service/AiGhiAmCuocHopService.java`, `ai/service/AiSoanThaoBienBanService.java` | `AiSoanThaoBienBanRepository`; ket_qua_xu_ly_ai và migration AI |

## 3. Ba luồng nên tập giải thích sâu

### Gợi ý lịch

`LichHopController` gọi `LichHopService.goiYLich`. Đọc `GoiYLichHopRepository`: SQL lấy người dự kiến (kể cả chủ trì, thư ký), đếm khách, truy vấn lịch bận và lịch phòng xác nhận. Đọc `BoXepHangLichHop.xep`: thời lượng hợp lệ 15–480 phút; duyệt 5 ngày lịch, từ 08:00 đến 17:00, bước 30 phút; loại giờ bắt đầu không nằm sau hiện tại. Đếm số người bận khác nhau; với họp trực tiếp chọn phòng đủ sức chứa, không trùng lịch (ưu tiên phòng nhỏ hơn, rồi ID). Xếp theo số người bận tăng dần, sau đó theo giờ bắt đầu; lấy tối đa 10 gợi ý. Họp trực tuyến không yêu cầu phòng. Đây là thuật toán quy tắc/xếp hạng, không phải AI. Gợi ý chỉ là dữ liệu tại thời điểm truy vấn, không bảo đảm lịch còn trống lúc lưu hoặc duyệt. Điều kiện giao nhau: a < d và c < b, cho phép hai khoảng liền kề.

### Bắt đầu và kết thúc

Tại `CuocHopService.batDauCuocHop`: giao dịch READ_COMMITTED, kiểm tra tài khoản hoạt động, khóa cuộc họp, kiểm tra quyền điều hành, gọi `DieuKienBatDauService.kiemTraBatDau`, đổi trạng thái bằng `ThaoTacCuocHop`, thông báo và realtime. Đọc [quy tắc điểm danh và tỷ lệ](dieu-kien-bat-dau-cuoc-hop.md). Thử thiếu lịch xác nhận, phòng bảo trì, thiếu quyền, thiếu tỷ lệ hoặc đang chờ dời lịch. Với chế độ demo, kiểm tra cấu hình thực tế, không khẳng định mọi điều kiện thời gian bị bỏ qua. Khi kết thúc, đọc `CuocHopService.ketThucCuocHop` và `QuyTacKetThucCuocHop`: lượt còn NHAP, DANG_MO, CHO_PHAN_DINH cần xử lý; không tự coi lượt phân định chưa xong là kết quả hợp lệ.

### Phòng họp gặp sự cố

Đọc [quy tắc xử lý phòng](xu-ly-su-co-phong-hop.md), sau đó mở `PhongHopService`, `ThongBaoSuCoPhongHopService`, `LichHopService`, `ThaoTacLichHop`. Tình huống: phòng A bảo trì sau khi lịch được xác nhận; tạo đề nghị chuyển phòng B; chỉ thay thế lịch cũ khi chốt thành công. Khi phòng A phục hồi trước hạn, hệ thống không tự chốt lịch mới hoặc tự hồi sinh lịch đã hủy/hết giờ. Phải kiểm tra lại điều kiện và quyền trước khi giữ lịch cũ. Demo cùng các tài khoản thử nghiệm, không gửi email cho người thật.

## 4. Câu hỏi và thực hành phản biện

- Vì sao dùng Vite? Đọc `FE/vite.config.js`: plugin React/Tailwind, proxy /api và /ws sang local backend. Vite chạy/build dự án, không quyết định kiểu dáng.
- API dùng thư viện gì? Đọc `api/apiClient.js`: HTTP sử dụng Axios thuần tập trung, gắn Authorization Bearer theo token truyền vào bằng request interceptor; các API dùng get/post/put/delete/request và response.data, xử lý lỗi tại response interceptor.
- Login lưu ở đâu? Đọc `App.jsx`: sessionStorage. Đọc `SecurityConfig` và `JwtAuthenticationFilter`; kiểm tra phân quyền nghiệp vụ tại Service, không tin vào menu frontend.
- Realtime cập nhật thế nào? Đọc `services/useKetNoiHoSo.js`, `services/dongBoDuLieu.js`, `config/WebSocketConfig.java`, `security/XacThucWebSocket.java`. Kiểm tra kết nối bằng hai tài khoản và tải lại dữ liệu sau sự kiện; không gọi đây là đồng chỉnh sửa văn bản ký tự theo ký tự.
- Sửa màu nút toàn hệ thống: chỉnh `components/giao-dien/quyChuanGiaoDien.js` và kiểm tra `NutBam.jsx`; sửa một màn hình thì ưu tiên class riêng của màn hình, không phá quy chuẩn chung.
- Tìm nguyên nhân 403 và 409: xem Network, đọc thông báo máy chủ và điều kiện quyền/trạng thái trong Service, không xóa validation để làm cho demo chạy.
- Giải thích cách tránh bỏ phiếu trái quyền hoặc bỏ phiếu lặp: đọc `BieuQuyetService`, `PhieuBauChonService`, khóa/giao dịch/Ràng buộc DB thực tế; thử bằng người không đủ điều kiện, phiếu gửi lại hoặc khi phiên đã đóng.
- Giải thích biên bản/kết luận: dữ liệu nháp, phiên bản, duyệt, phát hành và thu hồi; kiểm tra khác biệt giữa tệp chính thức và dữ liệu soạn thảo. AI chỉ hỗ trợ, người có quyền chịu trách nhiệm duyệt.

## 5. Kết quả rà soát và các việc còn lại

| Ưu tiên | Nhận xét từ mã nguồn | Việc cần thực hiện trước phản biện |
| --- | --- | --- |
| Cao | Frontend sử dụng Axios instance dùng chung; không tự đọc JWT từ storage để tránh lẫn phiên khách. | Ôn Axios Client, cấu hình headers, cách giữ mã lỗi và tải tệp. |
| Cao | Vite proxy dùng localhost:8080; HTTP CORS mặc định trong SecurityConfig chỉ cho localhost:5173, WebSocket có cấu hình origins riêng. | Thử cấu hình demo đa thiết bị qua URL đúng; không mở CORS bừa bãi. |
| Cao | Cổng khách và WebSocket có một số endpoint được permitAll tại HTTP filter. | Ôn xác thực tầng nghiệp vụ/token khách/STOMP; kiểm thử từ chối token hết hạn/thu hồi và truy cập nhầm cuộc họp. Không suy ra endpoint công khai là không có xác thực. |
| Cao | File SQL gốc và nhiều migration cùng tồn tại. | Xác minh bảng và migration trên MySQL đang chạy; chuẩn bị dữ liệu test sạch, không dùng tài khoản hoặc dữ liệu thật để demo. |
| Vừa | Một số trang lớn: TrangBienBan.jsx (779 dòng), TrangChiTietHoSo.jsx (719), TrangDeXuatCuaToi.jsx (593), LichCuaHoSo.jsx (507), đo sau khi bỏ tiện ích nhận diện. | Ôn các hàm chính trước; chỉ tách thêm khi có thời gian kiểm thử tương tác, giữ state, phân quyền và dữ liệu. |
| Vừa | Build frontend còn cảnh báo bundle lớn, nhất là thư viện tài liệu/PDF. | Không tối ưu vội ngay trước phản biện; xác minh xem trước A4, PDF và Word. |
| Vừa | Tài liệu đề cập nhiều trường hợp dời phòng, tỷ lệ hiện diện, khách và AI. | Chạy các kịch bản trên dữ liệu MySQL thử nghiệm. Chuẩn bị phương án khi email hoặc Gemini không khả dụng. |

Kiểm thử tự động frontend: tại thời điểm cập nhật, 124/124 test Node thành công, 9/9 test giao diện thành công, lint thư mục src và build thành công. Bổ sung ba test cho Axios (HTTP thật qua máy chủ thử nghiệm cục bộ và loading/đồng bộ). Chưa chạy Backend/DB thật ở lượt này; không suy diễn kết quả frontend thành đảm bảo toàn bộ nghiệp vụ.

Lệnh kiểm tra tại FE: `npm run test:giao-dien`, `node --test`, `npm run lint -- src`, `npm run build`. Backend dùng Maven wrapper của dự án: tại BE chạy `mvnw.cmd test` (Windows, PowerShell: `./mvnw.cmd test`).
