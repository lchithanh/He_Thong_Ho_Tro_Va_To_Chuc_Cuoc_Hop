# Tổng quan các luồng Backend (BE)

Tài liệu này mô tả các luồng chính được triển khai trong backend hiện tại, tập trung vào server, bảo mật, nghiệp vụ cuộc họp, các tiến trình nền và realtime.

## 1. Tổng quan server

- Công nghệ: Spring Boot 4.1.1, Java 25, Maven.
- Server HTTP mặc định chạy ở cổng `8080`.
- Cơ sở dữ liệu MySQL: `quan_ly_cuoc_hop_v2`.
- JPA/Hibernate không tự tạo hoặc cập nhật bảng (`ddl-auto=none`); cấu trúc dữ liệu được quản lý bằng các migration SQL.
- Các lớp được chia thành:
  - `controller`: REST API và các điểm vào của ứng dụng.
  - `service`: nghiệp vụ, phân quyền theo nghiệp vụ và điều phối luồng.
  - `repository`: truy cập dữ liệu qua JPA.
  - Một số truy vấn tổng hợp dùng `JdbcClient`.
  - `entity`: mô hình dữ liệu; `dto`: request/response.
- Kích thước upload mặc định: tối đa 10 MB mỗi file và 12 MB mỗi request.
- Tệp upload nằm dưới thư mục `BE/uploads/`.
- Ứng dụng bật scheduling bằng `@EnableScheduling`.

Điểm vào ứng dụng: [`BE/src/main/java/com/example/demo/BeApplication.java`](BE/src/main/java/com/example/demo/BeApplication.java).

Cấu hình server và database: [`BE/src/main/resources/application.properties`](BE/src/main/resources/application.properties).

## 2. Luồng HTTP và bảo mật

### Đăng nhập

API chính:

- `POST /api/auth/login`
- `GET /api/auth/me`

Luồng đăng nhập:

1. Người dùng gửi tên đăng nhập hoặc email cùng mật khẩu.
2. Server tìm tài khoản, kiểm tra trạng thái hoạt động và so khớp mật khẩu BCrypt.
3. Server kiểm tra tài khoản đã được gán vai trò.
4. Server tạo JWT chứa username và role; response có thông tin người dùng, vai trò, phòng ban và thông tin phân công thư ký nếu có.
5. `/api/auth/me` đọc danh tính từ JWT và trả lại thông tin người dùng hiện tại, không tạo token mới.

Các lớp liên quan:

- [`AuthController`](BE/src/main/java/com/example/demo/controller/AuthController.java)
- [`AuthService`](BE/src/main/java/com/example/demo/service/AuthService.java)
- [`JwtService`](BE/src/main/java/com/example/demo/security/JwtService.java)
- [`JwtAuthenticationFilter`](BE/src/main/java/com/example/demo/security/JwtAuthenticationFilter.java)

### Kiểm soát truy cập

Trong [`SecurityConfig`](BE/src/main/java/com/example/demo/config/SecurityConfig.java):

- `/api/auth/**` được cho phép truy cập không cần xác thực.
- Một số API thư mời khách được cho phép công khai theo method/path.
- `/api/admin/**` yêu cầu role `ADMIN`.
- `/api/lich-hop/**` yêu cầu đăng nhập.
- Các request còn lại mặc định yêu cầu đăng nhập.
- HTTP dùng JWT bearer token, session stateless, CSRF tắt.
- CORS HTTP mặc định cho phép `http://localhost:5173`.
- Khi chưa xác thực, server trả HTTP `401`.

ID người dùng thực hiện nghiệp vụ thường được lấy từ `Authentication`/JWT thông qua `NguoiDungHienTaiService`, không tin ID người dùng do client tự gửi trong body.

## 3. Luồng đề xuất cuộc họp

Controller chính: [`CuocHopController`](BE/src/main/java/com/example/demo/controller/CuocHopController.java).

