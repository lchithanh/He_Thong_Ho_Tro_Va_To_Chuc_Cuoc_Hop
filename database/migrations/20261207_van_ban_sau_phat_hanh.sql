-- Chạy đúng schema Backend đang sử dụng, một lần.
ALTER TABLE bien_ban_cuoc_hop ADD COLUMN lich_su_sau_phat_hanh LONGTEXT NULL;
ALTER TABLE ket_luan_cuoc_hop ADD COLUMN lich_su_sau_phat_hanh LONGTEXT NULL;
