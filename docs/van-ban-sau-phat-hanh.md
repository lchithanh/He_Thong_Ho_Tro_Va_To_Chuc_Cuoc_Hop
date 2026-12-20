# Hiệu lực văn bản sau phát hành
- Bản phát hành gốc bất biến; cột LONGTEXT `lich_su_sau_phat_hanh` trên mỗi bảng biên bản/kết luận lưu các mốc JSON. Không tạo bảng.
- Chủ trì quyết định trực tiếp, bắt buộc lý do, thời điểm, người thao tác và số phiên bản kỳ vọng. Khóa cuộc họp tránh hai lần ghi đồng thời. Tuyến duyệt/phát hành lần đầu giữ nguyên.
- Đính chính và thay thế yêu cầu toàn bộ nội dung hiệu lực mới, không chỉ một đoạn bổ sung. Kiểm tra đối chiếu kết quả theo nghiệp vụ hiện hành.
- Thu hồi không xoá: nội dung hiệu lực trả về null, vẫn xem bản gốc trong lịch sử. Sau thu hồi chỉ được phát hành bản thay thế. Không tự thu hồi văn bản khác.
- API đọc trả `hieuLuc` để phân biệt trạng thái phát hành (lịch sử) và hiệu lực hiện tại. Khi có thay đổi, tiêu đề/nội dung trả theo phiên hiện hành. Thông báo sử dụng đối tượng nhận văn bản hiện có.
- Tệp Word/PDF và tệp đính kèm nguyên bản được giữ lại chỉ để tra cứu, không phải tệp của bản hiệu lực mới. Chưa có chức năng tạo/tải tệp thay thế; không giả lập chữ ký hoặc con dấu.
- Migration: `20261207_van_ban_sau_phat_hanh.sql`, chạy đúng schema Backend đang dùng trước khi khởi động.


### Đề nghị điều chỉnh từ thư ký

- UI lấy quyền từ GET `/api/cuoc-hop/{cuocHopId}/van-ban/{loai}/sau-phat-hanh/quyen`; chỉ chủ trì được quyết định, thư ký được bàn giao hồ sơ có thể gửi đề nghị ngay cả khi hồ sơ đã hoàn tất.
- POST `.../sau-phat-hanh/de-nghi` nhận thao tác, lý do và phiên bản hiện hành. Đề nghị được lưu dưới dạng thông báo nội bộ riêng cho chủ trì; không tạo bản sửa, không tăng phiên bản, không phải hàng đợi phê duyệt. Chủ trì mở thông báo, đối chiếu và quyết định bằng API hiện có.
- Không thêm bảng hoặc thay đổi schema. Kho PDF dùng chung `tai_lieu_cuoc_hop` và thư mục uploads; bản sao tải từ nội dung không phải PDF chính thức. Văn bản thu hồi không còn nút tải bản sao hiện hành.
- Kiểm thử tay: thư ký gửi đề nghị bản 1, chủ trì nhận và đính chính thành bản 2; thành viên chỉ đọc; thu hồi bản 2 thành bản 3, phát hành thay thế thành bản 4. Kiểm tra giao diện ở danh sách văn bản, hồ sơ sau họp và kho tài liệu phòng họp; đối chiếu bản cũ và lý do trong lịch sử. Gửi đề nghị với phiên bản cũ phải trả 409.

### Tệp kèm quyết định sau phát hành

Chủ trì có thể chọn **một** PDF hoặc DOCX (tối đa 10 MB) ngay lúc đính chính, thay thế hoặc thu hồi. POST multipart dùng phần JSON `yeuCau` và phần file `tep`; POST JSON cũ vẫn hoạt động khi không kèm tệp. Tệp lưu bằng kho tài liệu hiện có, không cần migration; hai loại mới `BIEN_BAN_SAU_PHAT_HANH` / `KET_LUAN_SAU_PHAT_HANH` được liên kết trong lịch sử JSON theo phiên bản, cùng SHA-256. Không ghi đè tệp bản trước; rollback dùng cơ chế dọn file của dịch vụ lưu tài liệu.

Khi thu hồi, tệp là thông báo/quyết định thu hồi, không khôi phục hiệu lực văn bản. Sau thay thế, tệp cũ chỉ là tài liệu lịch sử. Tải theo phiên bản có kiểm tra quyền đọc, loại/hồ sơ và SHA-256. Tệp không tự thay nội dung văn bản, hệ thống vẫn đối chiếu kết quả từ nội dung nhập; chủ trì chịu trách nhiệm kiểm tra tệp khớp văn bản. Chưa xác minh chữ ký số hay đọc nội dung Word/PDF tự động. PDF chính thức cũng dùng kho tài liệu này nhưng lưu tham chiếu riêng `pdfChinhThuc` trên mốc phiên bản, không ghi đè tệp quyết định (`tep`). Không sử dụng bảng `tep_van_ban_phat_hanh` nữa.


### Giao diện quản lý sau phát hành
- Tệp PDF đã lưu theo từng phiên bản có xem trước và tải xuống; tệp PDF/DOCX kèm quyết định điều chỉnh cũng dùng trình xem hiện có. Bản cũ được đánh dấu lịch sử, không giả lập PDF chính thức nếu chưa có tệp.
- Chủ trì xem 50 thông báo đề nghị mới nhất gửi riêng cho mình, phân theo đúng cuộc họp và loại văn bản qua GET `.../sau-phat-hanh/de-nghi`. Không cho thư ký hoặc thành viên đọc hộp thông báo của chủ trì. Nhãn chưa đọc không phải trạng thái xử lý nghiệp vụ; các đề nghị vẫn là thông báo, không phải hàng đợi phê duyệt.
- Thư ký thấy rõ nút yêu cầu đính chính, thay thế, thu hồi; chủ trì quyết định theo cơ chế kiểm tra phiên bản hiện có, không thay quyền và không thêm bảng.
- Kiểm thử tay hai tài khoản: gửi đề nghị thu hồi bản 1 từ thư ký, mở đúng văn bản với tài khoản chủ trì để xem lý do, đính chính thành bản 2, kiểm tra quyền và cảnh báo phiên bản cũ. Xem/tải cả PDF bản 1 và tệp bản 2, kiểm tra bản 1 mang nhãn lịch sử. Khi thu hồi, chỉ cho thay thế, không tải bản sao hiện hành.
