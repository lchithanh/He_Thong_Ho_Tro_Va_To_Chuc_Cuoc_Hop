package com.example.demo.repository;

import com.example.demo.dto.response.NghiQuyetResponses.CuocHopCoNghiQuyet;
import com.example.demo.dto.response.NghiQuyetResponses.Muc;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class NghiQuyetRepository {
    private final JdbcClient jdbc;

    private static final String CHON_NGHI_QUYET = """
            SELECT nq.*, (nq.trang_thai = 'NHAP' AND nq.ngay_cong_bo IS NULL
                AND NOT EXISTS (SELECT 1 FROM nghi_quyet con WHERE con.nghi_quyet_cha_id = nq.nghi_quyet_id)
                AND NOT EXISTS (SELECT 1 FROM bieu_quyet bq WHERE bq.nghi_quyet_id = nq.nghi_quyet_id)) AS co_the_xoa
            FROM nghi_quyet nq
            """;

    public List<CuocHopCoNghiQuyet> layCuocHop(Integer nguoiDungId) {
        return jdbc.sql("""
                SELECT ch.cuoc_hop_id, ch.tieu_de FROM cuoc_hop ch
                JOIN thanh_vien_cuoc_hop tv ON tv.cuoc_hop_id = ch.cuoc_hop_id
                WHERE tv.nguoi_dung_id = ? AND ch.trang_thai <> 'DA_HUY'
                  AND (tv.trang_thai_tham_du = 'CO_MAT'
                       OR tv.trang_thai_moi IN ('CHO_PHAN_HOI', 'DA_XAC_NHAN'))
                  AND EXISTS (SELECT 1 FROM nghi_quyet nq
                    WHERE nq.cuoc_hop_id = ch.cuoc_hop_id AND nq.ngay_cong_bo IS NOT NULL)
                ORDER BY ch.cuoc_hop_id DESC
                """).param(nguoiDungId).query(CuocHopCoNghiQuyet.class).list();
    }

    public List<Muc> layDanhSach(Integer cuocHopId, boolean duocQuanLy) {
        return jdbc.sql(CHON_NGHI_QUYET + """
                WHERE cuoc_hop_id = ?
                AND (? OR ngay_cong_bo IS NOT NULL)
                ORDER BY nghi_quyet_id
                """).params(cuocHopId, duocQuanLy).query(Muc.class).list();
    }

    public int congBo(Integer id) {
        return jdbc
                .sql(
                        "UPDATE nghi_quyet SET ngay_cong_bo = CURRENT_TIMESTAMP WHERE nghi_quyet_id = ?")
                .param(id)
                .update();
    }

    public int tao(
            Integer cuocHopId,
            Integer chaId,
            Integer cap,
            String tieuDe,
            Integer taiLieuId,
            KeyHolder khoa) {
        return jdbc
                .sql("""
                INSERT INTO nghi_quyet (cuoc_hop_id, nghi_quyet_cha_id, cap, tieu_de, noi_dung, tai_lieu_id)
                VALUES (:hop, :cha, :cap, :tieuDe, '', :taiLieuId)
                """)
                .param("hop", cuocHopId)
                .param("cha", chaId, java.sql.Types.INTEGER)
                .param("cap", cap)
                .param("tieuDe", tieuDe)
                .param("taiLieuId", taiLieuId)
                .update(khoa, "nghi_quyet_id");
    }

    public int capNhat(String tieuDe, Integer taiLieuId, Integer id) {
        return jdbc.sql("""
                UPDATE nghi_quyet SET tieu_de = ?, tai_lieu_id = ?, trang_thai = 'NHAP',
                ly_do = NULL, ngay_cong_bo = NULL WHERE nghi_quyet_id = ?
                """).params(tieuDe, taiLieuId, id).update();
    }

    public int xoa(Integer cuocHopId, Integer id) {
        return jdbc
                .sql("DELETE FROM nghi_quyet WHERE cuoc_hop_id = ? AND nghi_quyet_id = ?")
                .params(cuocHopId, id)
                .update();
    }

    public int datTrangThaiTheoCuocHop(String trangThai, Integer cuocHopId, Integer id) {
        return jdbc
                .sql(
                        "UPDATE nghi_quyet SET trang_thai = ? WHERE cuoc_hop_id = ? AND nghi_quyet_id = ? AND trang_thai = 'DANG_BIEU_QUYET'")
                .params(trangThai, cuocHopId, id)
                .update();
    }

    public int yeuCauChinhSua(String lyDo, Integer id) {
        return jdbc
                .sql(
                        "UPDATE nghi_quyet SET trang_thai = 'YEU_CAU_CHINH_SUA', ly_do = ? WHERE nghi_quyet_id = ?")
                .params(lyDo, id)
                .update();
    }

    public int ganBieuQuyet(Integer id, Integer cuocHopId) {
        return jdbc.sql("""
                UPDATE nghi_quyet SET trang_thai = 'DANG_BIEU_QUYET'
                WHERE nghi_quyet_id = ? AND cuoc_hop_id = ? AND trang_thai = 'NHAP' AND ngay_cong_bo IS NOT NULL AND tai_lieu_id IS NOT NULL
                """).params(id, cuocHopId).update();
    }

    public Optional<Muc> tim(Integer cuocHopId, Integer id) {
        return jdbc
                .sql(CHON_NGHI_QUYET + " WHERE cuoc_hop_id = ? AND nghi_quyet_id = ?")
                .params(cuocHopId, id)
                .query(Muc.class)
                .optional();
    }

    public int capNhatTrangThai(String trangThai, Integer id) {
        return jdbc
                .sql("UPDATE nghi_quyet SET trang_thai = ? WHERE nghi_quyet_id = ?")
                .params(trangThai, id)
                .update();
    }
}
