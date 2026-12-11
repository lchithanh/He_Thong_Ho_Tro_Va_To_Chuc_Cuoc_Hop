# AI eMeeting — đợt 1

Các lớp AI nằm trong `com.example.demo.ai`. Mặc định tắt; đặt `GEMINI_API_KEY` và `AI_GEMINI_ENABLED=true` trong môi trường tiến trình BE. Có thể cấu hình `ai.gemini.transcription-model` và `ai.gemini.analysis-model`. Không commit khóa.

Chưa có endpoint HTTP, lưu DB hoặc tích hợp UI. Chỉ gọi service sau khi kiểm tra quyền cuộc họp, đồng ý gửi dữ liệu ra ngoài và hạn mức. Kết quả AI là dự thảo, không thay thế dữ liệu chính thức. Giới hạn inline nội bộ 10 MiB; chỉ M4A đã được kiểm thử trực tiếp. Không tự retry để tránh chi phí lặp. Cần chạy Maven test trước khi sử dụng.
