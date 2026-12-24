# Chọn cách truy vấn dữ liệu trong eMeeting

Phạm vi gồm `repository` và `ai/repository` trong `BE/src/main/java/com/example/demo`. Service kiểm tra quyền và điều phối giao dịch. Repository thực thi truy vấn. Khi đọc một truy vấn, hãy xác định dữ liệu cần trả về, quy tắc lọc, cách ánh xạ và yêu cầu khóa.

## Quy ước

1. Dùng phương thức có sẵn hoặc phương thức theo tên của Spring Data cho thao tác đơn giản trên Entity.
2. Dùng `@Query` JPQL cho điều kiện nghiệp vụ và phép tổng hợp trên thuộc tính đã ánh xạ. Chọn DTO hoặc projection khi chỉ cần vài cột.
3. Dùng `@Query(nativeQuery = true)` khi cần SQL cố định với hàm MySQL hoặc bảng chưa được ánh xạ trong truy vấn liên quan tới Entity.
4. Giữ `JdbcClient` cho nhóm bảng chưa có Entity, thao tác cần khóa sinh tự động, kiểu dữ liệu đặc thù, SQL ghép từ nhiều phần hoặc ánh xạ thủ công. Truyền dữ liệu bằng tham số.
5. Khi phối hợp JPA và JDBC trong giao dịch ghi, kiểm tra thời điểm flush và dữ liệu đang được quản lý trong persistence context. Kiểm thử riêng trước khi thay đổi khóa hoặc thứ tự ghi.

## Đợt 1 · Mười truy vấn đọc

| Nơi đọc mã | JPQL | SQL gốc qua Spring Data |
| --- | --- | --- |
| GoiYLichHopRepository | demKhachMoiDuKien, layLichBanPhong | layThanhVienDuKien, timLichBanThanhVien |
| DanhMucDeXuatRepository | layPhongHop | layNhanSu |
| LichHopRepository | layLichBanPhong | layIdDoiLichCanXuLy |
| NguoiDungRepository | layNguoiHoatDong | |
| KetQuaXuLyAIRepository | layDuLieuAi | |

Hai interface chỉ đọc dùng `Repository<T, Integer>` để khai báo đúng các phép đọc cần thiết. `layLichBanThanhVien` trả danh sách rỗng trước khi gọi `timLichBanThanhVien` nếu đầu vào rỗng. Hai truy vấn dùng chung `THANH_VIEN_DU_KIEN` để chủ trì, thư ký và thành viên được xét nhất quán.

Ví dụ phòng A đã được xác nhận từ 08:00 đến 10:00. Khi gợi ý lịch thay thế, phương thức trong `GoiYLichHopRepository` loại lịch cũ bằng ID. Khi hiển thị lịch bận, phương thức cùng tên trong `LichHopRepository` giữ lịch đó và đánh dấu `lichCuaHoSo`. Cả hai đều cho phép khoảng kế tiếp bắt đầu đúng 10:00. Việc xác nhận vẫn phải kiểm tra lại dưới khóa trong `XacNhanLichHopService`.

## Đợt 2 · Ánh xạ dữ liệu và truy vấn nghiệp vụ

Cấu trúc MySQL dùng để đối chiếu gồm 50 bảng và 113 khóa ngoại. Có 47 Entity sau khi thêm 20 lớp. Ba bảng phụ đã được ánh xạ qua `@ElementCollection` gồm `thanh_phan_de_xuat`, `thoi_gian_de_xuat` và `lich_su_giam_ty_le_tham_du`. Một số cột chuyên biệt như thông tin phiên khách và BLOB vẫn do JDBC đọc ghi. Số bảng được ánh xạ không phản ánh số cột đã đưa vào Entity.

Các interface Spring Data chỉ khai báo truy vấn mà nghiệp vụ cần. Với phương thức có `@Query`, hãy xem `nativeQuery` để nhận biết SQL gốc. Các câu khác dùng JPQL hoặc phần mở rộng HQL của Hibernate như LIMIT, CAST và phép chiếu biểu thức. Đợt 2 có 69 khai báo `@Query` và hai phương thức theo tên cho chức vụ. Trong đó có 7 câu SQL gốc để thêm dữ liệu. Các thao tác cập nhật theo điều kiện kiểm tra số dòng bị ảnh hưởng. Truy vấn DTO giúp đọc lại trạng thái sau cập nhật hàng loạt mà không phụ thuộc vào bản Entity đang nằm trong bộ nhớ.

