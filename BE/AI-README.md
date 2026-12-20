# AI eMeeting — cấu hình và sử dụng

Các lớp AI nằm trong `com.example.demo.ai`. Gemini được bật mặc định khi Backend khởi động (kể cả khi chạy bằng Eclipse). Cần có API key hợp lệ trong biến môi trường `GEMINI_API_KEY`; không lưu khóa trong mã nguồn hoặc commit lên GitHub.

## Chạy bằng Eclipse

1. Mở **Run > Run Configurations...** và chọn cấu hình Java Application hoặc Spring Boot App của BeApplication.
2. Trong tab **Environment**, thêm biến `GEMINI_API_KEY` với API key thực tế của bạn. Không cần đặt thêm `AI_GEMINI_ENABLED=true`.
3. Nếu trước đây đã khai báo `AI_GEMINI_ENABLED=false`, xóa biến đó hoặc đổi thành `true`.
4. Apply, dừng Backend cũ và Run lại. Kiểm tra log: `Gemini config: enabled=true, keyConfigured=true`.

Log chỉ xác nhận có cấu hình khóa, chưa xác nhận khóa hoặc kết nối Gemini hợp lệ.

## Bật / tắt khi cần

- Mặc định: `ai.gemini.enabled=${AI_GEMINI_ENABLED:true}`.
- Muốn tắt tạm thời: đặt biến môi trường `AI_GEMINI_ENABLED=false` rồi khởi động lại Backend.
- Có thể cấu hình `ai.gemini.transcription-model` và `ai.gemini.analysis-model` theo model được tài khoản hỗ trợ.

Các chức năng AI hiện có (phiên âm, phân tích, tổng hợp ghi chú, hỗ trợ soạn thảo) vẫn sử dụng các luồng kiểm tra quyền, xác nhận gửi dữ liệu và giới hạn hiện có. Bật cấu hình không bỏ qua những kiểm tra này và không tự động gửi toàn bộ dữ liệu lên Gemini. Kết quả AI là dự thảo, không thay thế dữ liệu nghiệp vụ chính thức. Cần kiểm tra kết nối và chạy Maven test trước khi sử dụng với dữ liệu thực tế.
