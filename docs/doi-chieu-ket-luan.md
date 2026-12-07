# Đối chiếu kết luận cuộc họp

Kết luận vẫn được soạn nháp sau khi cuộc họp kết thúc. Khi trình duyệt, chủ trì phê duyệt hoặc phát hành, BE kiểm tra biên bản ở trạng thái DA_PHE_DUYET hoặc DA_PHAT_HANH và kiểm tra lại dữ liệu kết quả. Biên bản và kết luận có quy trình độc lập, không chuyển trạng thái biên bản khi phát hành kết luận.

- `KetLuanCuocHopService`: soạn thảo, truy vấn và điều phối.
- `QuyTrinhKetLuanService`: khóa cuộc họp khi trình, duyệt, trả lại, phát hành.
- `QuyenKetLuanService`: quyền thư ký được bàn giao, chủ trì, phạm vi đọc.
- `DoiChieuKetLuanService`: báo cáo nguồn biên bản, biểu quyết và bầu chọn. Dùng chung tổng hợp kết quả với biên bản, không thay đổi quyền của API gợi ý biên bản.
- Ý kiến trả lại được đọc từ lịch sử của đúng yêu cầu, với fallback dữ liệu cũ, không ghi đè ghi chú trình.

## API

GET /api/cuoc-hop/{id}/ket-luan/doi-chieu: đối chiếu nội dung đã lưu.
POST /api/cuoc-hop/{id}/ket-luan/doi-chieu: đối chiếu bản nháp `{"noiDung":"..."}`, không lưu bản nháp.

Chỉ thư ký được bàn giao hoặc chủ trì của chính cuộc họp được gọi. Báo cáo chứa mã nguồn ổn định (BQ-id/BC-id), loại nguồn, nội dung đã chốt, trạng thái và cảnh báo. Dữ liệu tổng hợp không chứa người đã bỏ phiếu hay lý do phiếu ẩn danh.

## Phạm vi kiểm tra

- Chặn khi biên bản chưa duyệt, nguồn bất thường, mã kết quả không có trong nguồn đã chốt, hoặc các số liệu/kết quả nhận diện được trong khối tham chiếu chuẩn bị thay đổi sai.
- Văn bản diễn đạt tự do, khối thiếu dòng hoặc không theo định dạng chuẩn chỉ được đánh dấu cần xác minh. Không khẳng định đã đối chiếu toàn bộ ngữ nghĩa; tệp đính kèm chưa được phân tích.
- Khi chưa có biểu quyết, bầu chọn, không bắt buộc có khối kết quả.
- Không gọi AI, không dùng API key, không tự sửa văn bản. Cấu trúc báo cáo là nền tảng cho phân tích AI sau này.

Không cần migration. Hồ sơ kết luận đã phát hành không bị thay đổi. Hồ sơ cũ đang ở DA_DUYET nhưng thiếu biên bản đã duyệt cần hoàn tất duyệt biên bản trước khi phát hành; nếu có sai lệch, cần xử lý nghiệp vụ có thẩm quyền, không chỉnh trực tiếp DB.
