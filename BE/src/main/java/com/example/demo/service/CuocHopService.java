package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.StringJoiner;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.CapNhatKeHoachCuocHopRequest;
import com.example.demo.dto.response.BauChonResponses;
import com.example.demo.dto.response.CuocHopResponses.BaoCaoKetThuc;
import com.example.demo.dto.response.CuocHopResponses.LuaChonKeHoach;
import com.example.demo.dto.response.CuocHopResponses.PhienCanDong;
import com.example.demo.dto.response.DieuKienBatDauResponses;
import com.example.demo.dto.response.NguoiCoTheMoiResponse;
import com.example.demo.dto.response.TomTatHoSoKetThucResponses;
import com.example.demo.entity.BieuQuyet;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.BieuQuyetRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.repository.NguoiDungRepository;
import com.example.demo.repository.projection.QuyTacKetThucCuocHopProjection;

import lombok.RequiredArgsConstructor;

/** Điều hành cuộc họp đã lập kế hoạch, kiểm tra điều kiện bắt đầu và các phiên còn mở trước khi kết thúc. */
@Service
@RequiredArgsConstructor
@Transactional
public class CuocHopService {
    private final CapNhatHoSoRealtime capNhatRealtime;
    private final BauChonService bauChonService;
    private final BieuQuyetRepository bieuQuyetRepository;
    private final ThanhVienCuocHopService thanhVienCuocHopService;
    private final NguoiDungRepository nguoiDungRepository;
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;
    private final CuocHopRepository cuocHopRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;

    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;
    private final KhachMoiCuocHopRepository khachMoiCuocHopRepository;
    private final ThongBaoService thongBao;
    private final DieuKienBatDauService dieuKienBatDau;
    private final LichSuPheDuyetService lichSuPheDuyetService;
    private final TomTatHoSoKetThuc tomTatHoSoKetThuc;

    @Transactional(readOnly = true)
    public LuaChonKeHoach layLuaChonKeHoach(Integer cuocHopId, Integer nguoiDungId) {
        phanQuyenCuocHopService.kiemTraLaThuKy(cuocHopId, nguoiDungId);
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        boolean doLanhDao = phanQuyenCuocHopService
                .coVaiTro(cuocHop.getNguoiDeXuat().getNguoiDungId(), "LANH_DAO");
        boolean noiBo = ThaoTacCuocHop.laCuocHopNoiBo(cuocHop);
        boolean canChonLanhDao = !doLanhDao
                && (!noiBo
                        || Boolean.TRUE.equals(cuocHop.getCoKhachMoiBenNgoai())
                        || khachMoiCuocHopRepository
                                .existsByCuocHop_CuocHopIdAndTrangThaiMoiNot(cuocHopId, "DA_HUY"));
        List<NguoiDung> hoatDong = layNguoiDungHoatDong();
        List<NguoiCoTheMoiResponse> chuTri = layLuaChonChuTri(hoatDong, noiBo, doLanhDao, cuocHop);
        List<NguoiCoTheMoiResponse> lanhDao = layLuaChonLanhDao(hoatDong);
        return new LuaChonKeHoach(
                chuTri,
                lanhDao,
                canChonLanhDao,
                layLuaChonThuKy(hoatDong, cuocHop),
                false,
                null,
                null);
    }

    @Transactional(readOnly = true)
    public List<NguoiCoTheMoiResponse> layThuKyCoTheDeXuat(Integer nguoiDungId) {
        phanQuyenCuocHopService.kiemTraQuyenTaoDeXuat(nguoiDungId);
        return layThuKyCoTheChon(nguoiDungId);
    }

    private NguoiCoTheMoiResponse chuyenLuaChonNguoiDung(NguoiDung nguoiDung) {
        return new NguoiCoTheMoiResponse(
                nguoiDung.getNguoiDungId(),
                nguoiDung.getHoTen(),
                nguoiDung.getPhongBan() == null ? null : nguoiDung.getPhongBan().getTenPhongBan(),
                nguoiDung.getChucVu());
    }

