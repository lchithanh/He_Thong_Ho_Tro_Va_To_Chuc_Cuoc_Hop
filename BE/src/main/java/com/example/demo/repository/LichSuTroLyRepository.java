package com.example.demo.repository;

import com.example.demo.dto.response.LichSuTroLyResponses.Lan;
import com.example.demo.entity.KetQuaXuLyAI;
import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface LichSuTroLyRepository extends Repository<KetQuaXuLyAI, Integer> {

    @Transactional
    @Modifying
    @Query(value = """
            INSERT INTO ket_qua_xu_ly_ai
                (cuoc_hop_id, nguoi_yeu_cau_id, loai_xu_ly, noi_dung_dau_vao, ket_qua_dau_ra, trang_thai, thoi_gian_ket_thuc)
            VALUES (:hop, :nd, :loai, :ma, :noiDung, 'HOAN_THANH', CURRENT_TIMESTAMP)
            """, nativeQuery = true)
    int ghi(
            @Param("hop") Integer hop,
            @Param("nd") Integer nd,
            @Param("loai") String loai,
            @Param("ma") String ma,
            @Param("noiDung") String noiDung);

    @Query("""
            SELECT new com.example.demo.dto.response.LichSuTroLyResponses$Lan(
                k.ketQuaAiId, k.ngayTao, k.noiDungDauVao, k.ketQuaDauRa)
            FROM KetQuaXuLyAI k
            WHERE k.cuocHop.cuocHopId = :hop AND k.nguoiYeuCau.nguoiDungId = :nd
              AND k.loaiXuLy = :loai AND k.trangThai = 'HOAN_THANH'
            ORDER BY k.ketQuaAiId DESC LIMIT 5
            """)
    List<Lan> layLichSu(
            @Param("hop") Integer hop,
            @Param("nd") Integer nd,
            @Param("loai") String loai);
}
