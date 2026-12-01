# Hệ thống quản lý và hỗ trợ tổ chức cuộc họp

Backend dùng JDK 25, Spring Boot và MySQL 8. Frontend dùng Node.js 24 và Vite.

## Cài mới cơ sở dữ liệu

Tạo cơ sở dữ liệu thử nghiệm bằng MySQL 8 rồi nhập `database/quan_ly_cuoc_hop (18).sql`. Bản mẫu đã có các bảng bầu chọn và nghị quyết của migration ngày 20261122. Sau khi nhập bản mẫu, chạy migration theo thứ tự sau.

1. `20261125_nhom_lien_phong.sql`
2. `20261125_nhom_tham_du_cuoc_hop.sql`
3. `20261125_duyet_hai_buoc_nhom.sql`
4. `20261125_ghi_chu_cuoc_hop.sql`
5. `20261125_de_xuat_cuoc_hop.sql`
6. `20261126_cap_nhat_rang_buoc_duyet_hop_nhom.sql`
7. `20261126_duyet_hop_nhom_theo_muc_dich.sql`
8. Các file từ ngày `20261129` trở đi theo thứ tự tên file.

Với cơ sở dữ liệu đang dùng, sao lưu trước rồi xác định các migration nền đã áp dụng. Với bản sao lưu (24), chỉ cần chạy các file từ 20261129 trở đi theo thứ tự tên file. Nếu đã chạy đến 20261126, chạy `20261125_de_xuat_cuoc_hop.sql` để kiểm tra và bổ sung bảng đề xuất, sau đó chạy các file từ 20261129 trở đi theo thứ tự tên file. Các hồ sơ họp nhóm đang ở bước Văn phòng xét theo tuyến cũ được đưa về lập kế hoạch để thư ký trình lại. Yêu cầu duyệt cũ và lịch sử vẫn nằm trong hồ sơ.

## Chạy và kiểm thử

- Backend trong `BE` dùng `./mvnw test` và `./mvnw spring-boot:run`. Cấu hình kết nối MySQL trong môi trường chạy.
- Frontend trong `FE` dùng `npm ci`, `npm run dev`, `npm run build` và `npm run lint`.

Kiểm thử trên DB thử nghiệm bằng tài khoản riêng cho từng vai trò.

| Ca kiểm thử | Kết quả mong đợi |
|---|---|
| Họp nhóm thường, có phòng chung | Thư ký nhóm chọn phòng còn trống khi lập kế hoạch. Tổ trưởng duyệt kế hoạch. Văn phòng xem lịch phòng để phối hợp. |
| Nhóm do Trưởng phòng lập có khách ngoài hoặc mời cán bộ ngoài nhóm | Tổ trưởng đồng ý chuyển cấp. Lãnh đạo phụ trách nhận hồ sơ. |
| Dời lịch có người từ chối hoặc chưa trả lời | Lịch mới chưa thể chốt. Khi hết hạn, người có thẩm quyền xử lý giữ lịch cũ còn hiệu lực hoặc hủy cuộc họp. |
| Bầu lại trong cuộc họp | Cử tri là thành viên nhóm đang hoạt động. Trạng thái đã bàn giao chỉ xuất hiện sau khi người nhận xác nhận. |
| Kết thúc khi còn phiên mở | Chủ trì đóng các phiên biểu quyết và lượt bầu trước khi kết thúc. |
| Biên bản đã duyệt | Thư ký tổ chức phát hành được. Chủ trì thực hiện duyệt. |
