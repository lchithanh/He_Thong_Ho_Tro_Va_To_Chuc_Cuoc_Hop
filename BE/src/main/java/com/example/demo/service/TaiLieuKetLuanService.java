package com.example.demo.service;

import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses;
import com.example.demo.dto.response.TaiLieuKetLuanResponse;
import com.example.demo.dto.response.TaiLieuKetLuanResponses.TepKetLuanTaiXuong;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.TaiLieuCuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import com.example.demo.repository.TaiLieuCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Kiểm soát việc tải lên và tải xuống tệp kèm theo kết luận. */
@Service
@RequiredArgsConstructor
public class TaiLieuKetLuanService {

    private static final String LOAI_KET_LUAN = "KET_LUAN_CUOC_HOP";

    private final CuocHopRepository cuocHopRepository;
    private final KetLuanCuocHopRepository ketLuanCuocHopRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final LuuTaiLieuCuocHopService luuTaiLieuCuocHopService;

    private static final int DUNG_LUONG_TOI_DA = 10 * 1024 * 1024;

    private final KetLuanCuocHopService ketLuanCuocHopService;
    private final TaiLieuCuocHopRepository taiLieuCuocHopRepository;
    private final QuyenKetLuanService quyenKetLuanService;

    @Value("${app.upload.ket-luan-dir:uploads/ket-luan-cuoc-hop}")
    private String thuMucTaiLieuKetLuan;

    @Transactional
    public Integer taiLenTaiLieuKetLuan(
            Integer cuocHopId,
            MultipartFile file,
            Integer nguoiDangNhapId) {

        if (nguoiDangNhapId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Bạn cần đăng nhập");
        }
        if (cuocHopId == null || cuocHopId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mã cuộc họp không hợp lệ");
        }

        Optional<CuocHop> cuocHopDaKhoa = cuocHopRepository.findByIdForUpdate(cuocHopId);
        NguoiDung nguoiTaiLen = nguoiDungHienTaiService
                .layTaiKhoanHoatDong(nguoiDangNhapId);
        CuocHop cuocHop = cuocHopDaKhoa
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));

        quyenKetLuanService.kiemTraThuKy(cuocHop, nguoiDangNhapId);

        KetLuanCuocHop ketLuan = ketLuanCuocHopRepository
                .findByCuocHop_CuocHopId(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Cuộc họp chưa có kết luận"));

        if (!"NHAP".equals(ketLuan.getTrangThai())
                && !"BI_TRA_LAI".equals(ketLuan.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ được thêm tài liệu khi kết luận còn nháp hoặc bị trả lại");
        }

        Path thuMuc = Path.of(thuMucTaiLieuKetLuan).toAbsolutePath().normalize();

        return luuTaiLieuCuocHopService
                .luuTaiLieu(cuocHop,
                        nguoiTaiLen,
                        file,
                        LOAI_KET_LUAN,
                        thuMuc);
    }

    @Transactional(readOnly = true)
    public List<TaiLieuKetLuanResponse> layDanhSachTaiLieuKetLuan(
            Integer cuocHopId,
            Integer nguoiDangNhapId) {

        if (!ketLuanCuocHopService.duocDocTepGoc(cuocHopId, nguoiDangNhapId)) return List.of();

        List<TaiLieuKetLuanResponse> ketQua = new ArrayList<>();
        for (TaiLieuCuocHop taiLieu : taiLieuCuocHopRepository
                .findByCuocHop_CuocHopIdAndLoaiTaiLieuOrderByTaiLieuIdAsc(cuocHopId, LOAI_KET_LUAN)) {
            ketQua.add(new TaiLieuKetLuanResponse(
                    taiLieu.getTaiLieuId(),
                    taiLieu.getTenFileGoc(),
                    taiLieu.getDinhDangFile(),
                    taiLieu.getDungLuongByte()));
        }
        return Collections.unmodifiableList(ketQua);
    }

    @Transactional(readOnly = true)
    public TepKetLuanTaiXuong taiXuongTaiLieuKetLuan(
            Integer cuocHopId,
            Integer taiLieuId,
            Integer nguoiDangNhapId) {

        if (!ketLuanCuocHopService.duocDocTepGoc(cuocHopId, nguoiDangNhapId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tệp thuộc phiên bản gốc");
        }

        if (taiLieuId == null || taiLieuId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mã tài liệu không hợp lệ");
        }

        TaiLieuCuocHop taiLieu = timTepKetLuan(taiLieuId, cuocHopId);

        LuuTaiLieuCuocHopResponses.TepTaiLieu tep = luuTaiLieuCuocHopService.docTep(taiLieu, Path.of(thuMucTaiLieuKetLuan));
        return new TepKetLuanTaiXuong(tep.tenFile(), tep.noiDung());
    }

    private TaiLieuCuocHop timTepKetLuan(Integer taiLieuId, Integer cuocHopId) {
        TaiLieuCuocHop taiLieu = taiLieuCuocHopRepository.findById(taiLieuId).orElse(null);
        if (taiLieu == null
                || !cuocHopId.equals(taiLieu.getCuocHop().getCuocHopId())
                || !LOAI_KET_LUAN.equals(taiLieu.getLoaiTaiLieu())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Không tìm thấy tài liệu kết luận");
        }
        return taiLieu;
    }
}
