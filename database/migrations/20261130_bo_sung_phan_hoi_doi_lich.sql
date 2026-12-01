-- Bổ sung chủ trì và thư ký cho các đề xuất dời lịch đang nhận phản hồi.
-- Giữ nguyên mọi phản hồi đã được ghi nhận.
INSERT INTO phan_hoi_doi_lich (lich_hop_id, nguoi_dung_id)
SELECT l.lich_hop_id, nd.nguoi_dung_id
FROM lich_hop l
JOIN cuoc_hop ch ON ch.cuoc_hop_id = l.cuoc_hop_id
JOIN nguoi_dung nd ON nd.trang_thai = 'HOAT_DONG'
LEFT JOIN thanh_vien_cuoc_hop tv ON tv.cuoc_hop_id = ch.cuoc_hop_id
  AND tv.nguoi_dung_id = nd.nguoi_dung_id
LEFT JOIN phan_hoi_doi_lich p ON p.lich_hop_id = l.lich_hop_id AND p.nguoi_dung_id = nd.nguoi_dung_id
WHERE l.trang_thai = 'DE_XUAT' AND l.la_lich_doi = 1 AND l.thoi_gian_bat_dau > CURRENT_TIMESTAMP
  AND ch.trang_thai = 'DA_DUYET' AND p.nguoi_dung_id IS NULL
  AND (nd.nguoi_dung_id IN (l.nguoi_de_xuat_id, ch.nguoi_chu_tri_id, ch.thu_ky_cuoc_hop_id)
     OR tv.vai_tro_tai_cuoc_hop IN ('CHU_TRI', 'THU_KY', 'THU_KY_CUOC_HOP'));
