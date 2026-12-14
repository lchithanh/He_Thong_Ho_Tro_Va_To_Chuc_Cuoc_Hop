# Quy trình biên bản và kết luận cuộc họp

## 1. Nguyên tắc chung

Biên bản và kết luận là hai văn bản nghiệp vụ độc lập, có thể sử dụng chung dữ liệu cuộc họp nhưng có mục đích và luồng phát hành khác nhau.

- Thư ký được quyền soạn thảo, bổ sung câu dẫn, câu chuyển ý, diễn giải, chuẩn hóa chính tả/ngữ pháp và trình bày theo văn phong hành chính.
- Nội dung do người soạn bổ sung không bắt buộc phải là một trường dữ liệu có sẵn trong hệ thống.
- Việc biên tập câu chữ không được làm thay đổi sự kiện, số liệu, ý kiến, kết quả biểu quyết/bầu chọn hoặc quyết định đã được xác nhận.
- Không tự tạo người tham dự, ý kiến phát biểu, nhiệm vụ, đơn vị chịu trách nhiệm, thời hạn, chỉ đạo hoặc quyết định chưa được cuộc họp/người chủ trì xác nhận.
- Dữ liệu nguồn là căn cứ đối chiếu, không phải khuôn mẫu khóa nội dung trình soạn thảo.
- AI chỉ hỗ trợ tổng hợp và diễn đạt; người soạn chịu trách nhiệm kiểm tra bản nháp và người chủ trì chịu trách nhiệm về nội dung được phê duyệt.

## 2. Quy trình biên bản cuộc họp

1. Sau khi cuộc họp kết thúc, thư ký tổ chức lập biên bản.
2. Thư ký tổng hợp dữ liệu hệ thống: thông tin cuộc họp, thành phần, điểm danh, diễn biến/ghi chú, kết quả biểu quyết và bầu chọn có liên quan.
3. Thư ký được bổ sung nội dung bằng tay để mô tả diễn biến, trình bày ý kiến, viết câu dẫn/chuyển ý và hoàn thiện văn phong. Nội dung bổ sung phải phản ánh đúng những gì đã diễn ra.
4. Thư ký lưu nháp và trình người chủ trì xem xét.
5. Người chủ trì phê duyệt hoặc trả lại kèm ý kiến cần chỉnh sửa.
6. Sau khi được phê duyệt, thư ký thực hiện phát hành biên bản theo quy trình hiện hành.

## 3. Quy trình kết luận cuộc họp

1. Chỉ lập kết luận sau khi cuộc họp kết thúc.
2. Thư ký tổ chức tổng hợp biên bản đã được duyệt, ghi chú đã xác nhận, kết quả biểu quyết/bầu chọn và các nguồn liên quan.
3. Thư ký được tự biên tập, bổ sung câu chữ hành chính, câu dẫn, diễn giải và nội dung trình bày để tạo thành dự thảo hoàn chỉnh.
4. Thư ký lưu nháp và trình kết luận cho chính người chủ trì cuộc họp.
5. Người chủ trì trực tiếp xem xét, phê duyệt hoặc trả lại yêu cầu chỉnh sửa.
6. Sau khi phê duyệt, chính người chủ trì trực tiếp thực hiện thao tác phát hành kết luận.
7. Thư ký không phát hành thay người chủ trì. Thư ký theo dõi trạng thái, hỗ trợ hoàn thiện hồ sơ và lưu trữ theo quyền được giao.

### Quyền hạn bắt buộc

- Thư ký được bàn giao: tạo, sửa bản nháp, đính kèm tài liệu, đối chiếu nguồn và trình duyệt.
- Người chủ trì của đúng cuộc họp: xem xét, phê duyệt, trả lại và phát hành kết luận.
- Người không phải chủ trì không được phát hành kết luận, kể cả khi kết luận đã ở trạng thái `DA_DUYET`.
- Backend phải kiểm tra quyền tại mỗi API; ẩn nút trên giao diện không thay thế kiểm tra quyền phía máy chủ.

### Trạng thái kết luận

`NHAP` / `BI_TRA_LAI` → `CHO_DUYET` → `DA_DUYET` → `DA_PHAT_HANH`.

- `DA_DUYET`: đã được chủ trì phê duyệt, đang chờ chính chủ trì phát hành.
- `DA_PHAT_HANH`: chủ trì đã phát hành; văn bản được xem là bản phát hành chính thức.
- Khi trả lại, kết luận chuyển về `BI_TRA_LAI`; thư ký chỉnh sửa và trình lại.

## 4. Đối chiếu dữ liệu và nội dung biên tập

Đối chiếu tự động tập trung vào dữ liệu có cấu trúc và nguồn định danh:

- Mã biểu quyết/bầu chọn phải thuộc đúng cuộc họp.
- Số người bỏ phiếu, số phiếu/lượt chọn và kết quả được chốt phải khớp nguồn.
- Nguồn bất thường, nguồn chưa chốt, mã nguồn không tồn tại hoặc dữ liệu cấu trúc sai phải được cảnh báo/chặn theo quy tắc đối chiếu.
- Câu dẫn, câu chuyển ý và diễn giải do thư ký bổ sung được phép tồn tại cùng khối nguồn; không được coi là sai lệch chỉ vì khác câu chữ.
- Nếu thiếu hoặc thay đổi dòng dữ liệu có cấu trúc, hệ thống yêu cầu đối chiếu lại.
- Đối chiếu tự động không thay thế việc đọc hiểu ngữ nghĩa. Nội dung tự do và tệp đính kèm vẫn cần người soạn và chủ trì kiểm tra.

## 5. Sử dụng AI

AI được phép:
- Viết lại câu chữ theo văn phong hành chính.
- Bổ sung câu dẫn, câu chuyển ý và diễn giải dựa trên dữ kiện đã có.
- Sắp xếp nội dung thành bố cục biên bản/kết luận dễ đọc.
- Nêu riêng các điểm mâu thuẫn hoặc dữ liệu cần xác minh.

AI không được:
- Bịa đặt sự kiện, người tham dự, phát biểu, nhiệm vụ, đơn vị chịu trách nhiệm, thời hạn hoặc chỉ đạo.
- Suy diễn phương án dẫn đầu thành quyết định đã thông qua.
- Biến ghi chú chưa xác nhận thành kết luận chính thức.
- Tiết lộ danh tính/lựa chọn lá phiếu kín.
- Tự ghi đè bản nháp của thư ký; người dùng phải chủ động chọn sử dụng gợi ý.

## 6. Lịch sử và trách nhiệm

- Lưu lịch sử các lần soạn/sửa và người thực hiện theo cơ chế phiên bản văn bản hiện có.
- Việc cập nhật nguồn sau khi thư ký đã soạn phải tạo cảnh báo để đối chiếu lại, không tự xóa phần biên tập thủ công.
- Lưu dấu vết người trình, người phê duyệt, người phát hành và thời điểm tương ứng.
- Nội dung đã phát hành không được âm thầm thay đổi; việc thay thế/thu hồi phải đi theo quy trình quản lý hiệu lực văn bản.

## 7. Phạm vi triển khai

Quy trình kết luận dùng một cấp phê duyệt cuối là người chủ trì cuộc họp; không thêm bước phê duyệt phát hành của thư ký hoặc Văn phòng. Quy trình biên bản tiếp tục giữ luồng thư ký trình, chủ trì duyệt, thư ký phát hành như hiện hành.
