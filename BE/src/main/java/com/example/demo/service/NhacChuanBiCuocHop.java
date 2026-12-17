package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.example.demo.repository.CuocHopRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class NhacChuanBiCuocHop {
    private final JdbcClient jdbc;
    private final CuocHopRepository cuocHopRepository;
    private final ThongBaoService thongBao;

    public record Nhac(Integer cuocHopId, Integer nguoiDungId, LocalDateTime mocHop, String loai) {}

    @Scheduled(fixedDelayString = "${app.nhac-hop.delay-ms:300000}")
    @Transactional
    public void nhac() {
        LocalDateTime now = QuyTacThoiHanHop.bayGio();
        var ds = jdbc.sql("""
            WITH moc AS (
                SELECT ch.cuoc_hop_id, ch.thu_ky_cuoc_hop_id, ch.nguoi_chu_tri_id, ch.trang_thai,
                  COALESCE((SELECT MIN(l.thoi_gian_bat_dau) FROM lich_hop l WHERE l.cuoc_hop_id=ch.cuoc_hop_id AND l.trang_thai IN ('DE_XUAT','DA_XAC_NHAN')),
                    (SELECT MIN(t.bat_dau) FROM thoi_gian_de_xuat t WHERE t.de_xuat_id=d.de_xuat_id)) AS moc_hop
                FROM cuoc_hop ch LEFT JOIN de_xuat_cuoc_hop d ON d.de_xuat_id=ch.de_xuat_id
                WHERE ch.trang_thai NOT IN ('NHAP','DA_HUY','DA_KET_THUC','DANG_DIEN_RA','TU_CHOI')
            ), nguoi AS (
                SELECT cuoc_hop_id,thu_ky_cuoc_hop_id AS nguoi_dung_id,moc_hop,'NHAC_CHUAN_BI' AS loai FROM moc
                UNION
                SELECT m.cuoc_hop_id,t.nguoi_dung_id,m.moc_hop,'NHAC_CHUAN_BI' FROM moc m JOIN thanh_vien_cuoc_hop t ON t.cuoc_hop_id=m.cuoc_hop_id AND t.vai_tro_tai_cuoc_hop='THU_KY'
                UNION
                SELECT cuoc_hop_id,nguoi_chu_tri_id,moc_hop,'NHAC_CHUAN_BI' FROM moc
                UNION
                SELECT m.cuoc_hop_id,y.thu_ky_tiep_nhan_id,m.moc_hop,'NHAC_CHUAN_BI' FROM moc m JOIN yeu_cau_phe_duyet y ON y.cuoc_hop_id=m.cuoc_hop_id AND y.trang_thai='CHO_DUYET' AND y.loai_yeu_cau IN ('KE_HOACH_CUOC_HOP','LICH_HOP')
                UNION
                SELECT m.cuoc_hop_id,y.nguoi_duyet_id,m.moc_hop,'NHAC_DUYET_HOP' FROM moc m JOIN yeu_cau_phe_duyet y ON y.cuoc_hop_id=m.cuoc_hop_id AND y.trang_thai='CHO_DUYET' AND y.loai_yeu_cau IN ('KE_HOACH_CUOC_HOP','LICH_HOP')
                UNION
                SELECT m.cuoc_hop_id,t.nguoi_dung_id,m.moc_hop,'NHAC_LOI_MOI' FROM moc m JOIN thanh_vien_cuoc_hop t ON t.cuoc_hop_id=m.cuoc_hop_id AND t.trang_thai_moi='CHO_PHAN_HOI' AND t.vai_tro_tai_cuoc_hop='THAM_DU'
                    WHERE EXISTS (SELECT 1 FROM lich_hop l WHERE l.cuoc_hop_id=m.cuoc_hop_id
                        AND l.trang_thai='DA_XAC_NHAN' AND l.thoi_gian_bat_dau>:now)
                      AND NOT EXISTS (SELECT 1 FROM lich_hop l WHERE l.cuoc_hop_id=m.cuoc_hop_id
                        AND l.la_lich_doi=1 AND l.trang_thai='DE_XUAT')
                      AND EXISTS (SELECT 1 FROM yeu_cau_phe_duyet y
                        WHERE y.cuoc_hop_id=m.cuoc_hop_id AND y.loai_yeu_cau='KE_HOACH_CUOC_HOP'
                          AND y.trang_thai='DA_DUYET' AND y.yeu_cau_phe_duyet_id=(
                            SELECT MAX(y2.yeu_cau_phe_duyet_id) FROM yeu_cau_phe_duyet y2
                            WHERE y2.cuoc_hop_id=m.cuoc_hop_id AND y2.loai_yeu_cau='KE_HOACH_CUOC_HOP'))
            )
            SELECT n.* FROM nguoi n JOIN nguoi_dung nd ON nd.nguoi_dung_id=n.nguoi_dung_id AND nd.trang_thai='HOAT_DONG'
            WHERE moc_hop>:now AND moc_hop<=:han
            """).param("now",now).param("han",now.plusDays(2)).query(Nhac.class).list();
        var quaHan = jdbc.sql("""
                WITH cho AS (
                    SELECT ch.cuoc_hop_id, y.nguoi_duyet_id, y.thu_ky_tiep_nhan_id, ch.nguoi_de_xuat_id,
                      COALESCE((SELECT l.thoi_gian_bat_dau FROM lich_hop l WHERE l.cuoc_hop_id=ch.cuoc_hop_id
                        AND l.trang_thai IN ('DE_XUAT','DA_XAC_NHAN') ORDER BY l.lich_hop_id DESC LIMIT 1),
                        (SELECT MIN(t.bat_dau) FROM thoi_gian_de_xuat t WHERE t.de_xuat_id=ch.de_xuat_id)) AS moc_hop
                    FROM cuoc_hop ch JOIN yeu_cau_phe_duyet y ON y.cuoc_hop_id=ch.cuoc_hop_id
                    WHERE y.trang_thai='CHO_DUYET' AND y.loai_yeu_cau='KE_HOACH_CUOC_HOP'
                      AND y.yeu_cau_phe_duyet_id=(SELECT MAX(y2.yeu_cau_phe_duyet_id) FROM yeu_cau_phe_duyet y2
                        WHERE y2.cuoc_hop_id=ch.cuoc_hop_id AND y2.loai_yeu_cau='KE_HOACH_CUOC_HOP')
                      AND ch.trang_thai NOT IN ('NHAP','DA_HUY','DA_KET_THUC','DANG_DIEN_RA','TU_CHOI')
                ), nguoi AS (
                    SELECT cuoc_hop_id,nguoi_duyet_id AS nguoi_dung_id,moc_hop FROM cho
                    UNION SELECT cuoc_hop_id,thu_ky_tiep_nhan_id,moc_hop FROM cho
                    UNION SELECT cuoc_hop_id,nguoi_de_xuat_id,moc_hop FROM cho
                )
                SELECT n.*, 'NHAC_QUA_HAN_DUYET' AS loai FROM nguoi n JOIN nguoi_dung nd
                    ON nd.nguoi_dung_id=n.nguoi_dung_id AND nd.trang_thai='HOAT_DONG'
                WHERE moc_hop<=:now AND moc_hop>=:tu
                """).param("now",now).param("tu",now.minusDays(7)).query(Nhac.class).list();
        var canNhac = new java.util.ArrayList<>(ds);
        canNhac.addAll(quaHan);
        for (Nhac n : canNhac) {
            boolean tre = "NHAC_QUA_HAN_DUYET".equals(n.loai());
            int ngay = tre ? 0 : n.mocHop().isAfter(now.plusDays(1)) ? 2 : 1;
            int inserted = jdbc.sql("INSERT IGNORE INTO lich_su_gui_thong_bao (su_kien,cuoc_hop_id,nguoi_nhan_id,moc_hop,moc_ngay,loai,trang_thai,lan_gui) VALUES ('NHAC_HOP',?,?,?,?,?,'DA_GUI',1)")
                .params(n.cuocHopId(),n.nguoiDungId(),n.mocHop(),ngay,n.loai()).update();
            if (inserted == 0) continue;
            var hop = cuocHopRepository.getReferenceById(n.cuocHopId());
            String title = switch(n.loai()) {
                case "NHAC_QUA_HAN_DUYET" -> "Hồ sơ đã quá giờ dự kiến họp, chưa duyệt";
                case "NHAC_DUYET_HOP" -> "Nhắc xử lý hồ sơ chờ duyệt";
                case "NHAC_LOI_MOI" -> "Nhắc phản hồi lời mời họp";
                default -> "Nhắc chuẩn bị cuộc họp";
            };
            thongBao.guiTheoId(hop,null,n.loai(),title,hop.getTieuDe()+(tre ? " · Đã qua giờ dự kiến tổ chức. Kiểm tra hồ sơ và thống nhất lại lịch nếu cần." : " · Còn không quá "+ngay+" ngày đến giờ họp. Vui lòng hoàn tất công việc."),List.of(n.nguoiDungId()));
        }
    }
}
