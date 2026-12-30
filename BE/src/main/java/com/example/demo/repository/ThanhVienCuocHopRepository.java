package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.ThanhVienCuocHopId;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.PersistenceContext;

@Repository
public interface ThanhVienCuocHopRepository
        extends JpaRepository<ThanhVienCuocHop, ThanhVienCuocHopId>,
        ThanhVienCuocHopThemMoiRepository {

    @Query(value = """
            SELECT DISTINCT nd.nguoi_dung_id
            FROM nguoi_dung nd
            JOIN cuoc_hop ch ON (ch.nguoi_chu_tri_id = nd.nguoi_dung_id
                OR ch.thu_ky_cuoc_hop_id = nd.nguoi_dung_id
                OR EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv
                    WHERE tv.cuoc_hop_id = ch.cuoc_hop_id AND tv.nguoi_dung_id = nd.nguoi_dung_id
                    AND tv.trang_thai_moi IN ('DA_XAC_NHAN', 'CHO_PHAN_HOI')))
            JOIN lich_hop l ON l.cuoc_hop_id = ch.cuoc_hop_id
            WHERE ch.cuoc_hop_id <> :cuocHopId
              AND ch.trang_thai NOT IN ('DA_HUY', 'DA_KET_THUC')
              AND l.trang_thai = 'DA_XAC_NHAN'
              AND l.thoi_gian_bat_dau < :ketThuc
              AND l.thoi_gian_ket_thuc > :batDau
            """, nativeQuery = true)
    List<Integer> timNguoiTrungLich(
            @Param("cuocHopId") Integer cuocHopId,
            @Param("batDau") java.time.LocalDateTime batDau,
            @Param("ketThuc") java.time.LocalDateTime ketThuc);

    boolean existsByCuocHop_CuocHopIdAndNguoiDung_NguoiDungIdAndVaiTroTaiCuocHop(
            Integer cuocHopId,
            Integer nguoiDungId,
            String vaiTroTaiCuocHop);

    boolean existsByCuocHop_CuocHopIdAndNguoiDung_NguoiDungIdAndTrangThaiMoiIn(
            Integer cuocHopId, Integer nguoiDungId, java.util.Collection<String> trangThai);

    boolean existsByCuocHop_CuocHopIdAndNguoiDung_NguoiDungIdAndTrangThaiMoiNot(
            Integer cuocHopId,
            Integer nguoiDungId,
            String trangThaiMoi);

    List<ThanhVienCuocHop> findByCuocHop_CuocHopIdAndVaiTroTaiCuocHop(
            Integer cuocHopId,
            String vaiTroTaiCuocHop);

    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = "nguoiDung")
    List<ThanhVienCuocHop> findByCuocHop_CuocHopIdIn(List<Integer> cuocHopIds);

    List<ThanhVienCuocHop> findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(
            Integer cuocHopId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT tv
            FROM ThanhVienCuocHop tv
            WHERE tv.id = :id
            """)
    Optional<ThanhVienCuocHop> findByIdForUpdate(
            @Param("id") ThanhVienCuocHopId id);

    long countByCuocHop_CuocHopIdAndTrangThaiThamDu(
            Integer cuocHopId,
            String trangThaiThamDu);

    List<ThanhVienCuocHop> findById_NguoiDungIdAndVaiTroTaiCuocHopAndTrangThaiMoi(
            Integer nguoiDungId,
            String vaiTroTaiCuocHop,
            String trangThaiMoi);

    List<ThanhVienCuocHop> findById_NguoiDungIdAndVaiTroTaiCuocHopAndTrangThaiMoiIn(
            Integer nguoiDungId,
            String vaiTroTaiCuocHop,
            List<String> trangThaiMoi);

    @Query("""
            SELECT tv
            FROM ThanhVienCuocHop tv
            JOIN FETCH tv.cuocHop ch
            LEFT JOIN FETCH ch.nguoiChuTri
            WHERE tv.id.nguoiDungId = :nguoiDungId
              AND tv.trangThaiMoi = 'DA_XAC_NHAN'
              AND ch.trangThai = 'DANG_DIEN_RA'
            ORDER BY ch.thoiGianBatDauThucTe DESC, ch.cuocHopId DESC
            """)
    List<ThanhVienCuocHop> findCuocHopDangDienRaDaXacNhan(
            @Param("nguoiDungId") Integer nguoiDungId);
}

interface ThanhVienCuocHopThemMoiRepository {

    void themMoi(ThanhVienCuocHop thanhVien);
}

class ThanhVienCuocHopThemMoiRepositoryImpl
        implements ThanhVienCuocHopThemMoiRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public void themMoi(ThanhVienCuocHop thanhVien) {
        entityManager.persist(thanhVien);
    }
}
