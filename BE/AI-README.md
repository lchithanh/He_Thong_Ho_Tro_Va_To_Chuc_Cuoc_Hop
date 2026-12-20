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


## Ghi âm cuộc họp Google Meet (Edge/Chrome)
Trong hồ sơ AI, chọn Microphone cho họp trực tiếp; chọn Âm thanh tab Google Meet để thu người khác; hoặc Google Meet + microphone để thu cả tiếng của mình. Sau khi thông báo và có quyền ghi âm, chọn đúng tab Meet trong hộp thoại trình duyệt và bật chia sẻ âm thanh tab. Hệ thống chỉ ghi track âm thanh, không lưu hình ảnh chia sẻ. Nếu không có track audio, không bắt đầu ghi; khi dừng chia sẻ hoặc mất nguồn, kết thúc bản ghi. Tính năng phụ thuộc trình duyệt, phải thử thực tế trên máy sử dụng. Tín hiệu âm thanh là chỉ báo tương đối, không phải nhận diện lời nói.

Nghe bản ghi đã chọn trước khi đồng ý gửi Gemini; thử 15–30 giây với hai người. Nếu file im lặng, kiểm tra nguồn hoặc chọn lại tab, không gửi đi phiên âm. Nếu nghe rõ nhưng vẫn HTTP 502, đối chiếu log Backend model/HTTP/finishReason, không chia sẻ API key hoặc nội dung nhạy cảm. `AI_RESPONSE_INVALID` chỉ nói phản hồi Gemini không hợp lệ; không chứng minh bản ghi im lặng. Model phiên âm chuyên dụng nhận audio-only và `generationConfig.audioTranscriptionConfig.mode=VERBATIM`. Có thể cấu hình model bằng AI_GEMINI_TRANSCRIPTION_MODEL và AI_GEMINI_TRANSCRIPTION_FALLBACK_MODEL. Không đổi mặc định hoặc tự retry phản hồi rỗng. Cần thử Gemini bằng API key và bản ghi có quyền gửi; unit test mock không thay cho thử provider thật.

Kiểm thử: chọn tab không bật audio (phải báo lỗi); thu tab + mic (nghe hai nguồn); dừng chia sẻ từ thanh trình duyệt (không tiếp tục thu ngầm); tạm dừng/tiếp tục; kết thúc rồi nghe bản ghi trước tải lên; lỗi phiên âm không làm mất file đã upload. Phiên âm vẫn là chức năng theo từng bản ghi, không streaming trực tiếp.
