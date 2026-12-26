package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.Objects;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import com.example.demo.repository.TaiLieuCuocHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class QuyTrinhKetLuanService {
    private final CuocHopRepository cuocHopRepository;
    private final KetLuanCuocHopRepository ketLuanCuocHopRepository;
    private final TaiLieuCuocHopRepository taiLieuCuocHopRepository;
    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final QuyenKetLuanService quyenKetLuanService;
    private final DoiChieuKetLuanService doiChieuKetLuanService;
    private final ThongBaoService thongBaoService;
    private final LichSuPheDuyetService lichSuPheDuyetService;
    private final CapNhatHoSoRealtime capNhatRealtime;

    @Transactional
    public Integer trinhDuyetKetLuan(
            Integer cuocHopId,
            String ghiChuTrinh,
            Integer nguoiTrinhId) {
        return trinhDuyetKetLuan(cuocHopId, ghiChuTrinh, nguoiTrinhId, false, null, null);
    }

    @Transactional
    public Integer trinhDuyetKetLuan(
            Integer cuocHopId,
            String ghiChuTrinh,
            Integer nguoiTrinhId,
            boolean kiemTraBanGoc,
            String tieuDeGoc,
            String noiDungGoc) {
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        NguoiDung nguoiTrinh = nguoiDungHienTaiService
                .layTaiKhoanHoatDong(nguoiTrinhId);
        quyenKetLuanService.kiemTraThuKy(cuocHop, nguoiTrinhId);
        if (!"DA_KET_THUC".equals(cuocHop.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ trình kết luận sau khi cuộc họp đã kết thúc");
        }
        KetLuanCuocHop ketLuan = ketLuanCuocHopRepository
                .findByCuocHop_CuocHopId(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Cuộc họp chưa có kết luận"));
        if (kiemTraBanGoc
                && (!Objects.equals(tieuDeGoc, ketLuan.getTieuDe())
                        || !Objects.equals(noiDungGoc, ketLuan.getNoiDung()))) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Kết luận đã thay đổi sau khi lưu. Hãy xem lại bản mới nhất trước khi trình.");
        }
        if (!"NHAP".equals(ketLuan.getTrangThai())
                && !"BI_TRA_LAI".equals(ketLuan.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ trình kết luận nháp hoặc bị trả lại");
        }
        if (cuocHop.getNguoiChuTri() == null
                || Objects.equals(cuocHop.getNguoiChuTri().getNguoiDungId(), nguoiTrinhId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cuộc họp cần có chủ trì khác thư ký để duyệt kết luận");
        }
        boolean coNoiDung = ketLuan.getNoiDung() != null
                && !ketLuan.getNoiDung().isBlank();
        if (!coNoiDung
                && !taiLieuCuocHopRepository
                        .existsByCuocHop_CuocHopIdAndLoaiTaiLieu(
                                cuocHopId,
                                "KET_LUAN_CUOC_HOP")) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Kết luận cần có nội dung hoặc ít nhất một tệp đính kèm");
        }
        if (yeuCauPheDuyetRepository
                .existsByCuocHop_CuocHopIdAndLoaiYeuCauAndTrangThai(
                        cuocHopId,
                        LoaiYeuCau.KET_LUAN,
                        TrangThai.CHO_DUYET)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Đã có yêu cầu duyệt kết luận đang chờ xử lý");
        }
        doiChieuKetLuanService.kiemTraBatBuoc(cuocHop, ketLuan.getNoiDung());

        YeuCauPheDuyet yeuCau = new YeuCauPheDuyet();
        yeuCau.setLoaiYeuCau(LoaiYeuCau.KET_LUAN);
        yeuCau.setCuocHop(cuocHop);
        yeuCau.setNguoiTrinh(nguoiTrinh);
        yeuCau.setNguoiDuyet(cuocHop.getNguoiChuTri());
        yeuCau.setCapPheDuyet("CHU_TRI");
        yeuCau
                .setYeuCauTruoc(
                        yeuCauPheDuyetRepository
                                .findFirstByCuocHop_CuocHopIdAndLoaiYeuCauOrderByYeuCauPheDuyetIdDesc(
                                        cuocHopId,
                                        LoaiYeuCau.KET_LUAN)
                                .orElse(null));
        yeuCau.setTrangThai(TrangThai.CHO_DUYET);
        yeuCau.setThoiGianTrinh(LocalDateTime.now());
        yeuCau.setGhiChuTrinh(ghiChuTrinh == null ? null : ghiChuTrinh.strip());
        yeuCauPheDuyetRepository.save(yeuCau);
        ketLuan.setTrangThai("CHO_DUYET");
        thongBaoService
                .gui(
                        cuocHop,
                        nguoiTrinhId,
                        "KET_LUAN_CHO_DUYET",
                        "Kết luận cuộc họp cần được duyệt",
                        ketLuan.getTieuDe(),
                        cuocHop.getNguoiChuTri());
        lichSuPheDuyetService
                .ghiNhan(
                        cuocHopId,
                        null,
                        null,
                        nguoiTrinhId,
                        "KET_LUAN",
                        "TRINH_DUYET",
                        ghiChuTrinh,
                        yeuCau);
        capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiTrinhId);
        return yeuCau.getYeuCauPheDuyetId();
    }

    @Transactional
    public void xuLyDuyetKetLuan(
            Integer cuocHopId,
            Integer yeuCauId,
            Integer nguoiDuyetId,
            String thaoTac,
            String yKien) {
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDuyetId);
        YeuCauPheDuyet yeuCau = yeuCauPheDuyetRepository
                .findByIdForUpdate(yeuCauId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy yêu cầu duyệt kết luận"));
        if (yeuCau.getLoaiYeuCau() != LoaiYeuCau.KET_LUAN
                || !cuocHopId.equals(yeuCau.getCuocHop().getCuocHopId())
                || yeuCau.getTrangThai() != TrangThai.CHO_DUYET
                || !ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDuyetId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Yêu cầu không chờ bạn xử lý");
        }
        KetLuanCuocHop ketLuan = ketLuanCuocHopRepository
                .findByCuocHop_CuocHopId(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Cuộc họp chưa có kết luận"));
        if (!"CHO_DUYET".equals(ketLuan.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Kết luận không còn chờ duyệt");
        }
        yeuCau.setNguoiDuyet(cuocHop.getNguoiChuTri());
        yeuCau.setCapPheDuyet("CHU_TRI");
        if ("tra-lai".equals(thaoTac)) {
            if (yKien == null || yKien.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Vui lòng nhập lý do trả lại kết luận");
            }
            yeuCau.setTrangThai(TrangThai.TRA_LAI);
            ketLuan.setTrangThai("BI_TRA_LAI");
            thongBaoService
                    .gui(
                            cuocHop,
                            nguoiDuyetId,
                            "KET_LUAN_TRA_LAI",
                            "Kết luận cần được chỉnh sửa",
                            yKien.strip(),
                            ketLuan.getNguoiSoan());
            lichSuPheDuyetService
                    .ghiNhan(
                            cuocHopId,
                            null,
                            null,
                            nguoiDuyetId,
                            "KET_LUAN",
                            "YEU_CAU_CHINH_SUA",
                            yKien,
                            yeuCau);
            capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDuyetId);
            return;
        }
        if (!"phe-duyet".equals(thaoTac)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thao tác duyệt kết luận không hợp lệ");
        }
        doiChieuKetLuanService.kiemTraBatBuoc(cuocHop, ketLuan.getNoiDung());
        yeuCau.setTrangThai(TrangThai.DA_DUYET);
        ketLuan.setTrangThai("DA_DUYET");
        thongBaoChoThuKy(cuocHop, nguoiDuyetId, ketLuan);
        lichSuPheDuyetService
                .ghiNhan(
                        cuocHopId,
                        null,
                        null,
                        nguoiDuyetId,
                        "KET_LUAN",
                        "PHE_DUYET",
                        yKien,
                        yeuCau);
        capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDuyetId);
    }

    @Transactional
    public KetLuanCuocHop phatHanhKetLuan(
            Integer cuocHopId,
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

        var cuocHopDaKhoa = cuocHopRepository.findByIdForUpdate(cuocHopId);
        NguoiDung nguoiPhatHanh = nguoiDungHienTaiService
                .layTaiKhoanHoatDong(nguoiDangNhapId);
        CuocHop cuocHop = cuocHopDaKhoa
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));

        if (!ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDangNhapId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ chủ trì cuộc họp được phát hành kết luận");
        }
        if (!"DA_KET_THUC".equals(cuocHop.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ được phát hành kết luận sau khi cuộc họp đã kết thúc");
        }

        KetLuanCuocHop ketLuan = ketLuanCuocHopRepository
                .findByCuocHop_CuocHopId(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Cuộc họp chưa có kết luận"));

        if (!"DA_DUYET".equals(ketLuan.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Kết luận chỉ được phát hành sau khi đã duyệt cuối");
        }

        String noiDung = ketLuan.getNoiDung();
        boolean coNoiDung = noiDung != null && !noiDung.isBlank();

        if (!coNoiDung
                && !taiLieuCuocHopRepository
                        .existsByCuocHop_CuocHopIdAndLoaiTaiLieu(
                                cuocHopId,
                                "KET_LUAN_CUOC_HOP")) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Kết luận cần có nội dung hoặc ít nhất một file đính kèm");
        }

        doiChieuKetLuanService.kiemTraBatBuoc(cuocHop, ketLuan.getNoiDung());
        ketLuan.setNguoiPhatHanh(nguoiPhatHanh);
        ketLuan.setNgayPhatHanh(LocalDateTime.now());
        ketLuan.setTrangThai("DA_PHAT_HANH");
        ketLuan
                .setLichSuSauPhatHanh(
                        LichSuVanBanPhatHanh
                                .ghiPhatHanhLanDau(
                                        ketLuan.getLichSuSauPhatHanh(),
                                        ketLuan.getTieuDe(),
                                        ketLuan.getNoiDung(),
                                        ketLuan.getNgayPhatHanh(),
                                        nguoiDangNhapId,
                                        nguoiPhatHanh == null ? null : nguoiPhatHanh.getHoTen()));
        thongBaoService
                .gui(
                        cuocHop,
                        nguoiDangNhapId,
                        "KET_LUAN_DA_PHAT_HANH",
                        "Kết luận cuộc họp đã được phát hành",
                        ketLuan.getTieuDe(),
                        capNhatRealtime.nguoiDocVanBan(cuocHop));

        capNhatRealtime.baoCuocHop(cuocHop, nguoiDangNhapId);
        return ketLuan;
    }

    private void thongBaoChoThuKy(
            CuocHop cuocHop,
            Integer nguoiThaoTacId,
            KetLuanCuocHop ketLuan) {
        thongBaoService
                .gui(
                        cuocHop,
                        nguoiThaoTacId,
                        "KET_LUAN_DA_DUYET",
                        "Kết luận đã được duyệt và chờ chủ trì phát hành",
                        ketLuan.getTieuDe(),
                        ketLuan.getNguoiSoan());
    }
}