1. Người đề xuất lấy danh mục đề xuất, phòng ban chủ trì và danh sách thư ký có thể chọn.
2. Tạo đề xuất dạng JSON hoặc multipart có tệp đính kèm.
3. Có thể lưu bản nháp, cập nhật hoặc xóa bản nháp.
4. Khi gửi đề xuất, hồ sơ chuyển sang trạng thái chờ thư ký tiếp nhận.
5. Thư ký tiếp nhận hồ sơ; cuộc họp chuyển sang giai đoạn chuẩn bị kế hoạch.
6. Người dùng có quyền xem danh sách, chi tiết và nội dung gốc của đề xuất.

Các trạng thái tiêu biểu gồm `NHAP`, `CHO_TIEP_NHAN`, `DANG_CHUAN_BI`, `DA_DUYET`, `DA_HUY` và `TU_CHOI`.

Nghiệp vụ chính nằm trong `DeXuatCuocHopService`, `DanhMucDeXuatService`, `CuocHopService` và các service tài liệu liên quan.

## 4. Lập kế hoạch và duyệt

Controllers chính:

- [`CuocHopController`](BE/src/main/java/com/example/demo/controller/CuocHopController.java)
- [`QuyTrinhKeHoachController`](BE/src/main/java/com/example/demo/controller/QuyTrinhKeHoachController.java)

Luồng phổ biến:

1. Thư ký cập nhật kế hoạch cuộc họp, gồm nội dung, thời gian, phòng, người tham dự và tài liệu.
2. Trình kế hoạch để phê duyệt.
3. Người duyệt xem danh sách hồ sơ chờ duyệt và chi tiết lần trình.
4. Người duyệt có thể phê duyệt, trả lại để chỉnh sửa hoặc từ chối.
5. Nếu quy trình yêu cầu, hồ sơ được thư ký chuyển tiếp lên cấp trên; thư ký lãnh đạo có thể tiếp nhận hoặc từ chối tiếp nhận.
6. Khi hoàn tất phê duyệt, lịch phù hợp được xác nhận.
7. Lịch sử các lần trình và phê duyệt được lưu để tra cứu.

Các luồng bổ sung gồm gửi hồ sơ lên cấp trên, trình lãnh đạo, đề xuất lại lịch, trình lại lịch sau khi hủy và mở lại hồ sơ để bổ sung khách ngoài.

Service liên quan: `QuyTrinhKeHoachService`, `PheDuyetKeHoachService`, `QuyTacDuyetKeHoach`, `ChuyenCapPheDuyetService`, `LichSuPheDuyetService` và `HoSoPheDuyetKeHoachService`.

## 5. Lịch họp và dời lịch

Controller: [`LichHopController`](BE/src/main/java/com/example/demo/controller/LichHopController.java).

Luồng lịch:

1. Tạo hoặc cập nhật lịch họp.
2. Xem lịch theo cuộc họp, lịch cá nhân hoặc chi tiết calendar.
3. Tra cứu phòng họp khả dụng, lịch bận của phòng và gợi ý thời gian.
4. Lịch có thể được xác nhận, từ chối, trả lại hoặc hủy.
5. Lịch mới có thể thay thế lịch cũ.

Luồng dời lịch:

1. Người có quyền gửi đề nghị dời lịch.
2. Thành viên liên quan xem đề nghị và phản hồi đồng ý/từ chối.
3. Server theo dõi tiến độ phản hồi, nhật ký và tình trạng gửi email.
4. Có thể gửi lại email thông báo dời lịch.
5. Yêu cầu hết hạn được scheduler tự xử lý; nếu không thể chốt lịch mới, nghiệp vụ xử lý theo quy tắc giữ lịch cũ.

Service chính: `LichHopService`, `DeXuatLichHopService`, `PhanHoiDoiLichService`, `NhatKyDoiLichService`, `XacNhanLichHopService` và `TuDongXuLyDoiLich`.

## 6. Thành viên, lời mời và khách ngoài

### Thành viên nội bộ

Controller: [`ThanhVienCuocHopController`](BE/src/main/java/com/example/demo/controller/ThanhVienCuocHopController.java).

- Thêm một hoặc nhiều thành viên.
- Xem thành viên và người có thể được mời.
- Gửi lại email lời mời hoặc thu hồi lời mời.
- Thành viên phản hồi lời mời hoặc xác nhận tham gia.
- Xem các cuộc họp đang diễn ra của mình.
- Điểm danh và ghi nhận thành viên rời sớm.

### Khách ngoài

