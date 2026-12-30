# Bảng phân phối hồ sơ

## Cập nhật cơ sở dữ liệu

1. Dừng Backend và sao lưu toàn bộ `quan_ly_cuoc_hop_v2`.
2. Trong phpMyAdmin, chọn database này và nhập file `docs/database/phan_phoi_ho_so.sql` (MySQL 8.0.21 trở lên).
3. Kiểm tra bảng mới và đối chiếu quyền của một vài cuộc họp đã phân phối.
4. Khởi động Backend mới, sau đó kiểm tra với tài khoản chủ trì, thư ký, thành viên và khách.

Ứng dụng dùng `ddl-auto=none`, không tự tạo bảng. Không khởi động Backend mới khi chưa chạy SQL.
Script giữ nguyên JSON gốc, chuyển các quyền và thông tin email có thể xác định từ dữ liệu cũ.
Lịch sử đã xóa trước đây không thể khôi phục; ngày cấp không có dữ liệu được để NULL.
Chỉ chạy khi đã dừng các phiên bản Backend cũ. Nếu import lỗi, không chạy tiếp ứng dụng; kiểm tra lỗi và bản sao lưu trước.
Nếu lần import trước báo lỗi 1267 (khác collation), dùng bản script mới và nhập lại toàn bộ file trong cùng một phiên kết nối. Không cần xóa bảng đã tạo hoặc đổi collation toàn database. Nếu phiên kết nối cũ còn giao dịch chưa hoàn tất, ROLLBACK giao dịch migration trước khi chạy lại. Các phép so sánh mã văn bản trong script mới sử dụng utf8mb4_unicode_ci; dữ liệu đã có không bị ghi đè.

## Cấu trúc và nghiệp vụ

Một dòng tương ứng với một người nhận, một cuộc họp, một loại văn bản và một phiên bản.
Thành viên có `nguoi_dung_id`, khách có `khach_moi_cuoc_hop_id`; chỉ một trong hai được phép có giá trị.
Khóa duy nhất ngăn cấp trùng, cấp lại dùng dòng cũ.

- `DA_CAP`: quyền đang được cấp.
- `DA_THU_HOI`: đã thu hồi quyền phân phối, không xóa văn bản.
- `HET_HIEU_LUC`: phiên bản không còn hiện hành.
- Trạng thái email độc lập với trạng thái cấp quyền.
- Bản mới phải được cấp lại; nội bộ vẫn xem văn bản hiện hành theo quyền tham gia cuộc họp.
- ZIP của người nhận vẫn chỉ chứa văn bản được cấp và danh sách điểm danh. Khách cần quyền PDF còn hiệu lực.

Bảng mới là nguồn kiểm tra quyền; JSON lịch sử văn bản tiếp tục lưu nội dung/phiên bản, JSON tương tác khách tiếp tục lưu tương tác. Các trường quyền JSON cũ giữ lại để đọc dữ liệu lịch sử tương thích, không dùng để cấp quyền nữa.

## Kiểm tra

```sql
SELECT cuoc_hop_id, nguoi_dung_id, khach_moi_cuoc_hop_id,
       loai_van_ban, phien_ban, trang_thai, ngay_cap, ngay_thu_hoi,
       trang_thai_email
FROM phan_phoi_ho_so
ORDER BY cuoc_hop_id, loai_van_ban, phien_ban, phan_phoi_id;
```

`QuyenPhanPhoiService` đọc/ghi bảng qua JPA.
`PhanPhoiHoSoService` xác thực quyền quản lý, người nhận, phiên bản, điều phối cấp/thu hồi, ZIP và thông báo.
Controller và DTO phân phối giữ nguyên API hiện có.
Đây là bảng trạng thái theo người nhận/phiên bản, chưa phải nhật ký đầy đủ của mọi lần cấp lại hoặc gửi lại email.
