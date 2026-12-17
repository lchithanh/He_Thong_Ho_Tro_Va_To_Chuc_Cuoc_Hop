# Chương trình cuộc họp và ghi nhận thảo luận
## Cài đặt
Trước khi chạy backend mới, sao lưu CSDL và chạy `database/migrations/20261217_nghi_su_cuoc_hop.sql` trên schema đang dùng. Migration chỉ tạo một bảng mới; không sửa hay xóa hồ sơ cũ. Cần chạy các migration trước đó theo thứ tự nếu chưa chạy.

## Luồng
- Sau duyệt, chủ trì/thư ký được bàn giao mở hồ sơ > Đề xuất & thông tin, lập từng mục chương trình.
- Trước họp, người có lời mời hợp lệ xem chương trình ở chi tiết lời mời; sử dụng cùng kiểm tra quyền như tài liệu lời mời.
- Khi họp, tab Chương trình cập nhật theo realtime hiện tại. Thành viên có quyền xem phòng họp chỉ xem; chủ trì/thư ký tạo, sửa mục chưa thực hiện, mở thảo luận, ghi nhận kết quả, hoãn hoặc không thực hiện.
- Mỗi cuộc họp chỉ có một mục đang thảo luận. Cần có ghi nhận hoặc lý do khi hoàn tất/hoãn/bỏ. Mục tạm hoãn được mở lại; mục hoàn tất/không thực hiện không sửa nội dung hoặc mở lại.
- Không kết thúc cuộc họp khi còn mục đang thảo luận. Mục chưa thực hiện không bắt buộc phải mở; cảnh báo khi kết thúc và ghi đúng trạng thái vào gợi ý biên bản.
- Thư ký đối chiếu và chèn ghi nhận chương trình vào biên bản. Nội dung không thay thế quyết định, nghị quyết, biểu quyết hoặc bầu chọn.
- API xác thực tất cả lần đọc và ghi, khóa hồ sơ trên mutation và so phiên bản để chống xung đột. Chỉ lưu người tạo/cập nhật gần nhất và thời gian; chưa có lịch sử đầy đủ từng phiên bản mục.

## Kiểm thử
1. Lập mục trước họp: chỉ được mở thảo luận khi đã bắt đầu họp. Thành viên không thể POST/PUT.
2. Hai tài khoản điều hành đồng thời mở các mục: một giao dịch bị từ chối. Sửa bằng phiên bản đã cũ cũng bị từ chối.
3. Bắt đầu A -> hoãn có lý do -> mở B -> ghi kết quả -> tiếp tục A. Không chấp nhận lý do trống.
4. Kết thúc khi còn A đang thảo luận: bị chặn, có lối tắt đến chương trình. Kết thúc với mục chưa thực hiện: cảnh báo, giữ nguyên trạng thái.
5. Mở biên bản, tải gợi ý chương trình và bỏ phiếu; xác nhận nội dung hoãn/chưa thực hiện không bị tự động coi là thông qua.
6. Mở hồ sơ sau họp: chương trình chỉ đọc.

Chưa liên kết từng mục với phiên biểu quyết, tài liệu hay nhiệm vụ sau họp; chưa có sắp xếp kéo thả hoặc lịch sử đầy đủ.