Các API lời mời công khai chính:

- `GET /api/loi-moi-khach`
- `GET /api/loi-moi-khach/giay-moi`
- `GET /api/loi-moi-khach/tai-lieu/{taiLieuId}`
- `POST /api/loi-moi-khach/phan-hoi`

Các API khách theo cuộc họp nằm trong [`KhachNgoaiCuocHopController`](BE/src/main/java/com/example/demo/controller/KhachNgoaiCuocHopController.java):

- Xem danh sách khách.
- Mời khách hoặc thu hồi lời mời.
- Tải tài liệu và chia sẻ/bỏ chia sẻ tài liệu cho khách.
- Điểm danh khách.

## 7. Diễn tiến cuộc họp

Các điểm vào chính nằm trong `CuocHopController`:

1. Kiểm tra điều kiện bắt đầu.
2. Điểm danh khách nếu cần.
3. Bắt đầu cuộc họp; có thể cung cấp lý do ngoại lệ.
4. Trong cuộc họp, người dùng có thể ghi chú, quản lý biểu quyết và cập nhật hồ sơ liên quan.
5. Server cung cấp kiểm tra các phiên biểu quyết cần đóng và điều kiện kết thúc.
6. Kết thúc cuộc họp.

Service liên quan gồm `CuocHopService`, `DieuKienBatDauService`, `DiemDanhCuocHopService` và `HuyCuocHopService`.

## 8. Ghi chú cuộc họp

Controller: [`GhiChuCuocHopController`](BE/src/main/java/com/example/demo/controller/GhiChuCuocHopController.java).

- Xem, tạo, sửa và xóa ghi chú.
- Thao tác xóa có dùng thông tin phiên bản.
- Tạo dữ liệu bản nháp biên bản từ ghi chú cuộc họp.

Service: `GhiChuCuocHopService`.

## 9. Biểu quyết và bầu chọn

### Biểu quyết

Controller: [`BieuQuyetController`](BE/src/main/java/com/example/demo/controller/BieuQuyetController.java).

1. Tạo, sửa hoặc xóa biểu quyết.
2. Mở biểu quyết.
3. Thành viên gửi phiếu.
4. Đóng biểu quyết thủ công hoặc để hệ thống tự đóng khi hết hạn.
5. Xem chi tiết, kết quả và các biểu quyết của người dùng.
6. Tra cứu tài liệu nghị quyết liên quan đến biểu quyết.

Service và quy tắc: `BieuQuyetService`, `QuyTacKiemPhieuBau`, `QuyTacPhieuBau`, `TuDongDongBieuQuyet`.

### Bầu chọn

Controller: [`BauChonController`](BE/src/main/java/com/example/demo/controller/BauChonController.java).

1. Tạo cuộc bầu chọn, cấu hình ứng viên, vòng bầu và quy tắc đề cử.
2. Thành viên gửi đề cử.
3. Người có thẩm quyền duyệt hoặc từ chối đề cử.
4. Chốt hoặc hủy đề cử.
5. Mở vòng bầu, cử tri gửi phiếu và đóng vòng.
6. Xem lượt cần bầu và dữ liệu bầu chọn theo cuộc họp.

Service chính: `BauChonService`, `VongBauChonService`, `DeCuBauChonService`, `PhieuBauChonService`.

## 10. Biên bản, kết luận và nghị quyết

### Biên bản

Controller: [`BienBanController`](BE/src/main/java/com/example/demo/controller/BienBanController.java).

- Tạo/cập nhật biên bản và tải tài liệu.
- Đối chiếu biên bản với kết quả cuộc họp; lấy gợi ý kết quả.
- Tạo và xem phiên bản.
- Trình duyệt, phê duyệt hoặc trả lại.
- Phát hành biên bản; xem hồ sơ chờ phát hành và đã phát hành.

Service liên quan: `BienBanService`, `QuyTrinhBienBanService`, `PhienBanBienBanService`, `DoiChieuBienBanService`, `GoiYKetQuaBienBanService`.

### Kết luận

Controller: [`KetLuanCuocHopController`](BE/src/main/java/com/example/demo/controller/KetLuanCuocHopController.java).