| Luồng | Điểm bắt đầu khi đọc mã | Điều kiện cần giữ |
| --- | --- | --- |
| Đề cử và bầu chọn | CuocBauRepository, UngVienBauRepository, VongBauRepository | Quyền xem đề cử, đúng cuộc họp, thứ tự vòng, duyệt đúng trạng thái |
| Kiểm phiếu | PhieuBauRepository, PhieuBauChonRepository | Phiếu dùng khóa ghép vòng và mã phiếu. Cử tri bỏ phiếu kín được đánh dấu tại bảng cử tri. Phiếu công khai chỉ hiện khi đã chốt hoặc chờ phân định |
| Nghị quyết | XuLyNghiQuyetRepository | Kiểm tra phạm vi cuộc họp, ngày công bố và trạng thái trước khi gắn biểu quyết |
| Ghi âm và phiên âm | AiGhiAmRepository, AiPhienAmRepository | Kiểm tra đúng cuộc họp, đã đồng ý gửi AI, phiên bản hiện hành |
| Ghi chú và trợ lý | GhiChuCuocHopRepository, LichSuTroLyRepository | Giữ nguồn AI khi sửa ghi chú, giới hạn lịch sử theo cuộc họp và người dùng |
| Kết luận | PhienBanKetLuanRepository | Gộp đếm, lưu và xem lịch sử, phiên bản mới nhất hiện trước |
| Khách mời | KhachNgoaiCuocHopRepository, LienKetLoiMoiKhachRepository | Phân biệt chưa trả lời với từ chối, lọc tài liệu theo khách và cuộc họp |
| Thông báo và chức vụ | LichSuGuiThongBaoRepository, ChucVuRepository | Lượt gửi còn hiệu lực, chức vụ theo trạng thái |

### Cách đọc một truy vấn

Trong `VongBauRepository.timVong`, `JOIN v.cuocBau b` đi theo quan hệ `@ManyToOne` ở `VongBau`. Điều kiện `b.cuocHop.cuocHopId = :hop` giới hạn vòng bầu thuộc đúng hồ sơ. So sánh với `AnhXaEntityMySqlTest.gioiHanDeCuVaPhamViCuocHop`, nơi cùng mã vòng được thử với hai mã cuộc họp khác nhau. Các quan hệ đầu mối dùng LAZY. Các khóa đơn giản khác giữ dạng ID. Tám Entity có khóa ghép dùng `@IdClass` với record Khoa.

### Vì sao giữ JDBC

Trong thư mục repository chính còn 14 lớp dùng JdbcClient. Hai lớp khác ở ai/repository dùng JDBC. Tên trong bảng lược bỏ hậu tố Repository.

| Nhóm | Công việc còn dùng JDBC |
| --- | --- |
| BauChon, DeCuBauChon, VongBauChon, NghiQuyet | Thêm dữ liệu liên quan đến thao tác tạo mới và lấy khóa tự sinh qua KeyHolder |
| PhieuBauChon | Ghi phiếu, ghi nhận cử tri, kiểm tra nhất quán phiếu kín và tổng hợp số phiếu |
| LichHopJdbc, PhanHoiDoiLich, NhatKyDoiLich, TrangThaiEmailDoiLich | Biểu thức hạn phản hồi, cập nhật nhiều bảng, lịch sử xử lý, gửi lại thư |
| NoiDungLoiMoiKhach, TaiKhoanKhach | Tệp BLOB, cập nhật phiên và khóa tài khoản |
| KhoHoSo, TomTatHoSoKetThuc, NhacChuanBiCuocHop | JSON, tổng hợp hồ sơ và ghi nhận lượt nhắc |
| AiKetQuaPhanTich, AiSoanThaoBienBan | Khóa tự sinh và truy vấn chuyên biệt phục vụ phân tích, soạn thảo |

## Chạy kiểm thử tích hợp

Dùng MySQL thử nghiệm riêng với database trống tên `emeeting_repository_test`, đã tạo đủ bảng, chỉ mục và khóa ngoại theo bản xuất 50 bảng. Chỉ dùng phần cấu trúc. Không nhập dữ liệu mẫu. File SQL gốc 47 bảng trên GitHub chưa đủ để chạy các kiểm thử này. Đối chiếu các migration trong `database/migrations` nếu dùng bản cũ, đặc biệt hai bảng ghi âm và phiên âm, phiên bản kết luận và khóa ghép của phiếu bầu. Thiết lập tài khoản MySQL và các biến môi trường Backend trong phiên PowerShell thử nghiệm riêng.

Từ thư mục BE chạy các lệnh sau trong phiên đó. Thay cổng nếu cần.

```powershell
$env:SPRING_DATASOURCE_URL = 'jdbc:mysql://127.0.0.1:3306/emeeting_repository_test'
$env:EMEETING_MYSQL_TEST = 'true'
.\mvnw.cmd test
```

`TruyVanRepositoryMySqlTest` và `AnhXaEntityMySqlTest` kiểm tra tên database trước khi chèn dữ liệu thử và rollback sau mỗi ca. Nếu chưa bật biến trên, 14 ca tích hợp được bỏ qua. Không chạy ứng dụng hoặc kiểm thử trên database thật bằng cấu hình thử nghiệm.
