-- Chạy một lần trong đúng CSDL hiện có, trước khi khởi động Backend phiên bản mới.
-- Không xóa thành viên/lời mời cũ. NULL nghĩa là chưa có thông tin lịch sử.
ALTER TABLE thanh_vien_cuoc_hop
    ADD COLUMN loai_tham_du VARCHAR(25) NULL,
    ADD COLUMN loai_phan_hoi VARCHAR(20) NULL,
    ADD COLUMN ly_do_phan_hoi VARCHAR(500) NULL,
    ADD COLUMN thoi_gian_phan_hoi DATETIME NULL,
    ADD COLUMN phien_ban_loi_moi INT NOT NULL DEFAULT 0;
