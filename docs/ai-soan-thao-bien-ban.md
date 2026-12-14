# AI soạn thảo biên bản cuộc họp

## Mục tiêu nghiệp vụ
AI hỗ trợ thư ký tổng hợp nguồn cuộc họp thành dự thảo; thư ký kiểm tra, biên tập và quyết định nội dung cuối cùng. AI không tạo biên bản chính thức, không trình duyệt và không phát hành.

## Nguồn được sử dụng
- Tất cả ghi chú đã lưu của cuộc họp, gồm chủ đề, người phát biểu, ý kiến chính và nội dung chủ trì chốt.
- Tất cả phiên âm đã lưu. Nếu có bản hiệu chỉnh thì dùng bản hiệu chỉnh; bản gốc vẫn được giữ nguyên trong hồ sơ phiên âm.
- Điểm danh và thông tin cuộc họp từ dữ liệu nội bộ.
- Chỉ các kết quả biểu quyết/bầu chọn đã đóng hoặc chốt, lấy từ dịch vụ nghiệp vụ hiện có.
- Ghi âm không được gửi trực tiếp trong yêu cầu tạo biên bản. Thư ký phải tải ghi âm lên, có xác nhận đồng ý gửi AI và chạy phiên âm trước; dự thảo dùng phiên âm đã lưu.

## Backend đã bổ sung
- POST /api/ai/cuoc-hop/{cuocHopId}/bien-ban/du-thao: tạo dự thảo từ toàn bộ nguồn, yêu cầu dongYGuiAI=true.
- GET /api/ai/cuoc-hop/{cuocHopId}/bien-ban/du-thao: xem 20 dự thảo gần nhất của người yêu cầu.
- Kiểm tra quyền truy cập hồ sơ AI, trạng thái cuộc họp đã kết thúc, cấu hình nhà cung cấp, giới hạn kích thước dữ liệu và giới hạn số yêu cầu đồng thời.
- Kết quả lưu trong ket_qua_xu_ly_ai với loại SOAN_THAO_BIEN_BAN. Không thêm bảng nghiệp vụ mới và không tự tạo BienBanCuocHop.

## Frontend đã bổ sung
- Khu vực AI soạn thảo trong màn hình biên bản thư ký.
- Thư ký xác nhận đồng ý gửi dữ liệu trước khi gọi AI.
- Dự thảo được đưa vào trình soạn thảo để thư ký kiểm tra; chỉ khi thư ký nhấn lưu thì mới trở thành nội dung biên bản và tạo phiên bản chính thức trong phien_ban_bien_ban.
- Hỗ trợ xuất DOCX từ nội dung đang soạn.
- Hỗ trợ đọc văn bản từ DOCX, so sánh các dòng thêm/xóa với nội dung đang soạn và yêu cầu thư ký xác nhận trước khi lưu thành phiên bản mới.
- Việc nhập DOCX hiện trích xuất nội dung văn bản, không bảo toàn định dạng Word, ảnh, chữ ký số, header/footer hay bố cục bảng phức tạp. Bản so sánh hiện là so sánh dòng, không phải so sánh ngữ nghĩa.

## Nguyên tắc kiểm soát
- AI có thể viết lại, sắp xếp, thêm câu dẫn và diễn giải hành chính; không bịa người, phát biểu, số liệu, thời gian, quyết định hoặc nhiệm vụ.
- Không suy diễn thông qua từ phương án dẫn đầu hay số phiếu.
- Kết quả BQ/BC đã chốt là dữ liệu nghiệp vụ có thẩm quyền; AI chỉ diễn đạt lại.
- Danh sách công việc AI nhận diện là dự kiến, không tạo nhiệm vụ chính thức.
- Thư ký toàn quyền biên tập và phải xác nhận bản DOCX sau khi xem phần thay đổi.
- Trước khi trình, hệ thống vẫn chạy đối chiếu BQ/BC bằng DoiChieuBienBanService; kiểm tra này độc lập với so sánh dòng DOCX.
- Không tự động ghi đè bản đã phát hành. Bản DOCX đã nhập được lưu thành phiên bản mới thông qua luồng lưu biên bản hiện có.

## Việc còn lại trước khi nghiệm thu
1. Chạy Maven test và FE lint/build trên máy phát triển.
2. Kiểm thử với cuộc họp có ghi chú, nhiều phiên âm, nhiều kết quả BQ/BC, cả dữ liệu thiếu và dữ liệu mâu thuẫn.
3. Kiểm thử DOCX nhiều đoạn, bảng, danh sách, ký tự tiếng Việt, file hỏng và file quá dung lượng.
4. Hoàn thiện đối chiếu ngữ nghĩa cho DOCX, bao gồm cảnh báo thay đổi dữ kiện quan trọng trước khi thư ký xác nhận.
5. Kiểm thử bảo mật/riêng tư và chính sách đồng ý gửi dữ liệu hành chính đến nhà cung cấp AI.