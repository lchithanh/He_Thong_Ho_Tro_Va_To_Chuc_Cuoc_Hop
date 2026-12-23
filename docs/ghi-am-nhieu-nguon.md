# Ghi âm nhiều nguồn trong eMeeting

- Microphone: chọn thiết bị đầu vào (micro ngoài/tai nghe) mặc định trong Windows.
- Tab: mở Meet hoặc ứng dụng web trong Edge/Chrome, chọn tab rồi bật chia sẻ âm thanh.
- Cửa sổ: chọn đúng cửa sổ ứng dụng, chỉ dùng khi trình duyệt cung cấp âm thanh cửa sổ.
- Toàn máy: chọn toàn màn hình và bật chia sẻ âm thanh hệ thống nếu có. Có thể thu âm thanh thông báo và các ứng dụng khác; chỉ sử dụng khi được phép.
- Với nguồn chia sẻ, bật “Ghi thêm microphone của tôi” để trộn tiếng của mình với tiếng từ nguồn. Dùng tai nghe để tránh vọng.

Người dùng phải xác nhận quyền ghi âm, chọn nguồn bằng hộp thoại của trình duyệt. Hệ thống kiểm tra loại nguồn và audio track; không tự động chuyển sang nguồn khác. Chỉ ghi audio bằng MediaRecorder, không lưu video. Khi người dùng ngừng chia sẻ hoặc thiết bị ngắt, dừng và giữ phần đã ghi nếu hợp lệ. Giữ giới hạn 10 phút/10 MiB, nghe lại trước khi gửi AI, không thay đổi Axios, API, database hoặc phân quyền.

HTTPS/localhost, trình duyệt và hệ điều hành phải hỗ trợ. Không thể bảo đảm mọi cửa sổ đều cung cấp audio; nếu thiếu, thử tab hoặc toàn máy. Không ghi các cuộc gọi trái phép.

## Kiểm thử trên Windows + Edge/Chrome
1. Micro mặc định / micro tai nghe: nói thử, nghe lại.
2. Meet có người khác nói, đeo tai nghe: ghi tab, bật chia sẻ âm thanh, nghe lại.
3. Meet + micro: bật thêm micro và nghe lại cả hai.
4. Cửa sổ ứng dụng: bật chia sẻ audio nếu có; nếu không có, phải hiện lỗi.
5. Toàn máy: phát âm thanh thử ngoài tab, bật chia sẻ âm hệ thống, nghe lại.
6. Chọn nhầm loại nguồn, hủy quyền, ngừng chia sẻ, tạm dừng/tiếp tục; kiểm tra lỗi hoặc bản ghi từng phần.
7. Gửi tệp đã xác nhận qua Gemini để phiên âm; nếu HTTP 502 thì kiểm tra riêng dịch vụ AI, không quy lỗi cho ghi âm.

Unit test: `cd FE; node --test src/features/ghi-chu/nguonGhiAm.test.js`.