- Đối chiếu kết luận.
- Tạo/cập nhật kết luận.
- Trình duyệt, phê duyệt hoặc trả lại.
- Phát hành kết luận.
- Tải tài liệu và tra cứu kết luận chờ/đã phát hành.

Service liên quan: `KetLuanCuocHopService`, `QuyTrinhKetLuanService`, `DoiChieuKetLuanService`, `MoRongKetLuanService`.

### Nghị quyết

Controller: [`NghiQuyetController`](BE/src/main/java/com/example/demo/controller/NghiQuyetController.java).

- Tạo nghị quyết dạng multipart có file PDF.
- Xem, sửa, xóa và công bố nghị quyết.
- Tải PDF.
- Yêu cầu sửa nghị quyết.
- Hỗ trợ liên kết nghị quyết cha/con.

## 11. Tài liệu và upload

Tài liệu được phân theo ngữ cảnh:

- Tài liệu đính kèm đề xuất cuộc họp.
- Tài liệu kế hoạch và tài liệu gắn với yêu cầu phê duyệt.
- Tài liệu biên bản, kết luận và nghị quyết.
- Tài liệu chia sẻ trong hồ sơ phòng họp hoặc cho khách ngoài.

Các luồng có thể gồm tải lên, liệt kê, xem trước, tải xuống, xóa và kiểm tra quyền truy cập. File được lưu trên filesystem trong `BE/uploads/`; dữ liệu nghiệp vụ và metadata lưu trong database.

Controllers liên quan: `TaiLieuCuocHopController`, `TaiLieuKeHoachController`, `HoSoPhongHopController`, `BienBanController`, `KetLuanCuocHopController` và `NghiQuyetController`.

## 12. Thông báo và hộp thư

### Thông báo

Controller: [`ThongBaoController`](BE/src/main/java/com/example/demo/controller/ThongBaoController.java).

- Xem thông báo có phân trang.
- Đếm thông báo chưa đọc.
- Đánh dấu một hoặc tất cả thông báo đã đọc.

### Hộp thư điều hướng

Controller: [`HopThuDieuHuongController`](BE/src/main/java/com/example/demo/controller/HopThuDieuHuongController.java).

- Phân trang, tìm kiếm và sắp xếp.
- Lọc theo chưa đọc, cuộc họp, phê duyệt hoặc hệ thống.
- Đánh dấu một hoặc tất cả mục đã đọc.

## 13. Quản trị

Các API `/api/admin/**` yêu cầu role `ADMIN`. Các nhóm nghiệp vụ gồm:

- Người dùng: xem/tạo/sửa, gán vai trò và thay đổi trạng thái.
- Phòng ban: xem/tạo/sửa và gán trưởng phòng.
- Phòng họp: xem/tạo/sửa và đổi trạng thái.
- Thiết bị: xem/tạo/sửa và đổi trạng thái.
- Phân công thư ký: xem, gán và xóa phân công.

Controllers: `NguoiDungController`, `PhongBanController`, `PhongHopController`, `ThietBiController`, `PhanCongThuKyController`.

## 14. WebSocket và realtime

Endpoint STOMP: `/ws`.

Cấu hình: [`WebSocketConfig`](BE/src/main/java/com/example/demo/config/WebSocketConfig.java).

Broker và destination:

- Simple broker: `/queue`.
- Prefix user destination: `/user`.
- Client được phép subscribe destination `/user/queue/cap-nhat`.

Luồng xác thực:

1. Client gửi STOMP `CONNECT` với header `Authorization: Bearer <JWT>`.
2. [`XacThucWebSocket`](BE/src/main/java/com/example/demo/security/XacThucWebSocket.java) kiểm tra JWT và tài khoản còn hoạt động.
3. Server gán Principal bằng ID người dùng.
4. Chỉ cho phép đăng ký destination riêng đã quy định.
5. Kiểm tra hạn JWT khi gửi tin; xóa thông tin phiên khi disconnect.

Sau khi transaction commit, [`CapNhatHoSoRealtime`](BE/src/main/java/com/example/demo/service/CapNhatHoSoRealtime.java) gửi tín hiệu đến người dùng liên quan:

- `DU_LIEU_CAP_NHAT`
- `KE_HOACH_CAP_NHAT`

