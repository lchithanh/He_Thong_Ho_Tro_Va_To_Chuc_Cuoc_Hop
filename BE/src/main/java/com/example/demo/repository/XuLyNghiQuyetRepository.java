package com.example.demo.repository;

import com.example.demo.dto.response.NghiQuyetResponses.CuocHopCoNghiQuyet;
import com.example.demo.dto.response.NghiQuyetResponses.Muc;
import com.example.demo.entity.NghiQuyet;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface XuLyNghiQuyetRepository extends Repository<NghiQuyet, Integer> {

    @Query("""
            SELECT new com.example.demo.dto.response.NghiQuyetResponses$CuocHopCoNghiQuyet(
                h.cuocHopId, h.tieuDe)
            FROM ThanhVienCuocHop t JOIN t.cuocHop h
            WHERE t.id.nguoiDungId = :nd AND h.trangThai <> 'DA_HUY'
              AND (t.trangThaiThamDu = 'CO_MAT' OR t.trangThaiMoi IN ('CHO_PHAN_HOI', 'DA_XAC_NHAN'))
              AND EXISTS (SELECT n FROM NghiQuyet n WHERE n.cuocHopId = h.cuocHopId AND n.ngayCongBo IS NOT NULL)
            ORDER BY h.cuocHopId DESC
            """)
    List<CuocHopCoNghiQuyet> layCuocHop(@Param("nd") Integer nd);

    String CHON_NGHI_QUYET = """
            SELECT new com.example.demo.dto.response.NghiQuyetResponses$Muc(
                n.nghiQuyetId, n.nghiQuyetChaId, n.cap, n.tieuDe, n.noiDung, n.trangThai,
                n.lyDo, n.taiLieuId, n.ngayCongBo,
                CASE WHEN n.trangThai = 'NHAP' AND n.ngayCongBo IS NULL
                    AND NOT EXISTS (SELECT c FROM NghiQuyet c WHERE c.nghiQuyetChaId = n.nghiQuyetId)
                    AND NOT EXISTS (SELECT b FROM BieuQuyet b WHERE b.nghiQuyetId = n.nghiQuyetId)
                THEN true ELSE false END)
            FROM NghiQuyet n WHERE n.cuocHopId = :hop
            """;

    @Query(CHON_NGHI_QUYET + "AND (:quanLy = true OR n.ngayCongBo IS NOT NULL) ORDER BY n.nghiQuyetId")
    List<Muc> layDanhSach(@Param("hop") Integer hop, @Param("quanLy") boolean quanLy);

    @Query(CHON_NGHI_QUYET + "AND n.nghiQuyetId = :id")
    Optional<Muc> tim(@Param("hop") Integer hop, @Param("id") Integer id);

    @Transactional
    @Modifying
    @Query("""
            UPDATE NghiQuyet n SET n.ngayCongBo = LOCAL DATETIME WHERE n.nghiQuyetId = :id
            """)
    int congBo(@Param("id") Integer id);

    @Transactional
    @Modifying
    @Query("""
            UPDATE NghiQuyet n SET n.tieuDe = :tieuDe, n.taiLieuId = :tep, n.trangThai = 'NHAP',
                n.lyDo = NULL, n.ngayCongBo = NULL WHERE n.nghiQuyetId = :id
            """)
    int capNhat(
            @Param("tieuDe") String tieuDe,
            @Param("tep") Integer tep,
            @Param("id") Integer id);

    @Transactional
    @Modifying
    @Query("""
            DELETE FROM NghiQuyet n WHERE n.cuocHopId = :hop AND n.nghiQuyetId = :id
            """)
    int xoa(@Param("hop") Integer hop, @Param("id") Integer id);

    @Transactional
    @Modifying
    @Query("""
            UPDATE NghiQuyet n SET n.trangThai = :tt WHERE n.cuocHopId = :hop
              AND n.nghiQuyetId = :id AND n.trangThai = 'DANG_BIEU_QUYET'
            """)
    int datTrangThaiTheoCuocHop(
            @Param("tt") String tt,
            @Param("hop") Integer hop,
            @Param("id") Integer id);

    @Transactional
    @Modifying
    @Query("""
            UPDATE NghiQuyet n SET n.trangThai = 'YEU_CAU_CHINH_SUA', n.lyDo = :lyDo
            WHERE n.nghiQuyetId = :id
            """)
    int yeuCauChinhSua(@Param("lyDo") String lyDo, @Param("id") Integer id);

    @Transactional
    @Modifying
    @Query("""
            UPDATE NghiQuyet n SET n.trangThai = 'DANG_BIEU_QUYET'
            WHERE n.nghiQuyetId = :id AND n.cuocHopId = :hop AND n.trangThai = 'NHAP'
              AND n.ngayCongBo IS NOT NULL AND n.taiLieuId IS NOT NULL
            """)
    int ganBieuQuyet(@Param("id") Integer id, @Param("hop") Integer hop);

    @Transactional
    @Modifying
    @Query("""
            UPDATE NghiQuyet n SET n.trangThai = :tt WHERE n.nghiQuyetId = :id
            """)
    int capNhatTrangThai(@Param("tt") String tt, @Param("id") Integer id);
}
