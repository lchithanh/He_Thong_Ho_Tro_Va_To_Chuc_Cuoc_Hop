# Tối ưu danh sách hồ sơ

- GET /api/cuoc-hop/de-xuat/trang: lọc theo từ khóa, phạm vi, trạng thái, ngày tạo; trả về số liệu của toàn bộ phạm vi và 10 hồ sơ/trang mặc định.
- GET /api/cuoc-hop/de-xuat/menu: chỉ trả thông tin cần thiết để đếm việc, không dựng nội dung đề xuất.
- GET /api/cuoc-hop/ho-so-sau-hop: tóm tắt hồ sơ theo quyền, bộ lọc và trang. Không trả nội dung văn bản hoặc tệp.
- GET /api/cuoc-hop/ho-so-sau-hop/{id}: chỉ dựng tóm tắt hồ sơ được phép xem của một cuộc họp, hỗ trợ mở từ thông báo.

Các API cũ vẫn dùng được. Không cần đổi cấu trúc bảng MySQL. Repository dùng JPA, derived query, EntityGraph và JPQL. Tiến độ phân phối đọc văn bản, thành viên, khách, lần trình và quyền theo danh sách ID.

Bộ lọc nghiệp vụ có trạng thái tính toán từ nhiều bảng. Đợt này dùng phân trang trên Backend sau khi lọc phạm vi và các trạng thái tính toán, không phải LIMIT/OFFSET cho tất cả truy vấn. Màn hình đề xuất chỉ dựng DTO đầy đủ cho các hồ sơ nằm trong trang trả về. Màn hình sau họp vẫn cần kiểm tra quyền và tóm tắt dữ liệu phù hợp trước khi lọc và cắt trang.

FE giữ bộ lọc/trang trong sessionStorage và không cắt lại dữ liệu đã được phân trang ở Backend. WebSocket vẫn đồng bộ; polling dự phòng từ 10 giây đổi thành 30 giây để giảm tải. Nếu một request danh sách đang chạy thì tín hiệu đồng bộ không phát sinh thêm request cùng bộ lọc.

Kiểm tra trên máy thật:
1. Mở trang đề xuất, hồ sơ sau họp; so sánh tổng số, trạng thái, bộ lọc và trang cuối.
2. Mở hồ sơ từ danh sách và từ thông báo; quay lại đúng trang.
3. Kiểm tra với chủ trì, thư ký, thành viên và tài khoản không có quyền.
4. Cấp/thu hồi và kiểm tra lại quyền ZIP.
5. F12 Network đo các API mới; so sánh thời gian phản hồi và dung lượng trước/sau.
