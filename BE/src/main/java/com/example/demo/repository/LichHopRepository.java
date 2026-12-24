package com.example.demo.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.dto.response.LichHopResponses.LichBanPhong;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.PhongHop;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.PersistenceContext;

@Repository
public interface LichHopRepository
        extends JpaRepository<LichHop, Integer>, LichHopLamMoiRepository {

    @Query("""
            SELECT new com.example.demo.dto.response.LichHopResponses$LichBanPhong(
                p.phongHopId, p.tenPhongHop, l.thoiGianBatDau, l.thoiGianKetThuc,
                CASE WHEN l.cuocHop.cuocHopId = :hop THEN true ELSE false END)
            FROM LichHop l JOIN l.phongHop p
            WHERE l.trangThai = 'DA_XAC_NHAN'
              AND l.thoiGianBatDau < :ketThuc AND l.thoiGianKetThuc > :batDau
            ORDER BY l.thoiGianBatDau, p.tenPhongHop, l.lichHopId
            """)
    List<LichBanPhong> layLichBanPhong(
            @Param("hop") Integer cuocHopId,
            @Param("batDau") LocalDateTime batDau,
            @Param("ketThuc") LocalDateTime ketThuc);

    @Query(value = """
            SELECT l.lich_hop_id FROM lich_hop l
            JOIN cuoc_hop h ON h.cuoc_hop_id = l.cuoc_hop_id
            WHERE l.la_lich_doi = 1 AND l.trang_thai = 'DE_XUAT'
                AND (l.da_bao_doi_lich_het_han IS NOT NULL OR NOT EXISTS (
                    SELECT 1 FROM phan_hoi_doi_lich p WHERE p.lich_hop_id = l.lich_hop_id
                      AND (p.khach_moi_cuoc_hop_id IS NOT NULL OR (p.bat_buoc = 1
                        AND (p.nguoi_dung_id <> l.nguoi_de_xuat_id OR p.nguoi_dung_id = h.nguoi_chu_tri_id)))
                      AND (p.dong_y IS NULL OR p.dong_y = 0)
                ))
                AND h.buoc_xu_ly_hien_tai = 'THU_KY_TO_CHUC'
            ORDER BY l.thoi_gian_bat_dau, l.lich_hop_id
            """, nativeQuery = true)
    List<Integer> layIdDoiLichCanXuLy();

    List<LichHop> findByCuocHop_CuocHopIdOrderByThoiGianBatDauAsc(
            Integer cuocHopId);

    Optional<LichHop> findFirstByCuocHop_CuocHopIdAndTrangThaiOrderByLichHopIdDesc(
            Integer cuocHopId,
            String trangThai);

    // Lịch chưa kết thúc (kể cả cuộc họp đang diễn ra quá giờ) và còn có thể sử dụng phòng.
    @Query("""
            SELECT l FROM LichHop l JOIN FETCH l.cuocHop ch
            WHERE l.phongHop.phongHopId = :phongId
              AND ch.trangThai NOT IN ('DA_HUY', 'DA_KET_THUC', 'TU_CHOI')
              AND ch.thoiGianKetThucThucTe IS NULL
              AND l.trangThai IN ('DE_XUAT', 'DA_XAC_NHAN')
              AND (l.thoiGianKetThuc > :now OR
                   (ch.thoiGianBatDauThucTe IS NOT NULL AND l.trangThai = 'DA_XAC_NHAN'))
            ORDER BY l.thoiGianBatDau, l.lichHopId
            """)
    List<LichHop> timLichBiAnhHuongBoiPhong(
            @Param("phongId") Integer phongId,
            @Param("now") LocalDateTime now);

    // Đọc trạng thái đã commit gần nhất sau khi khóa phòng, kể cả với REPEATABLE READ.
    @Query(value = """
            SELECT lich_hop_id FROM lich_hop
            WHERE phong_hop_id = :phongHopId
              AND lich_hop_id NOT IN (:lichHopId, :lichCuId)
              AND trang_thai = 'DA_XAC_NHAN'
              AND thoi_gian_bat_dau < :ketThuc
              AND thoi_gian_ket_thuc > :batDau
            LIMIT 1 FOR UPDATE
            """, nativeQuery = true)
    List<Integer> khoaLichTrungPhong(
            @Param("phongHopId") Integer phongHopId,
            @Param("lichHopId") Integer lichHopId,
            @Param("lichCuId") Integer lichCuId,
            @Param("batDau") LocalDateTime batDau,
            @Param("ketThuc") LocalDateTime ketThuc);

    @Query(value = """
            SELECT COUNT(*) + (SELECT COUNT(*) FROM khach_moi_cuoc_hop km
                WHERE km.cuoc_hop_id = :hop AND km.trang_thai_moi NOT IN ('TU_CHOI','DA_HUY'))
            FROM nguoi_dung nd JOIN cuoc_hop ch ON ch.cuoc_hop_id = :hop
            WHERE nd.trang_thai = 'HOAT_DONG' AND (
                nd.nguoi_dung_id IN (ch.nguoi_chu_tri_id, ch.thu_ky_cuoc_hop_id,
                    (SELECT yc.thu_ky_ban_giao_id FROM yeu_cau_phe_duyet yc WHERE yc.cuoc_hop_id = :hop
                        AND yc.loai_yeu_cau = 'KE_HOACH_CUOC_HOP' ORDER BY yc.yeu_cau_phe_duyet_id DESC LIMIT 1))
                OR EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv WHERE tv.cuoc_hop_id = :hop
                    AND tv.nguoi_dung_id = nd.nguoi_dung_id AND tv.trang_thai_moi IN ('DA_XAC_NHAN','CHO_PHAN_HOI'))
                OR EXISTS (SELECT 1 FROM thanh_phan_de_xuat tp WHERE tp.de_xuat_id = ch.de_xuat_id
                    AND tp.nguoi_dung_id = nd.nguoi_dung_id
                    AND NOT EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv0 WHERE tv0.cuoc_hop_id = :hop
                        AND tv0.nguoi_dung_id = nd.nguoi_dung_id)))
            """, nativeQuery = true)
    int demNguoiDuKien(@Param("hop") Integer cuocHopId);

    @Query(value = """
            SELECT DISTINCT nd.ho_ten FROM nguoi_dung nd
            JOIN cuoc_hop ch ON ch.cuoc_hop_id = :hop
            JOIN cuoc_hop khac ON khac.cuoc_hop_id <> :hop
            JOIN lich_hop l ON l.cuoc_hop_id = khac.cuoc_hop_id
            WHERE nd.nguoi_dung_id IN (ch.nguoi_chu_tri_id,
                COALESCE((SELECT yc.thu_ky_ban_giao_id FROM yeu_cau_phe_duyet yc WHERE yc.cuoc_hop_id = :hop
                    AND yc.loai_yeu_cau = 'KE_HOACH_CUOC_HOP' ORDER BY yc.yeu_cau_phe_duyet_id DESC LIMIT 1), ch.thu_ky_cuoc_hop_id))
              AND khac.trang_thai NOT IN ('DA_HUY','DA_KET_THUC','TU_CHOI')
              AND l.trang_thai = 'DA_XAC_NHAN' AND l.thoi_gian_bat_dau < :ketThuc AND l.thoi_gian_ket_thuc > :batDau
              AND (nd.nguoi_dung_id IN (khac.nguoi_chu_tri_id,
                    COALESCE((SELECT yc.thu_ky_ban_giao_id FROM yeu_cau_phe_duyet yc WHERE yc.cuoc_hop_id = khac.cuoc_hop_id
                        AND yc.loai_yeu_cau = 'KE_HOACH_CUOC_HOP' ORDER BY yc.yeu_cau_phe_duyet_id DESC LIMIT 1), khac.thu_ky_cuoc_hop_id))
                OR EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv WHERE tv.cuoc_hop_id = khac.cuoc_hop_id
                    AND tv.nguoi_dung_id = nd.nguoi_dung_id AND tv.trang_thai_moi = 'DA_XAC_NHAN'
                    AND (tv.loai_tham_du IS NULL OR tv.loai_tham_du <> 'NAM_THONG_TIN')))
            """, nativeQuery = true)
    List<String> timNguoiDieuHanhTrungLich(
            @Param("hop") Integer cuocHopId,
            @Param("batDau") LocalDateTime batDau,
            @Param("ketThuc") LocalDateTime ketThuc);

    // Kiểm tra trùng với lịch đã xác nhận, bỏ qua lịch đang xử lý.
    @Query("""
            SELECT COUNT(l) > 0
            FROM LichHop l
            WHERE l.phongHop.phongHopId = :phongHopId
              AND l.lichHopId <> :lichHopId
              AND l.trangThai = 'DA_XAC_NHAN'
              AND l.thoiGianBatDau < :thoiGianKetThuc
              AND l.thoiGianKetThuc > :thoiGianBatDau
            """)
    boolean existsLichHopTrung(
            @Param("phongHopId") Integer phongHopId,
            @Param("lichHopId") Integer lichHopId,
            @Param("thoiGianBatDau") LocalDateTime thoiGianBatDau,
            @Param("thoiGianKetThuc") LocalDateTime thoiGianKetThuc);

    // Khi thay thế, bỏ qua cả lịch cũ và lịch mới đang xử lý.
    @Query("""
            SELECT COUNT(l) > 0
            FROM LichHop l
            WHERE l.phongHop.phongHopId = :phongHopId
              AND l.lichHopId NOT IN (:lichHopCuId, :lichHopMoiId)
              AND l.trangThai = 'DA_XAC_NHAN'
              AND l.thoiGianBatDau < :thoiGianKetThuc
              AND l.thoiGianKetThuc > :thoiGianBatDau
            """)
    boolean existsLichHopTrungKhiThayThe(
            @Param("phongHopId") Integer phongHopId,
            @Param("lichHopCuId") Integer lichHopCuId,
            @Param("lichHopMoiId") Integer lichHopMoiId,
            @Param("thoiGianBatDau") LocalDateTime thoiGianBatDau,
            @Param("thoiGianKetThuc") LocalDateTime thoiGianKetThuc);

    // Danh sách lịch cho người đề xuất, chủ trì hoặc thành viên.
    @Query("""
            SELECT l
            FROM LichHop l
            JOIN l.cuocHop ch
            LEFT JOIN ch.nguoiDeXuat ndx
            LEFT JOIN ch.nguoiChuTri nct
            WHERE ndx.nguoiDungId = :nguoiDungId
               OR nct.nguoiDungId = :nguoiDungId
               OR EXISTS (
                   SELECT tv.id
                   FROM ThanhVienCuocHop tv
                   WHERE tv.cuocHop = ch
                     AND tv.nguoiDung.nguoiDungId = :nguoiDungId
                     AND tv.trangThaiMoi <> 'DA_HUY'
               )
            ORDER BY l.thoiGianBatDau ASC
            """)
    List<LichHop> findLichHopCuaNguoiDung(
            @Param("nguoiDungId") Integer nguoiDungId);

    // Danh sách của LichHopService, có xét người duyệt ở lần trình mới nhất.
    @Query("""
            SELECT l
            FROM LichHop l
            JOIN l.cuocHop ch
            LEFT JOIN ch.nguoiDeXuat ndx
            LEFT JOIN ch.nguoiChuTri nct
            WHERE ndx.nguoiDungId = :nguoiDungId
               OR nct.nguoiDungId = :nguoiDungId
               OR EXISTS (
                   SELECT tv.id
                   FROM ThanhVienCuocHop tv
                   WHERE tv.cuocHop = ch
                     AND tv.nguoiDung.nguoiDungId = :nguoiDungId
                     AND tv.trangThaiMoi <> 'DA_HUY'
               )
               OR EXISTS (
                   SELECT yc.yeuCauPheDuyetId
                   FROM YeuCauPheDuyet yc
                   WHERE yc.cuocHop = ch
                     AND yc.nguoiDuyet.nguoiDungId = :nguoiDungId
                     AND yc.loaiYeuCau = :loai
                     AND yc.yeuCauPheDuyetId = (
                         SELECT MAX(ycMoi.yeuCauPheDuyetId)
                         FROM YeuCauPheDuyet ycMoi
                         WHERE ycMoi.cuocHop = ch
                           AND ycMoi.loaiYeuCau = :loai
                     )
               )
            ORDER BY l.thoiGianBatDau DESC
            """)
    List<LichHop> findLichHopCuaNguoiDung(
            @Param("nguoiDungId") Integer nguoiDungId,
            @Param("loai") LoaiYeuCau loaiYeuCau);

    boolean existsByCuocHop_CuocHopIdAndTrangThaiIn(
            Integer cuocHopId,
            List<String> trangThai);
}

interface LichHopLamMoiRepository {

    void lamMoiCuocHopVaLich(CuocHop cuocHop, LichHop lichHop);

    void khoaPhongHop(PhongHop phongHop);
}

class LichHopLamMoiRepositoryImpl implements LichHopLamMoiRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public void khoaPhongHop(PhongHop phongHop) {
        entityManager.refresh(phongHop, LockModeType.PESSIMISTIC_WRITE);
    }

    @Override
    public void lamMoiCuocHopVaLich(CuocHop cuocHop, LichHop lichHop) {
        entityManager.refresh(cuocHop, LockModeType.PESSIMISTIC_WRITE);
        entityManager.refresh(lichHop, LockModeType.PESSIMISTIC_WRITE);
    }
}
