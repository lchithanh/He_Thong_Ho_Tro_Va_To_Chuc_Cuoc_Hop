START TRANSACTION;

UPDATE nhom_lien_phong_de_xuat dx
JOIN nhom_lien_phong n ON n.nhom_id = dx.nhom_id
SET dx.to_truong_khi_gui_id = n.truong_nhom_id
WHERE dx.to_truong_khi_gui_id IS NULL;

UPDATE cuoc_hop ch
JOIN nhom_lien_phong_de_xuat dx ON dx.cuoc_hop_id = ch.cuoc_hop_id
LEFT JOIN de_xuat_cuoc_hop dt ON dt.cuoc_hop_nguon_id = ch.cuoc_hop_id
LEFT JOIN yeu_cau_phe_duyet yc ON yc.cuoc_hop_id = ch.cuoc_hop_id
    AND yc.loai_yeu_cau = 'KE_HOACH_CUOC_HOP' AND yc.trang_thai = 'CHO_DUYET'
SET ch.buoc_xu_ly_hien_tai = 'LAP_KE_HOACH',
    dt.buoc_xu_ly_hien_tai = 'LAP_KE_HOACH',
    yc.trang_thai = 'DA_HUY'
WHERE ch.trang_thai = 'DANG_CHUAN_BI'
  AND ch.buoc_xu_ly_hien_tai IN ('CHO_VAN_PHONG_DUYET', 'CHO_THU_KY_LANH_DAO', 'THU_KY_LANH_DAO_XU_LY');

COMMIT;
