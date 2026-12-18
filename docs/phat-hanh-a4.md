# Phát hành văn bản và xuất bản sao A4

- Biên bản vẫn do thư ký tổ chức phát hành sau khi chủ trì duyệt; kết luận do chủ trì phát hành sau khi duyệt. Không thay đổi quyền cũ.
- Bản xem A4 là mặc định, có thể chuyển về bản đọc nội dung. Word và PDF bản sao dùng A4 dọc; Word Times New Roman 13 pt, lề trái 30 mm, trên/dưới 20 mm, phải 15 mm. PDF dùng phông Roboto nhúng hỗ trợ tiếng Việt, có số trang. Không giả lập ký tên hoặc con dấu.
- Phát hành nội dung giữ endpoint cũ. Nếu người dùng chọn PDF chính thức, POST multipart `/api/cuoc-hop/{hop}/van-ban/{loai}/phat-hanh-voi-tep` với trường `tep`. Giới hạn 10 MB, tên tối đa 180 ký tự. Tái sử dụng kiểm tra quyền/phát hành và kho PDF phiên bản 1. Phát hành và lưu PDF cùng giao dịch; lỗi lưu kho phải rollback.
- Không có migration mới. Để phát hành kèm PDF, cơ sở dữ liệu phải có kho `tep_van_ban_phat_hanh` hiện có (migration 20261212). Nếu chưa cấu hình, vẫn có thể phát hành nội dung.
- Bản sao tạo từ nội dung hệ thống, không phải PDF đã ký. Tệp tải lên giữ nguyên byte, không tự chuyển khổ giấy hoặc kiểm chứng chữ ký/nội dung; người phát hành phải kiểm tra A4 và nội dung đã duyệt.
- Kiểm thử tay: tạo biên bản nhiều trang có tiếng Việt, xem A4 và tải Word/PDF; trình duyệt, duyệt, phát hành bởi thư ký; thử tệp sai, không có quyền, kho chưa cấu hình, rồi PDF hợp lệ; kiểm tra bản chính thức phiên bản 1 và thông báo. Lặp với kết luận và chủ trì. Thử xem văn bản thu hồi: không được tải bản sao hiện hành.
- Chạy `node --test src/pages/thuky/xuatVanBan.test.js` trong FE; chạy kiểm thử BE và build FE.
