package com.example.demo.service;

import static com.example.demo.service.BienBanService.LOAI_TAI_LIEU_BIEN_BAN;

import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses.TepTaiLieu;
import com.example.demo.dto.response.TaiLieuBienBanResponse;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.TaiLieuCuocHop;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.TaiLieuCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Quản lý tệp đính kèm biên bản khi tải lên, tra cứu và tải xuống. */
@Service
@RequiredArgsConstructor
public class TaiLieuBienBanService {
    private final CuocHopRepository cuocHopRepository;
    private final BienBanCuocHopRepository bienBanRepository;
    private final TaiLieuCuocHopRepository taiLieuRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final QuyenBienBanService quyenBienBanService;
    private final BienBanService bienBanService;
    private final LuuTaiLieuCuocHopService luuTaiLieuService;

    @Value("${app.upload.bien-ban-dir:uploads/bien-ban-cuoc-hop}")
    private String thuMucTaiLieu;

    @Transactional
    public Integer taiLen(Integer cuocHopId, Integer nguoiDungId, MultipartFile file) {
        NguoiDung nguoiTaiLen = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        quyenBienBanService.kiemTraQuyenSoan(cuocHop, nguoiDungId);
        BienBanCuocHop bienBan = bienBanRepository
                .findByCuocHop_CuocHopId(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Hãy lưu nháp biên bản trước"));
        if (!"NHAP".equals(bienBan.getTrangThai())
                && !"BI_TRA_LAI".equals(bienBan.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ thêm tệp khi biên bản đang nháp hoặc bị trả lại");
        }
        return luuTaiLieuService
                .luuTaiLieu(cuocHop,
                        nguoiTaiLen,
                        file,
                        LOAI_TAI_LIEU_BIEN_BAN,
                        Path.of(thuMucTaiLieu).toAbsolutePath().normalize());
    }

    @Transactional(readOnly = true)
    public List<TaiLieuBienBanResponse> layDanhSach(Integer cuocHopId, Integer nguoiDungId) {
        if (!bienBanService.duocDocTepGoc(cuocHopId, nguoiDungId)) return List.of();
        List<TaiLieuBienBanResponse> ketQua = new ArrayList<>();
        for (TaiLieuCuocHop taiLieuCuocHop : taiLieuRepository
                .findByCuocHop_CuocHopIdAndLoaiTaiLieuOrderByTaiLieuIdAsc(cuocHopId, LOAI_TAI_LIEU_BIEN_BAN)) {
            ketQua.add(TaiLieuBienBanResponse.tuTaiLieu(taiLieuCuocHop));
        }
        return Collections.unmodifiableList(ketQua);
    }

    @Transactional(readOnly = true)
    public TepTaiLieu taiXuong(Integer cuocHopId, Integer taiLieuId, Integer nguoiDungId) {
        if (!bienBanService.duocDocTepGoc(cuocHopId, nguoiDungId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tệp thuộc phiên bản gốc");
        }
        TaiLieuCuocHop taiLieu = timTepBienBan(taiLieuId, cuocHopId);
        return luuTaiLieuService.docTep(taiLieu, Path.of(thuMucTaiLieu));
    }

    private TaiLieuCuocHop timTepBienBan(Integer taiLieuId, Integer cuocHopId) {
        TaiLieuCuocHop taiLieu = taiLieuRepository.findById(taiLieuId).orElse(null);
        if (taiLieu == null
                || !cuocHopId.equals(taiLieu.getCuocHop().getCuocHopId())
                || !LOAI_TAI_LIEU_BIEN_BAN.equals(taiLieu.getLoaiTaiLieu())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tệp biên bản");
        }
        return taiLieu;
    }
}
