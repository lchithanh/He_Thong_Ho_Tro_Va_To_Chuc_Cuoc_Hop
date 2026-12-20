# AI soạn thảo biên bản cuộc họp

## Mục tiêu nghiệp vụ
AI hỗ trợ thư ký tổng hợp nguồn cuộc họp thành dự thảo; thư ký kiểm tra, biên tập và quyết định nội dung cuối cùng. AI không tạo biên bản chính thức, không trình duyệt và không phát hành.

## Nguồn được sử dụng
- Tất cả ghi chú đã lưu của cuộc họp, gồm chủ đề, người phát biểu, ý kiến chính và nội dung chủ trì chốt.
- Chế độ nhanh chỉ dùng ghi chú; chế độ chuyên sâu dùng thêm tất cả phiên âm đã lưu. Nếu có bản hiệu chỉnh thì dùng bản hiệu chỉnh; bản gốc vẫn được giữ nguyên trong hồ sơ phiên âm.
- Điểm danh và thông tin cuộc họp từ dữ liệu nội bộ.
- Chỉ các kết quả biểu quyết/bầu chọn đã đóng hoặc chốt, lấy từ dịch vụ nghiệp vụ hiện có.
- Ghi âm không được gửi trực tiếp trong yêu cầu tạo biên bản. Thư ký phải tải ghi âm lên, có xác nhận đồng ý gửi AI và chạy phiên âm trước; dự thảo dùng phiên âm đã lưu.

## Backend đã bổ sung
- POST /api/ai/cuoc-hop/{cuocHopId}/bien-ban/du-thao: tạo dự thảo, yêu cầu dongYGuiAI=true; cheDo=NHANH hoặc CHUYEN_SAU (nếu không gửi chế độ thì mặc định chuyên sâu để tương thích client cũ); taoLai=true để bỏ qua cache.
- GET /api/ai/cuoc-hop/{cuocHopId}/bien-ban/du-thao: xem 20 dự thảo gần nhất của người yêu cầu.
- Kiểm tra quyền truy cập hồ sơ AI, trạng thái cuộc họp đã kết thúc, cấu hình nhà cung cấp, giới hạn kích thước dữ liệu và giới hạn số yêu cầu đồng thời.
- Kết quả lưu trong ket_qua_xu_ly_ai với loại SOAN_THAO_BIEN_BAN. Không thêm bảng nghiệp vụ mới và không tự tạo BienBanCuocHop.

## Frontend đã bổ sung
- Khu vực AI soạn thảo trong màn hình biên bản thư ký.
- Thư ký xác nhận đồng ý gửi dữ liệu trước khi gọi AI.
- Dự thảo được lưu lịch sử; thư ký chủ động nhấn Dùng dự thảo này để đưa vào trình soạn thảo; chỉ khi thư ký nhấn lưu thì mới trở thành nội dung biên bản và tạo phiên bản chính thức trong phien_ban_bien_ban.
- Hỗ trợ xuất DOCX từ nội dung đang soạn.
- Hỗ trợ đọc văn bản từ DOCX, so sánh các dòng thêm/xóa với nội dung đang soạn và yêu cầu thư ký xác nhận trước khi lưu thành phiên bản mới.
- Việc nhập DOCX hiện trích xuất nội dung văn bản, không bảo toàn định dạng Word, ảnh, chữ ký số, header/footer hay bố cục bảng phức tạp. Bản so sánh hiện là so sánh dòng, không phải so sánh ngữ nghĩa.

## Nguyên tắc kiểm soát
- AI có thể viết lại, sắp xếp, thêm câu dẫn và diễn giải hành chính; không bịa người, phát biểu, số liệu, thời gian, quyết định hoặc nhiệm vụ.
- Không suy diễn thông qua từ phương án dẫn đầu hay số phiếu.
- Kết quả BQ/BC đã chốt là dữ liệu nghiệp vụ có thẩm quyền; backend chèn nguyên văn từ nguồn, không gửi kết quả có cấu trúc sang Gemini. Nguồn bất thường được đánh dấu để thư ký xử lý.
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
## Tối ưu độ trễ
- NHANH: giới hạn đầu vào AI 40.000 ký tự, timeout 45 giây; không lấy phiên âm. CHUYEN_SAU: 180.000 ký tự, timeout 120 giây. Đây là giới hạn HTTP, không phải cam kết thời gian hoàn thành.
- Không retry/fallback tự động cho soạn biên bản; các luồng AI khác giữ nguyên.
- Cả hai chế độ chỉ gửi ghi chú/phiên âm tương ứng đến Gemini; thông tin cuộc họp, số điểm danh và kết quả bỏ phiếu được ghép tại backend. Nếu chỉ có kết quả đã chốt, tạo dự thảo từ hệ thống không gọi Gemini.
- Dùng SHA-256 của snapshot nguồn, chế độ, model và phiên bản mẫu để tìm bản đã lưu của đúng người yêu cầu; mặc định dùng lại nếu không thay đổi. Không cần migration.
- Khi đang đợi, thư ký vẫn có thể chỉnh sửa/lưu; dự thảo chỉ được chèn khi nhấn nút dùng bản này. Chưa triển khai job bền vững hoặc thông báo WebSocket cho AI.
- Kiểm thử thực tế: chọn nhanh trên cùng cuộc họp, kiểm tra dòng Gemini durationMs/totalTokens; gọi lần thứ hai không đổi nguồn, thấy thông báo dùng lại và không phát sinh request Gemini. Chọn chuyên sâu để kiểm tra phiên âm, sửa nguồn và xác nhận không dùng lại sai.
