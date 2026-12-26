package com.example.demo.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.ThongTinBoSungDeXuatDto;
import com.example.demo.dto.response.DanhMucDeXuatResponses.DanhMucDeXuat;
import com.example.demo.dto.response.DanhMucDeXuatResponses.NoiDungDeXuatGoc;
import com.example.demo.dto.response.DanhMucDeXuatResponses.PhongBanDeXuat;
import com.example.demo.dto.response.DanhMucDeXuatResponses;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.DeXuatCuocHop;
import com.example.demo.entity.PhongBan;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.DanhMucDeXuatRepository;
import com.example.demo.repository.PhongBanRepository;

import lombok.RequiredArgsConstructor;

/** Cung cấp nội dung gốc và dữ liệu lựa chọn để lập đề xuất họp. */
@Service
@RequiredArgsConstructor
public class DanhMucDeXuatService {

    private final DanhMucDeXuatRepository truyVanDanhMucDeXuat;
    private final CuocHopRepository cuocHopRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final PhongBanRepository phongBanRepository;
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;

    @Transactional(readOnly = true)
    public NoiDungDeXuatGoc layNoiDungGoc(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        if (!phanQuyenCuocHopService.coQuyenXemChiTietDeXuat(cuocHop, nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xem đề xuất");
        }
        DeXuatCuocHop deXuat = cuocHop.getDeXuat();
        if (deXuat == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Hồ sơ chưa có đề xuất gốc");
        }
        return new NoiDungDeXuatGoc(
                deXuat.getTieuDe(),
                deXuat.getMucTieu(),
                deXuat.getNoiDungDuKien(),
                deXuat.getLoaiHinh(),
                deXuat.getThoiLuongDuKienPhut(),
                deXuat.getNguoiDeXuat().getHoTen(),
                ThongTinBoSungDeXuatDto.tu(deXuat.getThongTinBoSung()));
    }

    @Transactional(readOnly = true)
    public DanhMucDeXuat layDanhMucDeXuat(Integer nguoiDungId) {
        phanQuyenCuocHopService.kiemTraQuyenTaoDeXuat(nguoiDungId);
        List<DanhMucDeXuatResponses.NhanSuDeXuat> nhanSu = truyVanDanhMucDeXuat.layNhanSu();
        List<PhongBanDeXuat> phongBanTam = new ArrayList<>();
        for (PhongBan phong : phongBanRepository.findByTrangThaiOrderByTenPhongBanAsc("HOAT_DONG")) {
            phongBanTam.add(new PhongBanDeXuat(phong.getPhongBanId(), phong.getTenPhongBan()));
        }
        List<PhongBanDeXuat> phongBan = Collections.unmodifiableList(phongBanTam);
        List<DanhMucDeXuatResponses.PhongHopDeXuat> phongHop = truyVanDanhMucDeXuat.layPhongHop();
        return new DanhMucDeXuat(nhanSu, phongBan, phongHop);
    }
}
