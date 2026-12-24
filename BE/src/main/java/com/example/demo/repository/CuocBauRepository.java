package com.example.demo.repository;

import com.example.demo.dto.request.BauChonRequests.CauHinhVong;
import com.example.demo.dto.response.BauChonResponses.CuocBau;
import com.example.demo.dto.response.BauChonResponses.LuotCanBau;
import com.example.demo.repository.projection.BauChonProjection.VongDangMo;
import com.example.demo.repository.projection.QuyTacKetThucCuocHopProjection.Luot;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface CuocBauRepository extends Repository<com.example.demo.entity.CuocBau, Integer> {

    String CHON_CUOC_BAU = """
            SELECT new com.example.demo.dto.response.BauChonResponses$CuocBau(
                b.cuocBauId, b.tieuDe, b.choDeCu, b.trangThaiDeCu, b.gioiHanDeCu,
                b.kieuDeCu, b.lyDoHuyDeCu, b.cheDoBauChon)
            FROM CuocBau b WHERE b.cuocHop.cuocHopId = :hop
            """;

    @Query(CHON_CUOC_BAU + "ORDER BY b.cuocBauId DESC")
    List<CuocBau> layDanhSach(@Param("hop") Integer hop);

    @Query(CHON_CUOC_BAU + "ORDER BY b.cuocBauId")
    List<CuocBau> layCuocBauTongHop(@Param("hop") Integer hop);

    @Query(CHON_CUOC_BAU + "AND b.cuocBauId = :bau")
    Optional<CuocBau> timCuocBau(@Param("bau") Integer bau, @Param("hop") Integer hop);

    @Query(CHON_CUOC_BAU + "AND b.trangThaiDeCu = 'DANG_DE_CU'")
    List<CuocBau> layDeCuDangMo(@Param("hop") Integer hop);

    @Query("""
            SELECT c.nguoiDungId FROM CuTriDeCu c WHERE c.cuocBauId = :bau
            """)
    List<Integer> layCuTriDeCu(@Param("bau") Integer bau);

    @Query("""
            SELECT COUNT(d) FROM DeCuUngVien d JOIN UngVienBau u ON u.ungVienId = d.ungVienId
            WHERE u.cuocBau.cuocBauId = :bau AND d.nguoiDeCuId = :nguoi
            """)
    Integer demDeCu(@Param("bau") Integer bau, @Param("nguoi") Integer nguoi);

    @Query("""
            SELECT u.ungVienId FROM UngVienBau u WHERE u.cuocBau.cuocBauId = :bau AND u.nguoiDungId = :nguoi
            """)
    Optional<Integer> timUngVienNoiBo(@Param("bau") Integer bau, @Param("nguoi") Integer nguoi);

    @Query("""
            SELECT u.ungVienId FROM UngVienBau u
            WHERE u.cuocBau.cuocBauId = :bau AND u.nguoiDungId IS NULL AND LOWER(u.hoTen) = LOWER(:ten)
              AND LOWER(u.donVi) = LOWER(:dv) AND LOWER(u.chucVu) = LOWER(:cv)
            """)
    Optional<Integer> timUngVienNgoai(
            @Param("bau") Integer bau,
            @Param("ten") String ten,
            @Param("dv") String dv,
            @Param("cv") String cv);

    @Query("""
            SELECT COUNT(d) > 0 FROM DeCuUngVien d
            WHERE d.ungVienId = :ungVien AND d.nguoiDeCuId = :nguoi
            """)
    boolean daDeCu(@Param("ungVien") Integer ungVien, @Param("nguoi") Integer nguoi);

    @Query("""
            SELECT COUNT(u) > 0 FROM UngVienBau u WHERE u.cuocBau.cuocBauId = :bau AND u.trangThai = 'CHO_DUYET'
            """)
    boolean conChoDuyet(@Param("bau") Integer bau);

    @Query("""
            SELECT new com.example.demo.dto.request.BauChonRequests$CauHinhVong(
                c.soNguoiDuocChon, c.soLuaChonMoiPhieu, c.kieuLuaChon)
            FROM CauHinhVongBau c WHERE c.cuocBauId = :bau ORDER BY c.soVong
            """)
    List<CauHinhVong> layCauHinhVong(@Param("bau") Integer bau);

    @Query("""
            SELECT new com.example.demo.repository.projection.BauChonProjection$VongDangMo(
                v.vongBauId, b.tieuDe, v.soVong)
            FROM VongBau v JOIN v.cuocBau b
            WHERE b.cuocHop.cuocHopId = :hop AND v.trangThai = 'DANG_MO' ORDER BY v.vongBauId
            """)
    List<VongDangMo> layVongDangMo(@Param("hop") Integer hop);

    @Query("""
            SELECT new com.example.demo.repository.projection.BauChonProjection$VongDangMo(
                v.vongBauId, b.tieuDe, v.soVong)
            FROM VongBau v JOIN v.cuocBau b
            WHERE b.cuocHop.cuocHopId = :hop AND v.trangThai IN ('CHO_PHAN_DINH', 'NHAP') ORDER BY v.vongBauId
            """)
    List<VongDangMo> layVongChoPhanDinh(@Param("hop") Integer hop);

    @Transactional
    @Modifying
    @Query("""
            UPDATE CuocBau b SET b.trangThaiDeCu = 'DA_CHOT' WHERE b.cuocBauId = :bau
            """)
    int chotDeCu(@Param("bau") Integer bau);

    @Transactional
    @Modifying
    @Query("""
            UPDATE CuocBau b SET b.trangThaiDeCu = 'DA_HUY', b.lyDoHuyDeCu = :lyDo WHERE b.cuocBauId = :bau
            """)
    int huyDeCu(@Param("lyDo") String lyDo, @Param("bau") Integer bau);

    @Transactional
    @Modifying
    @Query("""
            UPDATE VongBau v SET v.trangThai = 'DA_HUY', v.lyDoDung = :lyDo
            WHERE v.cuocBau.cuocBauId = :bau AND v.trangThai IN ('NHAP', 'DANG_MO', 'CHO_PHAN_DINH')
            """)
    int dungCacVong(@Param("lyDo") String lyDo, @Param("bau") Integer bau);

    @Transactional
    @Modifying
    @Query("""
            UPDATE UngVienBau u SET u.trangThai = :tt, u.lyDo = :lyDo
            WHERE u.cuocBau.cuocBauId = :bau AND u.ungVienId = :uv AND u.trangThai = 'CHO_DUYET'
            """)
    int duyetUngVien(
            @Param("tt") String tt,
            @Param("lyDo") String lyDo,
            @Param("bau") Integer bau,
            @Param("uv") Integer uv);

    @Query("""
            SELECT new com.example.demo.repository.projection.QuyTacKetThucCuocHopProjection$Luot(
                v.vongBauId, v.vongTruocId, v.cuocBau.cuocBauId, b.tieuDe, v.soVong, v.trangThai)
            FROM VongBau v JOIN v.cuocBau b
            WHERE v.trangThai IN ('NHAP', 'DANG_MO', 'CHO_PHAN_DINH') AND b.cuocHop.cuocHopId = :hop
            ORDER BY v.vongBauId
            """)
    List<Luot> layVongCanXuLy(@Param("hop") Integer hop);

    @Query("""
            SELECT new com.example.demo.dto.response.BauChonResponses$LuotCanBau(
                v.vongBauId, b.tieuDe, h.cuocHopId)
            FROM CuTriVongBau c JOIN VongBau v ON v.vongBauId = c.vongBauId
            JOIN v.cuocBau b JOIN b.cuocHop h
            WHERE c.nguoiDungId = :nguoi AND v.trangThai = 'DANG_MO' AND h.trangThai = 'DANG_DIEN_RA'
              AND c.daBoPhieuKin = false AND NOT EXISTS (
                  SELECT p FROM PhieuBau p WHERE p.vongBauId = v.vongBauId AND p.nguoiBoPhieuId = :nguoi)
              AND EXISTS (SELECT t FROM ThanhVienCuocHop t WHERE t.id.cuocHopId = h.cuocHopId
                  AND t.id.nguoiDungId = :nguoi AND t.trangThaiThamDu = 'CO_MAT' AND t.thoiGianRoiCuocHop IS NULL)
            ORDER BY v.vongBauId DESC
            """)
    List<LuotCanBau> layLuotCanBau(@Param("nguoi") Integer nguoi);
}
