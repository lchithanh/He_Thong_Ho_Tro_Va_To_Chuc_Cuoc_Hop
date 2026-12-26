/**
 * Nghiệp vụ tổ chức cuộc họp.
 *
 * <p>Đọc theo luồng từ đề xuất và lịch họp đến điểm danh, bỏ phiếu và phát hành văn bản.
 * Các lớp QuyTac kiểm tra điều kiện, còn các Service phối hợp truy vấn, giao dịch và thông báo.
 *
 * <p>Ví dụ, BienBanService quản lý nội dung và phiên bản, QuyTrinhBienBanService xử lý
 * các bước trình duyệt, còn QuyenBienBanService kiểm tra người được phép thao tác.
 * Khi sửa quyền, cần đối chiếu cả vai trò của tài khoản và phân công trong từng cuộc họp.
 */
package com.example.demo.service;
