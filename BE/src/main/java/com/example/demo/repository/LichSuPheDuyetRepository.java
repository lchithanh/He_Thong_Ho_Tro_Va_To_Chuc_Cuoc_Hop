package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.LichSuPheDuyet;

@Repository
public interface LichSuPheDuyetRepository
        extends JpaRepository<LichSuPheDuyet, Integer> {

    // Lấy lịch sử phê duyệt của một cuộc họp
    List<LichSuPheDuyet> findByCuocHop_CuocHopId(Integer cuocHopId);

    Optional<LichSuPheDuyet> findFirstByCuocHop_CuocHopIdAndLoaiPheDuyetAndHanhDongOrderByLichSuPheDuyetIdDesc(
            Integer cuocHopId,
            String loaiPheDuyet,
            String hanhDong);

    // Lấy lịch sử phê duyệt của một người
    List<LichSuPheDuyet> findByNguoiPheDuyet_NguoiDungId(
            Integer nguoiDungId);

    // Lọc theo loại phê duyệt
    List<LichSuPheDuyet> findByLoaiPheDuyet(String loaiPheDuyet);

    Optional<LichSuPheDuyet> findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongOrderByThoiGianPheDuyetDescLichSuPheDuyetIdDesc(
            Integer yeuCauPheDuyetId,
            String loaiPheDuyet,
            String hanhDong);

    Optional<LichSuPheDuyet> findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongInOrderByLichSuPheDuyetIdDesc(
            Integer yeuCauId,
            String loaiPheDuyet,
            java.util.Collection<String> cacHanhDong);

    List<LichSuPheDuyet> findByLichHop_LichHopIdAndYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongInOrderByLichSuPheDuyetIdDesc(
            Integer lichHopId,
            Integer yeuCauId,
            String loaiPheDuyet,
            java.util.Collection<String> hanhDong);

    @Query("""
            select distinct ls.cuocHop
            from LichSuPheDuyet ls
            where ls.loaiPheDuyet = 'LICH_HOP' and ls.hanhDong = 'DE_NGHI_HUY'
              and ls.yeuCauPheDuyet.nguoiDuyet.nguoiDungId = :nguoiId
              and ls.cuocHop.trangThai = 'DA_DUYET' and ls.cuocHop.buocXuLyHienTai = 'THU_KY_TO_CHUC'
              and ls.lichHop.trangThai = 'DA_XAC_NHAN'
            """)
    List<com.example.demo.entity.CuocHop> timCuocHopCoDeNghiHuy(@Param("nguoiId") Integer nguoiId);

    @Query("""
            select ls
            from LichSuPheDuyet ls
            join fetch ls.nguoiPheDuyet
            where ls.yeuCauPheDuyet.yeuCauPheDuyetId in :yeuCauIds
              and (ls.loaiPheDuyet = 'KE_HOACH'
                   or (ls.loaiPheDuyet = 'LICH_HOP' and ls.hanhDong in ('DE_NGHI_HUY', 'DONG_Y_HUY', 'TU_CHOI_HUY', 'RUT_DE_NGHI_HUY')))
            order by ls.thoiGianPheDuyet asc, ls.lichSuPheDuyetId asc
            """)
    List<LichSuPheDuyet> findLichSuKeHoachTheoYeuCauIds(
            @Param("yeuCauIds") List<Integer> yeuCauIds);
}
