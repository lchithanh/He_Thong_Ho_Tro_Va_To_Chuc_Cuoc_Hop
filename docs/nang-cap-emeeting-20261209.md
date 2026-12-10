# eMeeting — nâng cấp 4 nhóm chức năng và giao diện
Nhánh độc lập từ b317a23. Không nhập lại SQL dump, không thay đổi các bảng hiện có. Không bổ sung giao nhiệm vụ sau họp theo yêu cầu.
## Cài đặt
1. Sao lưu DB hiện tại rồi chạy `database/migrations/20261209_phien_ban_ket_luan.sql` trên schema `quan_ly_cuoc_hop_v2`. Script chỉ thêm 1 bảng.
2. Khởi động BE và FE theo README gốc.
3. Tùy chọn AI: đặt `EMEETING_AI_URL` (HTTPS endpoint chat completions của đơn vị), `EMEETING_AI_MODEL`, `EMEETING_AI_KEY` ở môi trường BE. Không commit khóa. Mặc định chỉ có tổng hợp nội bộ; gửi dữ liệu AI cần xác nhận của người dùng và chính sách đơn vị cho phép.
## Luồng kiểm tra
- Thư ký lập lịch: chọn ngày, thời lượng, tìm giờ; chọn gợi ý, kiểm tra phòng và lưu qua luồng sẵn có. Gợi ý xét 5 ngày, giờ 08:00–17:00, số người nội bộ có lịch đã xác nhận, sức chứa và phòng đang hoạt động. Không đảm bảo lịch khách ngoài; kiểm tra cuối trước lưu.
- Sổ thư ký trong phòng họp: tìm nội dung, lọc ý chốt, xem phiên bản ghi chú, điều khiển biểu quyết/bầu chọn theo quyền hiện có.
- Cuộc họp đã kết thúc: thư ký soạn biên bản/kết luận; thử tổng hợp nội bộ và chèn vào nháp. AI không tự lưu hoặc phát hành. Kết luận chỉ lấy ý chủ trì chốt và kết quả đã chốt.
- Lịch sử soạn kết luận: mỗi lần nội dung thay đổi lưu bản, cho thư ký/chủ trì so sánh hai bản. Lịch sử biên bản và hiệu lực sau phát hành dùng cơ chế cũ. Bản cũ trước migration không có lịch sử đầy đủ, chỉ chụp bản hiện tại tại lần sửa đầu.
- Giao diện: teal, mật độ gọn, lưới lịch tuần cột ngày mặc định, lọc trạng thái/phòng; giữ chế độ ngang.
## Kiểm chứng
`cd FE && npm ci && npm run build && node --test src/lichhop/lichHopHienThi.test.js`
`cd BE && bash mvnw test`
Cần kiểm tra với DB thử nghiệm và tài khoản từng vai trò trước triển khai sản xuất.

## Đợt 2 — lịch họp, gợi ý lịch và đối chiếu văn bản
- Lịch có chế độ tháng, ngày, tuần, dạng danh sách (mặc định cho màn hình hẹp), chú giải trạng thái, đếm lịch trong khoảng đang xem. Tìm kiếm không phân biệt dấu tiếng Việt. Sửa xếp hàng khi nhiều cụm lịch trùng nhau.
- Gợi ý lịch tính chủ trì, thư ký, thành viên chưa phản hồi/đã xác nhận và khách mời chưa từ chối/hủy; xếp hạng bằng số người nội bộ bận (không đếm trùng). Chỉ đề xuất phòng sẵn sàng, đủ sức chứa và chưa bị đặt trong khung giờ. Không thay thế quy trình xác nhận lịch.
- So sánh phiên bản biên bản và kết luận theo dòng; đánh dấu thêm/bỏ, có bộ lọc chỉ xem thay đổi. Không tự khôi phục.
- Trợ lý cho phép tổng hợp biên bản dù chưa có ghi chú (vẫn có điểm danh/kết quả đã chốt nếu có). Cho xem nguồn trước khi gửi AI, xác nhận trước khi gửi và từ chối nếu mã băm nguồn thay đổi. AI chỉ mở khi cấu hình HTTPS, model và khóa; không tự xuất bản.
- Không bổ sung bảng hay migration mới so với đợt 1; không bổ sung giao nhiệm vụ sau họp.
- Kiểm tra: `cd FE && npm run build && npm run lint && node --test src/lichhop/lichHopHienThi.test.js src/utils/soSanhVanBan.test.js`. Backend có bài test JUnit cho bộ xếp hạng. Bộ xếp hạng Java độc lập đã chạy qua; test Spring Boot/MySQL đầy đủ chưa chạy được vì Maven Central không truy cập được từ môi trường kiểm tra và dự án yêu cầu JDK 25.

