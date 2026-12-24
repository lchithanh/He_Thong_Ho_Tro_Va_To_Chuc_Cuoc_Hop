# Chọn cách truy vấn dữ liệu trong eMeeting

Phạm vi rà soát là `BE/src/main/java/com/example/demo/repository`. Service kiểm tra quyền và điều phối giao dịch. Repository thực thi truy vấn. Khi đọc một truy vấn, hãy xác định dữ liệu cần trả về, quy tắc lọc, cách ánh xạ và yêu cầu khóa.

## Quy ước

1. Dùng phương thức có sẵn hoặc phương thức theo tên của Spring Data cho thao tác đơn giản trên Entity.
2. Dùng `@Query` JPQL cho điều kiện nghiệp vụ và phép tổng hợp trên thuộc tính đã ánh xạ. Chọn DTO hoặc projection khi chỉ cần vài cột.
3. Dùng `@Query(nativeQuery = true)` khi cần SQL cố định với hàm MySQL hoặc bảng chưa được ánh xạ trong truy vấn liên quan tới Entity.
4. Giữ `JdbcClient` cho nhóm bảng chưa có Entity, thao tác cần khóa sinh tự động, kiểu dữ liệu đặc thù, SQL ghép từ nhiều phần hoặc ánh xạ thủ công. Truyền dữ liệu bằng tham số.
5. Khi phối hợp JPA và JDBC trong giao dịch ghi, kiểm tra thời điểm flush và dữ liệu đang được quản lý trong persistence context. Kiểm thử riêng trước khi thay đổi khóa hoặc thứ tự ghi.

## Mười truy vấn đã chuyển

| Nơi đọc mã | JPQL | SQL gốc qua Spring Data |
| --- | --- | --- |
| GoiYLichHopRepository | demKhachMoiDuKien, layLichBanPhong | layThanhVienDuKien, timLichBanThanhVien |
| DanhMucDeXuatRepository | layPhongHop | layNhanSu |
| LichHopRepository | layLichBanPhong | layIdDoiLichCanXuLy |
| NguoiDungRepository | layNguoiHoatDong | |
| KetQuaXuLyAIRepository | layDuLieuAi | |

Hai interface chỉ đọc dùng `Repository<T, Integer>` để khai báo đúng các phép đọc cần thiết. `layLichBanThanhVien` trả danh sách rỗng trước khi gọi `timLichBanThanhVien` nếu đầu vào rỗng. Hai truy vấn dùng chung `THANH_VIEN_DU_KIEN` để chủ trì, thư ký và thành viên được xét nhất quán.

Ví dụ phòng A đã được xác nhận từ 08:00 đến 10:00. Khi gợi ý lịch thay thế, phương thức trong `GoiYLichHopRepository` loại lịch cũ bằng ID. Khi hiển thị lịch bận, phương thức cùng tên trong `LichHopRepository` giữ lịch đó và đánh dấu `lichCuaHoSo`. Cả hai đều cho phép khoảng kế tiếp bắt đầu đúng 10:00. Việc xác nhận vẫn phải kiểm tra lại dưới khóa trong `XacNhanLichHopService`.

## Các nhóm còn dùng JdbcClient

Tên trong bảng lược bỏ hậu tố Repository. Đây là lý do giữ từng nhóm trong lần chuyển đổi này. Một số truy vấn riêng lẻ vẫn có thể chuyển khi bổ sung ánh xạ và kiểm thử phù hợp.

| Nhóm | Lý do |
| --- | --- |
| BauChon, DeCuBauChon, VongBauChon, PhieuBauChon | Bảng bầu chọn riêng, khóa sinh khi thêm và tổng hợp phiếu theo vòng. Danh sách người dùng hoạt động đã chuyển sang JPA. |
| LichHopJdbc, PhanHoiDoiLich, NhatKyDoiLich, TrangThaiEmailDoiLich | Dùng chung biểu thức hạn phản hồi, kết hợp bảng phản hồi, lịch sử và trạng thái gửi thư. |
| KhachNgoaiCuocHop, LienKetLoiMoiKhach, NoiDungLoiMoiKhach, TaiKhoanKhach | Bảng phụ cho chia sẻ, lịch sử và phiên khách, tham số tệp BLOB và khóa tài khoản. |
| GhiChuCuocHop, LichSuTroLy | Ghi chú, phiên âm và lịch sử riêng. Đọc kết quả phân tích đã chuyển sang Entity KetQuaXuLyAI. |
| KetLuanCuocHopJdbc, MoRongKetLuan, NghiQuyet | Phiên bản kết luận và bảng nghị quyết chưa có Entity riêng. |
| KhoHoSo, TomTatHoSoKetThuc, NhacChuanBiCuocHop | SQL JSON và ánh xạ thời gian tải tệp, truy vấn tổng hợp hồ sơ, chọn và ghi nhận lượt nhắc. |

## Chạy kiểm thử tích hợp

Dùng MySQL thử nghiệm riêng với database trống tên `emeeting_repository_test`, đã tạo các bảng theo cấu trúc trong `database/quan_ly_cuoc_hop_v2.sql`. Chỉ dùng phần tạo bảng. Không nhập dữ liệu mẫu. Thiết lập tài khoản MySQL và các biến môi trường Backend trong phiên PowerShell thử nghiệm riêng.

Từ thư mục BE chạy các lệnh sau trong phiên đó. Thay cổng nếu cần.

```powershell
$env:SPRING_DATASOURCE_URL = 'jdbc:mysql://127.0.0.1:3306/emeeting_repository_test'
$env:EMEETING_MYSQL_TEST = 'true'
.\mvnw.cmd test
```

`TruyVanRepositoryMySqlTest` kiểm tra tên database trước khi chèn dữ liệu thử và rollback sau mỗi ca. Nếu chưa bật biến trên, năm ca tích hợp được bỏ qua. Không chạy ứng dụng hoặc kiểm thử trên database thật bằng cấu hình thử nghiệm.