Người nhận được xác định từ vai trò trong cuộc họp, thành viên liên quan, người xử lý hồ sơ và một số quản trị viên đang kết nối.

## 15. Scheduler và xử lý nền

Scheduling được bật tại `BeApplication`.

### Nhắc cuộc họp

[`NhacChuanBiCuocHop`](BE/src/main/java/com/example/demo/service/NhacChuanBiCuocHop.java) chạy theo `app.nhac-hop.delay-ms` (hiện đặt 10 giây):

- Tìm cuộc họp sắp diễn ra trong khoảng hai ngày.
- Tạo nhắc chuẩn bị, nhắc duyệt hoặc nhắc phản hồi lời mời tùy trạng thái.
- Ghi lịch sử gửi để tránh gửi trùng cùng sự kiện.
- Tạo thông báo cho người nhận liên quan.

### Tự xử lý yêu cầu dời lịch hết hạn

`TuDongXuLyDoiLich` chạy theo `app.doi-lich.tu-dong-xu-ly-delay-ms`, mặc định 5 giây:

- Tìm yêu cầu dời lịch đã hết hạn.
- Thử chốt lịch mới.
- Nếu không chốt được, xử lý theo nhánh nghiệp vụ giữ lịch cũ.
- Ghi log cảnh báo nếu một yêu cầu gặp lỗi.

### Tự đóng biểu quyết

`TuDongDongBieuQuyet` chạy theo `app.bieu-quyet.tu-dong-dong-delay-ms`, mặc định 5 giây:

- Tìm phiên đang mở đã quá hạn.
- Đóng từng phiên bằng nghiệp vụ biểu quyết.
- Ghi log lỗi theo từng phiên nếu xử lý thất bại.

## 16. Email

Profile mặc định là `gmail`; cấu hình SMTP tại [`application-gmail.properties`](BE/src/main/resources/application-gmail.properties).

Cần cấu hình các biến môi trường:

- `GMAIL_SMTP_USERNAME`
- `GMAIL_SMTP_APP_PASSWORD`

Luồng gửi:

1. Nghiệp vụ phát sự kiện email trong transaction.
2. Sau khi commit, `GuiEmailCuocHopSauCommit` đưa email vào hàng đợi riêng.
3. Worker gửi MIME email, có thể kèm tệp.
4. Kết quả gửi được ghi nhận; lỗi SMTP hoặc queue đầy được log.

Hàng đợi dùng một worker và có sức chứa 200 tác vụ. Email được sử dụng cho các luồng thư mời, dời lịch, khách ngoài và thông báo cuộc họp.

## 17. Dữ liệu, migration và lỗi

- Entity JPA ánh xạ dữ liệu database; repository xử lý truy vấn thường dùng.
- Một số luồng tổng hợp/scheduler dùng `JdbcClient`.
- Transaction được dùng trong các thao tác thay đổi nghiệp vụ.
- Sự kiện realtime và email được xử lý sau commit để tránh thông báo một thay đổi chưa được lưu.
- Migration SQL nằm trong [`database/migrations/`](database/migrations/).
- Có các `RestControllerAdvice` xử lý một số nhóm lỗi nghiệp vụ và lỗi quản trị; các service thường dùng `ResponseStatusException` để trả lỗi HTTP phù hợp.

## 18. Lưu ý vận hành

1. Nên đặt `JWT_SECRET` ổn định trong môi trường chạy. Nếu để trống, server tự sinh secret khi khởi động và JWT hiện có sẽ không dùng được sau lần restart.
2. Không nên bật `spring.jpa.show-sql=true` và log Spring Security ở `DEBUG` trong production.
3. Cấu hình database mặc định hiện có username `root` và password rỗng; môi trường triển khai cần cấp credential qua cấu hình an toàn.
4. Profile Gmail mặc định yêu cầu đủ biến môi trường SMTP.
5. CORS HTTP hiện giới hạn ở `http://localhost:5173`; cấu hình WebSocket có property origin riêng.
6. `ddl-auto=none`: cần áp dụng migration phù hợp trước khi chạy server với database mới.
7. Đường dẫn tệp upload là filesystem; khi triển khai cần bảo đảm thư mục tồn tại, có quyền ghi và có chiến lược backup.
