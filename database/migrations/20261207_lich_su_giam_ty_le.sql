CREATE TABLE lich_su_giam_ty_le_tham_du (
    cuoc_hop_id INT NOT NULL,
    thu_tu INT NOT NULL,
    thoi_diem DATETIME(6) NOT NULL,
    co_mat_truoc INT NOT NULL,
    tong_moi_truoc INT NOT NULL,
    co_mat INT NOT NULL,
    tong_moi INT NOT NULL,
    nguong INT NOT NULL,
    nguoi_ghi_nhan_id INT NOT NULL,
    PRIMARY KEY (cuoc_hop_id, thu_tu),
    CONSTRAINT fk_giam_ty_le_cuoc_hop FOREIGN KEY (cuoc_hop_id) REFERENCES cuoc_hop(cuoc_hop_id) ON DELETE CASCADE
);
