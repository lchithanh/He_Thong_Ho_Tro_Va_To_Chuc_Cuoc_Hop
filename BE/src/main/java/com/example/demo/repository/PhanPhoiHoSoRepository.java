package com.example.demo.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.demo.entity.PhanPhoiHoSo;

public interface PhanPhoiHoSoRepository extends JpaRepository<PhanPhoiHoSo, Long> {
    List<PhanPhoiHoSo> findByCuocHopIdAndLoaiVanBanAndPhienBan(int cuocHopId, String loaiVanBan, int phienBan);

    List<PhanPhoiHoSo> findByCuocHopIdAndLoaiVanBanAndPhienBanLessThanOrderByPhienBanDesc(
            int cuocHopId, String loaiVanBan, int phienBan);

    Optional<PhanPhoiHoSo> findByCuocHopIdAndLoaiVanBanAndPhienBanAndNguoiDungId(
            int cuocHopId, String loaiVanBan, int phienBan, int nguoiDungId);

    Optional<PhanPhoiHoSo> findByCuocHopIdAndLoaiVanBanAndPhienBanAndKhachMoiCuocHopId(
            int cuocHopId, String loaiVanBan, int phienBan, int khachMoiCuocHopId);

    List<PhanPhoiHoSo> findByCuocHopIdAndKhachMoiCuocHopIdAndTrangThai(
            int cuocHopId, int khachMoiCuocHopId, String trangThai);

    List<PhanPhoiHoSo> findByCuocHopIdInAndTrangThai(List<Integer> cuocHopIds, String trangThai);

    List<PhanPhoiHoSo> findByCuocHopIdAndDotGuiEmail(int cuocHopId, String dotGuiEmail);
}