    public void capNhatKeHoach(
            Integer cuocHopId,
            CapNhatKeHoachCuocHopRequest request,
            Integer nguoiDangNhapId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);
        if (cuocHopId == null || request == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu thông tin kế hoạch");
        }
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!phanQuyenCuocHopService.laThuKyDuocPhanCong(cuocHopId, nguoiDangNhapId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ thư ký đang phụ trách được cập nhật kế hoạch");
        }
        if (ThaoTacCuocHop.choXacNhanDoiLich(cuocHop)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Xử lý lịch đang dời trước khi cập nhật kế hoạch");
        }
        boolean moLaiKeHoach = ThaoTacCuocHop.coTheLapLich(cuocHop);
        if (!ThaoTacCuocHop.dangLapKeHoach(cuocHop) && !moLaiKeHoach) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp không còn ở bước lập kế hoạch");
        }
        kiemTraThongTinKeHoach(request, cuocHop);
        ThaoTacCuocHop
                .thucHien(
                        () -> ThaoTacCuocHop
                                .kiemTraThayDoiKeHoachVoiLich(cuocHop,
                                        request.getLoaiHinh(),
                                        request.isCoKhachMoiBenNgoai()));
        if (moLaiKeHoach) {
            ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.moLaiDeCapNhatKeHoach(cuocHop));
        }
        NguoiDung nguoiChuTri = timChuTriHopLe(request, cuocHop);
        Integer tyLe = request.getTyLeThamDuToiThieu();
        if (tyLe != null && (tyLe < 0 || tyLe > 100)) {
            throw loi(HttpStatus.BAD_REQUEST, "Tỷ lệ tham dự tối thiểu phải từ 0 đến 100%");
        }
        if (tyLe != null) {
            cuocHop.setTyLeThamDuToiThieu(tyLe);
        }
        NguoiDung chuTriDaChon = nguoiChuTri;
        ThaoTacCuocHop
                .thucHien(
                        () -> ThaoTacCuocHop
                                .capNhatKeHoach(cuocHop,
                                        request.getTieuDe().trim(),
                                        request.getMucTieu(),
                                        request.getNoiDungDuKien(),
                                        request.getLoaiHinh(),
                                        chuTriDaChon,
                                        request.isCoKhachMoiBenNgoai()));
        cuocHop.setThuKyCuocHop(phanCongXuLyKeHoachService
                                .chonThuKyCuocHop(cuocHop, request.getThuKyCuocHopId()));
        if (moLaiKeHoach) {
            lichSuPheDuyetService
                    .ghiNhan(cuocHopId,
                            null,
                            null,
                            nguoiDangNhapId,
                            "KE_HOACH",
                            "YEU_CAU_CHINH_SUA",
                            "Thư ký mở lại kế hoạch đã duyệt để cập nhật",
                            phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId));
        }
        capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDangNhapId);
    }

    private void kiemTraThongTinKeHoach(CapNhatKeHoachCuocHopRequest request, CuocHop cuocHop) {
        if (request.getTieuDe() == null
                || request.getTieuDe().isBlank()
                || request.getTieuDe().trim().length() > 255) {
            throw loi(HttpStatus.BAD_REQUEST, "Tiêu đề phải có từ 1 đến 255 ký tự");
        }
        if (request.getLoaiHinh() == null
                || !Set.of("TRUC_TIEP", "TRUC_TUYEN").contains(request.getLoaiHinh())) {
            throw loi(HttpStatus.BAD_REQUEST, "Loại hình cuộc họp không hợp lệ");
        }
        if (cuocHop.getPhamViCuocHop() == null
                || !Set
                        .of(
                                "NOI_BO",
                                "LIEN_PHONG_BAN",
                                "TOAN_CO_QUAN",
                                "BEN_NGOAI")
                        .contains(cuocHop.getPhamViCuocHop())) {
            throw loi(HttpStatus.BAD_REQUEST, "Phạm vi cuộc họp không hợp lệ");
        }
    }

    private NguoiDung timChuTriHopLe(CapNhatKeHoachCuocHopRequest request, CuocHop cuocHop) {
        NguoiDung nguoiChuTri = null;
        if (request.getNguoiChuTriId() != null) {
            nguoiChuTri = nguoiDungRepository
                    .findById(request.getNguoiChuTriId())
                    .orElseThrow(() -> loi(HttpStatus.BAD_REQUEST, "Không tìm thấy người chủ trì"));
            if (!NguoiDungHienTaiService.dangHoatDong(nguoiChuTri)) {
                throw loi(HttpStatus.BAD_REQUEST, "Người chủ trì không hoạt động");
            }
            boolean doLanhDao = phanQuyenCuocHopService
                    .coVaiTro(
                            cuocHop.getNguoiDeXuat().getNguoiDungId(),
                            "LANH_DAO");
            if (ThaoTacCuocHop.laCuocHopNoiBo(cuocHop)
                    && !doLanhDao
                    && (cuocHop.getPhongBanChuTri() == null
                            || !phanQuyenCuocHopService
                                    .laTruongPhongCuaPhongBan(request.getNguoiChuTriId(),
                                            cuocHop.getPhongBanChuTri().getPhongBanId()))) {
                throw loi(
                        HttpStatus.BAD_REQUEST,
                        "Người chủ trì phải là trưởng phòng của phòng tổ chức");
            }
        }
        return nguoiChuTri;
    }

    /** Kiểm tra điều kiện trên dữ liệu đã khóa trước khi ghi thời gian bắt đầu thực tế. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void batDauCuocHop(
            Integer cuocHopId,
            Integer nguoiDangNhapId,
            String lyDoNgoaiLe) {

        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);

        CuocHop cuocHop = timCuocHopVaKhoa(cuocHopId);

        kiemTraQuyenDieuHanhCuocHop(cuocHop,
                nguoiDangNhapId);

        dieuKienBatDau.kiemTraBatDau(cuocHop,
                        nguoiDangNhapId,
                        java.time.LocalDateTime.now(),
                        lyDoNgoaiLe);

        try {
            ThaoTacCuocHop.batDauCuocHop(cuocHop);
        } catch (IllegalStateException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    ex.getMessage(),
                    ex);
        }
        thanhVienCuocHopService.baoCuocHopBatDau(cuocHop, nguoiDangNhapId);
        capNhatRealtime.baoCuocHop(cuocHop, nguoiDangNhapId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void diemDanhKhach(
            Integer cuocHopId,
            Integer khachId,
            Integer nguoiDungId,
            boolean coMat) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = timCuocHopVaKhoa(cuocHopId);
        if (!phanCongXuLyKeHoachService.laThuKyToChuc(cuocHop, nguoiDungId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ thư ký tổ chức được điểm danh khách");
        }
        LocalDateTime now = java.time.LocalDateTime.now();
        if (!ThaoTacCuocHop.dangDienRa(cuocHop)
                && (!ThaoTacCuocHop.coTheLapLich(cuocHop)
                        || !ThaoTacCuocHop.coLichDaXacNhan(cuocHop)
                        || !DieuKienBatDauService
                                .trongGioDiemDanhTruocHop(ThaoTacCuocHop.lichHienHanh(cuocHop), now))) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chưa đến thời điểm điểm danh hoặc cuộc họp đã kết thúc");
        }
        KhachMoiCuocHop khach = timKhachConHieuLuc(khachId, cuocHopId);
        if ("TU_CHOI".equals(khach.getTrangThaiMoi())) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Khách đã từ chối; cần xác nhận lại lời mời trước khi điểm danh.");
        }
        DieuKienBatDauResponses.BaoCao truoc = dieuKienBatDau.truocThayDoiThamDu(cuocHop, nguoiDungId);
        if (coMat && "CHO_PHAN_HOI".equals(khach.getTrangThaiMoi())) {
            khach.setTrangThaiMoi("DONG_Y");
        }
        khach.setTrangThaiThamDu(coMat ? "CO_MAT" : "VANG_MAT");
        khach.setThoiGianDiemDanh(now);
        dieuKienBatDau.ghiNhanGiamTyLe(cuocHop, truoc, nguoiDungId);
        capNhatRealtime.baoCuocHop(cuocHop, nguoiDungId);
    }

    @Transactional(readOnly = true)
    public DieuKienBatDauResponses.BaoCao layDieuKienBatDau(
            Integer cuocHopId,
            Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        kiemTraQuyenDieuHanhCuocHop(cuocHop, nguoiDungId);
        return dieuKienBatDau.baoCao(cuocHop, nguoiDungId, java.time.LocalDateTime.now());
    }

    /** Kiểm tra các phiên chưa xử lý xong trước khi ghi nhận kết thúc cuộc họp. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void ketThucCuocHop(
            Integer cuocHopId,
            Integer nguoiDangNhapId) {

        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);

        CuocHop cuocHop = timCuocHopVaKhoa(cuocHopId);

        kiemTraQuyenDieuHanhCuocHop(cuocHop,
                nguoiDangNhapId);

        // Lặp lại sau khi một người điều hành khác vừa kết thúc: không ghi đè giờ, không gửi lại thông báo.
        if ("DA_KET_THUC".equals(cuocHop.getTrangThai()) && ThaoTacCuocHop.daKetThuc(cuocHop)) {
            return;
        }
        if (!ThaoTacCuocHop.dangDienRa(cuocHop) || !"DANG_DIEN_RA".equals(cuocHop.getTrangThai())) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ được kết thúc cuộc họp đang diễn ra");
        }

        List<PhienCanDong> canXuLy = layPhienDangMo(cuocHopId);
        if (!canXuLy.isEmpty()) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Còn "
                            + canXuLy.size()
                            + " lượt cần xử lý trước khi kết thúc: "
                            + noiTenBaPhienDau(canXuLy)
                            + (canXuLy.size() > 3 ? "; …" : ""));
        }
        try {
            ThaoTacCuocHop.ketThucCuocHop(cuocHop);
        } catch (IllegalStateException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    ex.getMessage(),
                    ex);
        }
        ArrayList<NguoiDung> nguoiNhan = new ArrayList<NguoiDung>();
        nguoiNhan.add(cuocHop.getNguoiChuTri());
        nguoiNhan.add(cuocHop.getThuKyCuocHop());
        themNguoiNhanThongBao(cuocHop, nguoiNhan);
        thongBao.gui(cuocHop,
                        nguoiDangNhapId,
                        "CUOC_HOP_KET_THUC",
                        "Cuộc họp đã kết thúc",
                        cuocHop.getTieuDe() + " · Hồ sơ sau họp sẽ được xử lý theo quyền của bạn.",
                        nguoiNhan.toArray(NguoiDung[]::new));
        capNhatRealtime.baoCuocHop(cuocHop, nguoiDangNhapId);
    }

    @Transactional(readOnly = true)
    public List<PhienCanDong> layPhienCanDong(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        kiemTraQuyenDieuHanhCuocHop(cuocHop, nguoiDungId);
        if (ThaoTacCuocHop.dangDienRa(cuocHop) && "DANG_DIEN_RA".equals(cuocHop.getTrangThai())) {
            return layPhienDangMo(cuocHopId);
        } else {
            return List.of();
        }
    }

    /** Chuẩn bị danh sách việc phải xử lý và các cảnh báo để chủ trì quyết định kết thúc. */
    @Transactional(readOnly = true)
    public BaoCaoKetThuc layDieuKienKetThuc(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        kiemTraQuyenDieuHanhCuocHop(cuocHop, nguoiDungId);
        LocalDateTime now = java.time.LocalDateTime.now();
        DieuKienBatDauResponses.BaoCao thamDu = dieuKienBatDau.baoCao(cuocHop, nguoiDungId, now);
        boolean dangHop = ThaoTacCuocHop.dangDienRa(cuocHop)
                && "DANG_DIEN_RA".equals(cuocHop.getTrangThai());
        List<PhienCanDong> phien = dangHop ? layPhienDangMo(cuocHopId) : List.<PhienCanDong>of();
        List<BieuQuyet> bieuQuyet = bieuQuyetRepository.findByCuocHop_CuocHopId(cuocHopId);
        long daDong = demBieuQuyetDaDong(bieuQuyet);
        long nhap = demBieuQuyetNhap(bieuQuyet);
        TomTatHoSoKetThucResponses.SoLieu hoSo = tomTatHoSoKetThuc.lay(cuocHopId);
        ArrayList<String> canhBao = new ArrayList<String>();
        if (hoSo.soNghiQuyetChuaXuLy() > 0) {
            canhBao.add(
                            "Còn " + hoSo.soNghiQuyetChuaXuLy()
                                    + " nghị quyết chưa xử lý xong. Không tự xem là đã thông qua khi kết thúc.");
        }
        if (!thamDu.datTyLe()) {
            canhBao.add("Tỷ lệ hiện tại dưới ngưỡng; vẫn được kết thúc.");
        }
        if (nhap > 0) {
            canhBao.add(
                            "Còn " + nhap
                                    + " phiên biểu quyết nháp chưa mở; sẽ không được mở sau khi kết thúc và không tính vào kết quả.");
        }
        if (cuocHop.getNoiDungDuKien() != null && !cuocHop.getNoiDungDuKien().isBlank()) {
            canhBao.add(
                            "Đối chiếu nội dung dự kiến với nội dung đã thảo luận. Hệ thống chưa theo dõi trạng thái hoàn thành từng mục; người điều hành tự xác nhận.");
        }
        canhBao.add(
                        "Điểm danh và điều hành sẽ chuyển sang chế độ chỉ xem; lịch sử phiếu đã chốt được giữ nguyên.");
        LichHop lich = ThaoTacCuocHop.lichHienHanh(cuocHop);
        if (lich != null
                && lich.getThoiGianKetThuc() != null
                && now.isAfter(lich.getThoiGianKetThuc())) {
            canhBao.add("Cuộc họp đã quá giờ dự kiến; vẫn được kết thúc bình thường.");
        }
        return new BaoCaoKetThuc(
                dangHop && phien.isEmpty(),
                thamDu.tongMoi(),
                thamDu.coMat(),
                daDong,
                nhap,
                phien,
                List.copyOf(canhBao),
                hoSo);
    }

    /** Giữ thứ tự xử lý trên màn hình kết thúc họp: biểu quyết, đề cử rồi đến lượt bầu. */
    private List<PhienCanDong> layPhienDangMo(Integer cuocHopId) {
        List<BieuQuyet> bieuQuyet = bieuQuyetRepository.findByCuocHop_CuocHopIdAndTrangThaiOrderByBieuQuyetIdAsc(
                cuocHopId, "DANG_MO");
        List<QuyTacKetThucCuocHopProjection.Luot> cacLuotBau = bauChonService.layVongCanXuLy(cuocHopId);
        List<BauChonResponses.CuocBau> cacDeCu = bauChonService.layDeCuDangMo(cuocHopId);

        List<PhienCanDong> danhSach = new ArrayList<>();
        for (BieuQuyet phien : bieuQuyet) {
            danhSach.add(new PhienCanDong(phien.getBieuQuyetId(), "bieu-quyet", phien.getTieuDe(),
                    "Chủ trì", "DANG_MO", "Đóng biểu quyết"));
        }
        for (BauChonResponses.CuocBau deCu : cacDeCu) {
            danhSach.add(new PhienCanDong(deCu.cuocBauId(), "de-cu", deCu.tieuDe(),
                    "Chủ trì", "DANG_DE_CU", "Chốt hoặc hủy đề cử"));
        }
        for (QuyTacKetThucCuocHopProjection.Luot luot : cacLuotBau) {
            String tieuDe = luot.tieuDe() + " · Vòng " + luot.soVong();
            danhSach.add(new PhienCanDong(luot.vongBauId(), "bau-chon", tieuDe,
                    "Chủ trì", luot.trangThai(), QuyTacKetThucCuocHop.hanhDong(luot.trangThai())));
        }
        return List.copyOf(danhSach);
    }

    private CuocHop timCuocHopVaKhoa(Integer cuocHopId) {

        if (cuocHopId == null || cuocHopId <= 0) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Mã cuộc họp không hợp lệ");
        }

        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> loi(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));

        return cuocHop;
    }

    private void kiemTraQuyenDieuHanhCuocHop(
            CuocHop cuocHop,
            Integer nguoiDungId) {

        boolean laChuTri = ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId);

        boolean laThuKyPhuTrach = phanQuyenCuocHopService
                .laThuKyDuocPhanCong(cuocHop.getCuocHopId(),
                        nguoiDungId);

        if (!laChuTri && !laThuKyPhuTrach) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ chủ trì hoặc thư ký đang phụ trách được bắt đầu/kết thúc cuộc họp");
        }
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }

    private List<NguoiDung> layNguoiDungHoatDong() {
        List<NguoiDung> daSapXep = new ArrayList<>();
        for (NguoiDung nguoiDung : nguoiDungRepository.findAll()) {
            if (!NguoiDungHienTaiService.dangHoatDong(nguoiDung)) {
                continue;
            }
            daSapXep.add(nguoiDung);
        }
        daSapXep.sort(Comparator.comparing(NguoiDung::getHoTen));
        return Collections.unmodifiableList(daSapXep);
    }

    private List<NguoiCoTheMoiResponse> layLuaChonChuTri(
            List<NguoiDung> hoatDong, boolean noiBo, boolean doLanhDao, CuocHop cuocHop) {
        List<NguoiCoTheMoiResponse> ketQua = new ArrayList<>();
        for (NguoiDung nguoiDung : hoatDong) {
            if (noiBo
                    && !doLanhDao
                    && (cuocHop.getPhongBanChuTri() == null
                            || !nguoiDung
                                    .getNguoiDungId()
                                    .equals(cuocHop.getPhongBanChuTri().getTruongPhongId()))) {
                continue;
            }
            NguoiCoTheMoiResponse nguoiCoTheMoiResponse = this.chuyenLuaChonNguoiDung(nguoiDung);
            ketQua.add(nguoiCoTheMoiResponse);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<NguoiCoTheMoiResponse> layLuaChonLanhDao(List<NguoiDung> hoatDong) {
        List<NguoiCoTheMoiResponse> ketQua = new ArrayList<>();
        for (NguoiDung nguoiDung : hoatDong) {
            if (!phanQuyenCuocHopService.coVaiTro(nguoiDung.getNguoiDungId(), "LANH_DAO")) {
                continue;
            }
            NguoiCoTheMoiResponse nguoiCoTheMoiResponse = this.chuyenLuaChonNguoiDung(nguoiDung);
            ketQua.add(nguoiCoTheMoiResponse);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<NguoiCoTheMoiResponse> layLuaChonThuKy(List<NguoiDung> hoatDong, CuocHop cuocHop) {
        List<NguoiCoTheMoiResponse> ketQua = new ArrayList<>();
        for (NguoiDung nguoiDung : hoatDong) {
            if (!phanCongXuLyKeHoachService.laNguoiCoTheLamThuKy(nguoiDung)) {
                continue;
            }
            if (ThaoTacCuocHop.laNguoiDeXuat(cuocHop, nguoiDung.getNguoiDungId())) {
                continue;
            }
            NguoiCoTheMoiResponse nguoiCoTheMoiResponse = this.chuyenLuaChonNguoiDung(nguoiDung);
            ketQua.add(nguoiCoTheMoiResponse);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<NguoiCoTheMoiResponse> layThuKyCoTheChon(Integer nguoiDungId) {
        List<NguoiDung> daSapXep = new ArrayList<>();
        for (NguoiDung nguoiDung : nguoiDungRepository.findAll()) {
            if (nguoiDung.getNguoiDungId().equals(nguoiDungId)) {
                continue;
            }
            if (!phanCongXuLyKeHoachService.laNguoiCoTheLamThuKy(nguoiDung)) {
                continue;
            }
            daSapXep.add(nguoiDung);
        }
        daSapXep.sort(
                Comparator.comparing(NguoiDung::getHoTen).thenComparing(NguoiDung::getNguoiDungId));
        List<NguoiCoTheMoiResponse> ketQua = new ArrayList<>();
        for (NguoiDung nguoiDung : daSapXep) {
            NguoiCoTheMoiResponse nguoiCoTheMoiResponse = this.chuyenLuaChonNguoiDung(nguoiDung);
            ketQua.add(nguoiCoTheMoiResponse);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private KhachMoiCuocHop timKhachConHieuLuc(Integer khachId, Integer cuocHopId) {
        KhachMoiCuocHop khach = khachMoiCuocHopRepository.findById(khachId).orElse(null);
        if (khach == null
                || !cuocHopId.equals(khach.getCuocHop().getCuocHopId())
                || "DA_HUY".equals(khach.getTrangThaiMoi())) {
            throw loi(HttpStatus.NOT_FOUND, "Không tìm thấy lời mời khách còn hiệu lực");
        }
        return khach;
    }

    private String noiTenBaPhienDau(List<PhienCanDong> canXuLy) {
        int soLuong = 0;
        StringJoiner ketQua = new StringJoiner("; ");
        for (PhienCanDong phienCanDong : canXuLy) {
            if (soLuong >= 3) {
                break;
            }
            soLuong++;
            String giaTri = phienCanDong.ten();
            ketQua.add(giaTri);
        }
        return ketQua.toString();
    }

    private void themNguoiNhanThongBao(CuocHop cuocHop, ArrayList<NguoiDung> nguoiNhan) {
        for (ThanhVienCuocHop thanhVien : cuocHop.getDanhSachThanhVien()) {
            if (!"CHO_PHAN_HOI".equals(thanhVien.getTrangThaiMoi())
                    && !"DA_XAC_NHAN".equals(thanhVien.getTrangThaiMoi())) {
                continue;
            }
            NguoiDung nguoiDung = thanhVien.getNguoiDung();
            if (nguoiDung == null) {
                continue;
            }
            if (!NguoiDungHienTaiService.dangHoatDong(nguoiDung)) {
                continue;
            }
            nguoiNhan.add(nguoiDung);
        }
    }

    private long demBieuQuyetDaDong(List<BieuQuyet> bieuQuyet) {
        long soLuong = 0;
        for (BieuQuyet mucBieuQuyet : bieuQuyet) {
            if (!"DA_DONG".equals(mucBieuQuyet.getTrangThai())) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }

    private long demBieuQuyetNhap(List<BieuQuyet> bieuQuyet) {
        long soLuong = 0;
        for (BieuQuyet mucBieuQuyet : bieuQuyet) {
            if (!"NHAP".equals(mucBieuQuyet.getTrangThai())) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }
}