## Bản chỉnh giao diện ghi chú và biên bản sau kiểm thử
- Sổ thư ký: giữ danh sách bên trái và biểu mẫu ghi chú bên phải; tùy chọn mở rộng danh sách hoặc tập trung soạn, tìm không dấu, xem nhiều ghi chú, lưu nhanh Ctrl+Enter. Các thao tác biểu quyết/bầu chọn hiện có được giữ lại.
- Biên bản: giữ cách đưa ghi chú và chèn từng kết quả đã chốt; tăng vùng soạn, có chế độ hai cột/soạn rộng/xem A4 rộng. Ghi chú gốc, đối chiếu từng kết quả, trợ lý AI và lịch sử phiên bản là các mục mở rộng khi cần.
- Sửa đối chiếu tiêu đề nguồn BQ/BC của trợ lý (hỗ trợ cả mã cũ và mã có tiền tố khớp ID); vẫn chặn thiếu, trùng hoặc sai kết quả. Chặn chèn lặp nguồn ghi chú/kết quả. Trợ lý chỉ thay nội dung chính thức sau xác nhận, không tự lưu. Văn bản cũ trùng nội dung không bị tự sửa.
- Không cần migration mới. Kiểm thử Frontend 13 bài và bộ so sánh Java độc lập 5 trường hợp; cần kiểm thử tích hợp BE/MySQL tại máy triển khai.

## Đồng bộ lại sổ tay theo nhánh refactor của người dùng
- Nguồn giao diện: commit `97bd5cde1800203e56602f7705beb8c868f42555` (Expand notebook canvas and compact note timeline) trên `refactor/frontend-react-tailwind`. Chỉ tích hợp giao diện/tiện ích, không merge toàn bộ nhánh.
- Sổ tay thay bố cục hai cột cố định bằng nhật ký phẳng theo thứ tự ghi nhận: nhóm theo chủ đề/người phát biểu, ô ghi nhanh cuối trang, tìm không dấu, lọc nội dung chốt, chỉnh sửa tại dòng, xóa có 6 giây hoàn tác. Phiên bản ghi chú vẫn gửi đến API để kiểm tra xung đột.
- Enter lưu (không lưu khi bộ gõ đang ghép dấu), Shift+Enter xuống dòng, Alt+1–9 chọn người, Ctrl+Shift+D chuyển chế độ chủ trì chốt. Chế độ tập trung/sáng tối, công cụ bên cạnh chỉ mở khi cần. Văn bản đang gõ được giữ khi chuyển mục trong phòng họp.
- Thông tin họp tham khảo cách chia mục của dự án khoa: mục tiêu, thành phần, lịch/địa điểm, chương trình. Hồ sơ đề xuất hiển thị thời gian thực tế tách khỏi thời gian dự kiến. Có thể chọn mục nghị trình rõ ràng làm chủ đề ghi chú.
- Xem trước dự thảo từ ghi chú đã lưu, không ghi đè biên bản. Giữ nguyên luồng soạn biên bản chính thức, quyền biểu quyết/bầu chọn, đối chiếu nguồn, AI, backend và DB. Không thêm giao nhiệm vụ.
- Kiểm thử: `cd FE && node --test $(find src -name '*.test.js') && npm run lint && npm run build`. 18 bài test JS thành công; lint có cảnh báo, không lỗi; build thành công. Chưa chạy thử với MySQL/tài khoản thật.

## Bố cục eMeeting lấy cảm hứng từ Smart Meeting
- Sidebar navy, logo eMeeting riêng, header trắng hiển thị tên hệ thống, màn hình hiện tại, tìm chức năng, thông báo, phòng ban và quyền người dùng. Giữ toàn bộ nhóm menu, badge công việc và khả năng thu gọn.
- Trang tổng quan: lời chào theo tài khoản thật, bốn thẻ thống kê hồ sơ dùng dữ liệu hiện có, tiếp theo là công việc chờ xử lý, hồ sơ gần đây và lịch sắp tới. Không thêm bộ đếm giả hoặc nhiệm vụ sau họp.
- Lịch tuần mặc định toàn chiều rộng, thanh điều hướng ngày và chế độ lịch rõ ràng; nút Lịch trong ngày để mở cột phụ, tìm kiếm và lọc phòng/trạng thái ở hàng trên. Màu xanh lá lịch xác nhận, vàng nhạt lịch đề xuất; giữ trạng thái từ chối/hủy/thay thế, lưới tháng, danh sách, giờ ngang và thao tác theo quyền.
- Đồng bộ màu điều hướng phòng họp/quản trị và nút chính; giữ màu ngữ nghĩa thành công, lỗi, cảnh báo, giao diện sổ tay và luồng biên bản.
- Không sửa API/nghiệp vụ/SQL. Kiểm tra: `cd FE && npm run build && npm run lint && node --test $(find src -name '*.test.js') && node scripts/kiem-tra-bo-cuc.mjs`. Render kiểm tra bằng dữ liệu giả lập, chưa kiểm tra trực quan trên Chrome/MySQL thực tế.
