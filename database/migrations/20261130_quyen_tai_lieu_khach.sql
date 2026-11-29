-- Quyền chia sẻ gắn với từng lời mời. Cấp lại quyền cũ theo đúng người nhận.
CREATE TABLE IF NOT EXISTS quyen_tai_lieu_khach (
    khach_moi_cuoc_hop_id INT NOT NULL,
    tai_lieu_id INT NOT NULL,
    PRIMARY KEY (khach_moi_cuoc_hop_id, tai_lieu_id),
    CONSTRAINT fk_qtlk_loi_moi FOREIGN KEY (khach_moi_cuoc_hop_id)
        REFERENCES khach_moi_cuoc_hop (khach_moi_cuoc_hop_id) ON DELETE CASCADE,
    CONSTRAINT fk_qtlk_tai_lieu FOREIGN KEY (tai_lieu_id)
        REFERENCES tai_lieu_cuoc_hop (tai_lieu_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
