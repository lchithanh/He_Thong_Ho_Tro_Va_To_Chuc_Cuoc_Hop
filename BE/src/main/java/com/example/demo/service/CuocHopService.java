package com.example.demo.service;

import java.util.Comparator;
import java.util.List;
import java.util.Set;
import com.example.demo.dto.response.NguoiCoTheMoiResponse;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.dto.request.CapNhatKeHoachCuocHopRequest;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.repository.BieuQuyetRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.NguoiDungRepository;
import lombok.RequiredArgsConstructor;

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
    private final com.example.demo.repository.NghiSuCuocHopRepository nghiSuRepository;
    private final LichSuPheDuyetService lichSuPheDuyetService;

    public record LuaChonKeHoach(
            List<NguoiCoTheMoiResponse> nguoiChuTri,
            List<NguoiCoTheMoiResponse> lanhDaoDuyet,
            boolean canChonLanhDao,
            List<NguoiCoTheMoiResponse> thuKyCuocHop, boolean thuKyNhomCoDinh, String capDuyetCuoiNhom, Integer nguoiDuyetNhomId) {}

    @Transactional(readOnly = true)
    public LuaChonKeHoach layLuaChonKeHoach(Integer cuocHopId, Integer nguoiDungId) {
        phanQuyenCuocHopService.kiemTraLaThuKy(cuocHopId, nguoiDungId);
        CuocHop ch = cuocHopRepository.findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        boolean doLanhDao = phanQuyenCuocHopService.coVaiTro(ch.getNguoiDeXuat().getNguoiDungId(), "LANH_DAO");
        boolean noiBo = ThaoTacCuocHop.laCuocHopNoiBo(ch);
        boolean canChonLanhDao = !doLanhDao && (!noiBo || Boolean.TRUE.equals(ch.getCoKhachMoiBenNgoai())
                || khachMoiCuocHopRepository.existsByCuocHop_CuocHopIdAndTrangThaiMoiNot(cuocHopId, "DA_HUY"));
        List<NguoiDung> hoatDong = nguoiDungRepository.findAll().stream()
                .filter(NguoiDungHienTaiService::dangHoatDong)
                .sorted(Comparator.comparing(NguoiDung::getHoTen))
                .toList();
        List<NguoiCoTheMoiResponse> chuTri = hoatDong.stream()
                .filter(nd -> !noiBo || doLanhDao || (ch.getPhongBanChuTri() != null
                        && nd.getNguoiDungId().equals(ch.getPhongBanChuTri().getTruongPhongId())))
                .map(this::chuyenLuaChonNguoiDung)
                .toList();
        List<NguoiCoTheMoiResponse> lanhDao = hoatDong.stream()
                .filter(nd -> phanQuyenCuocHopService.coVaiTro(nd.getNguoiDungId(), "LANH_DAO"))
                .map(this::chuyenLuaChonNguoiDung)
                .toList();
        return new LuaChonKeHoach(chuTri, lanhDao, canChonLanhDao, hoatDong.stream()
                .filter(phanCongXuLyKeHoachService::laNguoiCoTheLamThuKy)
                .filter(nd -> !ThaoTacCuocHop.laNguoiDeXuat(ch, nd.getNguoiDungId()))
                .map(this::chuyenLuaChonNguoiDung).toList(), false, null, null);
    }

    @Transactional(readOnly = true)
    public List<NguoiCoTheMoiResponse> layThuKyCoTheDeXuat(Integer nguoiDungId) {
        phanQuyenCuocHopService.kiemTraQuyenTaoDeXuat(nguoiDungId);
        return nguoiDungRepository.findAll().stream()
                .filter(nd -> !nd.getNguoiDungId().equals(nguoiDungId))
                .filter(phanCongXuLyKeHoachService::laNguoiCoTheLamThuKy)
                .sorted(Comparator.comparing(NguoiDung::getHoTen).thenComparing(NguoiDung::getNguoiDungId))
                .map(this::chuyenLuaChonNguoiDung)
                .toList();
    }

    private NguoiCoTheMoiResponse chuyenLuaChonNguoiDung(NguoiDung nguoiDung) {
        return new NguoiCoTheMoiResponse(nguoiDung.getNguoiDungId(), nguoiDung.getHoTen(),
                nguoiDung.getPhongBan() == null ? null : nguoiDung.getPhongBan().getTenPhongBan(), nguoiDung.getChucVu());
    }

    public void capNhatKeHoach(Integer cuocHopId, CapNhatKeHoachCuocHopRequest request, Integer nguoiDangNhapId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);
        if (cuocHopId == null || request == null) throw loi(HttpStatus.BAD_REQUEST, "Thiếu thông tin kế hoạch");
        CuocHop ch = cuocHopRepository.findByIdForUpdate(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!phanQuyenCuocHopService.laThuKyDuocPhanCong(cuocHopId, nguoiDangNhapId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ thư ký đang phụ trách được cập nhật kế hoạch");
        }
        if (ThaoTacCuocHop.choXacNhanDoiLich(ch)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Xử lý lịch đang dời trước khi cập nhật kế hoạch");
        }
        boolean moLaiKeHoach = ThaoTacCuocHop.coTheLapLich(ch);
        if (!ThaoTacCuocHop.dangLapKeHoach(ch) && !moLaiKeHoach) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp không còn ở bước lập kế hoạch");
        }
        if (request.getTieuDe() == null || request.getTieuDe().isBlank()
                || request.getTieuDe().trim().length() > 255) {
            throw loi(HttpStatus.BAD_REQUEST, "Tiêu đề phải có từ 1 đến 255 ký tự");
        }
        if (request.getLoaiHinh() == null || !Set.of("TRUC_TIEP", "TRUC_TUYEN").contains(request.getLoaiHinh())) {
            throw loi(HttpStatus.BAD_REQUEST, "Loại hình cuộc họp không hợp lệ");
        }
        if (ch.getPhamViCuocHop() == null || !Set.of(
                "NOI_BO", "LIEN_PHONG_BAN", "TOAN_CO_QUAN", "BEN_NGOAI")
                .contains(ch.getPhamViCuocHop())) {
            throw loi(HttpStatus.BAD_REQUEST, "Phạm vi cuộc họp không hợp lệ");
        }
        ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.kiemTraThayDoiKeHoachVoiLich(
                ch, request.getLoaiHinh(), request.isCoKhachMoiBenNgoai()));
        if (moLaiKeHoach) {
            ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.moLaiDeCapNhatKeHoach(ch));
        }
        NguoiDung nguoiChuTri = null;
        if (request.getNguoiChuTriId() != null) {
            nguoiChuTri = nguoiDungRepository.findById(request.getNguoiChuTriId())
                    .orElseThrow(() -> loi(HttpStatus.BAD_REQUEST, "Không tìm thấy người chủ trì"));
            if (!NguoiDungHienTaiService.dangHoatDong(nguoiChuTri)) throw loi(HttpStatus.BAD_REQUEST, "Người chủ trì không hoạt động");
            boolean doLanhDao = phanQuyenCuocHopService.coVaiTro(
                    ch.getNguoiDeXuat().getNguoiDungId(), "LANH_DAO");
            if (ThaoTacCuocHop.laCuocHopNoiBo(ch) && !doLanhDao
                    && (ch.getPhongBanChuTri() == null
                    || !phanQuyenCuocHopService.laTruongPhongCuaPhongBan(
                            request.getNguoiChuTriId(), ch.getPhongBanChuTri().getPhongBanId()))) {
                throw loi(HttpStatus.BAD_REQUEST, "Người chủ trì phải là trưởng phòng của phòng tổ chức");
            }
        }
        Integer tyLe = request.getTyLeThamDuToiThieu();
        if (tyLe != null && (tyLe < 0 || tyLe > 100)) {
            throw loi(HttpStatus.BAD_REQUEST, "Tỷ lệ tham dự tối thiểu phải từ 0 đến 100%");
        }
        if (tyLe != null) ch.setTyLeThamDuToiThieu(tyLe);
        NguoiDung chuTriDaChon = nguoiChuTri;
        ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.capNhatKeHoach(ch,
                request.getTieuDe().trim(), request.getMucTieu(), request.getNoiDungDuKien(),
                request.getLoaiHinh(), chuTriDaChon, request.isCoKhachMoiBenNgoai()));
        ch.setThuKyCuocHop(phanCongXuLyKeHoachService.chonThuKyCuocHop(ch, request.getThuKyCuocHopId()));
        if (moLaiKeHoach) {
            lichSuPheDuyetService.ghiNhan(cuocHopId, null, null, nguoiDangNhapId, "KE_HOACH",
                    "YEU_CAU_CHINH_SUA", "Thư ký mở lại kế hoạch đã duyệt để cập nhật",
                    phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId));
        }
        capNhatRealtime.baoNguoiPhuTrach(ch, nguoiDangNhapId);
    }
    
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void batDauCuocHop(
            Integer cuocHopId,
            Integer nguoiDangNhapId, String lyDoNgoaiLe) {

        nguoiDungHienTaiService.layTaiKhoanHoatDong(
                nguoiDangNhapId);

        CuocHop cuocHop = timCuocHopVaKhoa(cuocHopId);

        kiemTraQuyenDieuHanhCuocHop(
                cuocHop,
                nguoiDangNhapId);

        dieuKienBatDau.kiemTraBatDau(cuocHop, nguoiDangNhapId, java.time.LocalDateTime.now(), lyDoNgoaiLe);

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
    public void diemDanhKhach(Integer cuocHopId, Integer khachId, Integer nguoiDungId, boolean coMat) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop hop = timCuocHopVaKhoa(cuocHopId);
        if (!phanCongXuLyKeHoachService.laThuKyToChuc(hop, nguoiDungId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ thư ký tổ chức được điểm danh khách");
        }
        var now = java.time.LocalDateTime.now();
        if (!ThaoTacCuocHop.dangDienRa(hop) && (!ThaoTacCuocHop.coTheLapLich(hop)
                || !ThaoTacCuocHop.coLichDaXacNhan(hop)
                || !DieuKienBatDauService.trongGioDiemDanhTruocHop(ThaoTacCuocHop.lichHienHanh(hop), now))) {
            throw loi(HttpStatus.CONFLICT, "Chưa đến thời điểm điểm danh hoặc cuộc họp đã kết thúc");
        }
        var khach = khachMoiCuocHopRepository.findById(khachId)
                .filter(k -> cuocHopId.equals(k.getCuocHop().getCuocHopId()) && !"DA_HUY".equals(k.getTrangThaiMoi()))
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy lời mời khách còn hiệu lực"));
        if ("TU_CHOI".equals(khach.getTrangThaiMoi())) {
            throw loi(HttpStatus.CONFLICT, "Khách đã từ chối; cần xác nhận lại lời mời trước khi điểm danh.");
        }
        var truoc = dieuKienBatDau.truocThayDoiThamDu(hop, nguoiDungId);
        if (coMat && "CHO_PHAN_HOI".equals(khach.getTrangThaiMoi())) khach.setTrangThaiMoi("DONG_Y");
        khach.setTrangThaiThamDu(coMat ? "CO_MAT" : "VANG_MAT");
        khach.setThoiGianDiemDanh(now);
        dieuKienBatDau.ghiNhanGiamTyLe(hop, truoc, nguoiDungId);
        capNhatRealtime.baoCuocHop(hop, nguoiDungId);
    }

    @Transactional(readOnly = true)
    public DieuKienBatDauService.BaoCao layDieuKienBatDau(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop hop = cuocHopRepository.findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        kiemTraQuyenDieuHanhCuocHop(hop, nguoiDungId);
        return dieuKienBatDau.baoCao(hop, nguoiDungId, java.time.LocalDateTime.now());
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void ketThucCuocHop(
            Integer cuocHopId,
            Integer nguoiDangNhapId) {

        nguoiDungHienTaiService.layTaiKhoanHoatDong(
                nguoiDangNhapId);

        CuocHop cuocHop = timCuocHopVaKhoa(cuocHopId);

        kiemTraQuyenDieuHanhCuocHop(
                cuocHop,
                nguoiDangNhapId);

        if (!ThaoTacCuocHop.dangDienRa(cuocHop)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ được kết thúc cuộc họp đang diễn ra");
        }

        if (nghiSuRepository.existsByCuocHopIdAndTrangThai(cuocHopId, QuyTacNghiSu.DANG)) {
            throw loi(HttpStatus.CONFLICT, "Cần ghi nhận kết quả hoặc tạm hoãn nội dung đang thảo luận trước khi kết thúc.");
        }
        if (!layPhienDangMo(cuocHopId).isEmpty()) {
            throw loi(HttpStatus.CONFLICT, "Cần xử lý các phiên biểu quyết, đề cử và vòng bầu chưa hoàn tất trước khi kết thúc.");
        }
        try {
            ThaoTacCuocHop.ketThucCuocHop(cuocHop);
        } catch (IllegalStateException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    ex.getMessage(),
                    ex);
        }
        thongBao.gui(cuocHop, nguoiDangNhapId, "CUOC_HOP_KET_THUC", "Cuộc họp đã kết thúc",
                cuocHop.getTieuDe() + " · Có thể soạn biên bản và kết luận.",
                cuocHop.getNguoiChuTri(), cuocHop.getThuKyCuocHop());
        capNhatRealtime.baoCuocHop(cuocHop, nguoiDangNhapId);
    }

    public record PhienCanDong(Integer id, String loai, String ten, String quyenDong) {}

    @Transactional(readOnly = true)
    public List<PhienCanDong> layPhienCanDong(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop hop = cuocHopRepository.findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        kiemTraQuyenDieuHanhCuocHop(hop, nguoiDungId);
        return ThaoTacCuocHop.dangDienRa(hop) ? layPhienDangMo(cuocHopId) : List.of();
    }

    public record BaoCaoKetThuc(boolean duocKetThuc, int tongMoi, int coMat,
            long soBieuQuyetDaDong, long soBieuQuyetNhap, List<PhienCanDong> phienCanDong,
            List<String> canhBao, boolean coNghiSuDangThaoLuan) {}

    @Transactional(readOnly = true)
    public BaoCaoKetThuc layDieuKienKetThuc(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop hop = cuocHopRepository.findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        kiemTraQuyenDieuHanhCuocHop(hop, nguoiDungId);
        var now = java.time.LocalDateTime.now();
        var thamDu = dieuKienBatDau.baoCao(hop, nguoiDungId, now);
        var phien = layPhienDangMo(cuocHopId);
        var bieuQuyet = bieuQuyetRepository.findByCuocHop_CuocHopId(cuocHopId);
        long daDong = bieuQuyet.stream().filter(p -> "DA_DONG".equals(p.getTrangThai())).count();
        long nhap = bieuQuyet.stream().filter(p -> "NHAP".equals(p.getTrangThai())).count();
        var canhBao = new java.util.ArrayList<String>();
        var nghiSu = nghiSuRepository.findByCuocHopIdOrderByThuTuAsc(cuocHopId);
        boolean dangThaoLuan = nghiSu.stream().anyMatch(m -> QuyTacNghiSu.DANG.equals(m.getTrangThai()));
        long chuaLam = nghiSu.stream().filter(m -> QuyTacNghiSu.CHUA.equals(m.getTrangThai())).count();
        if (dangThaoLuan) canhBao.add("Còn nội dung đang thảo luận. Ghi nhận kết quả hoặc tạm hoãn trước khi kết thúc.");
        if (chuaLam > 0) canhBao.add("Còn " + chuaLam + " nội dung chưa thực hiện. Gợi ý biên bản sẽ ghi nhận tình trạng này, không coi là đã thông qua.");
        if (!thamDu.datTyLe()) canhBao.add("Tỷ lệ hiện tại dưới ngưỡng; vẫn được kết thúc.");
        if (nhap > 0) canhBao.add("Còn " + nhap + " phiên biểu quyết nháp chưa mở; không tính vào kết quả.");
        var lich = ThaoTacCuocHop.lichHienHanh(hop);
        if (lich != null && lich.getThoiGianKetThuc() != null && now.isAfter(lich.getThoiGianKetThuc()))
            canhBao.add("Cuộc họp đã quá giờ dự kiến; vẫn được kết thúc bình thường.");
        return new BaoCaoKetThuc(ThaoTacCuocHop.dangDienRa(hop) && phien.isEmpty() && !dangThaoLuan,
                thamDu.tongMoi(), thamDu.coMat(), daDong, nhap, phien, java.util.List.copyOf(canhBao), dangThaoLuan);
    }

    private List<PhienCanDong> layPhienDangMo(Integer cuocHopId) {
        var bieuQuyet = bieuQuyetRepository.findByCuocHop_CuocHopIdAndTrangThaiOrderByBieuQuyetIdAsc(
                cuocHopId, "DANG_MO").stream()
                .map(phien -> new PhienCanDong(phien.getBieuQuyetId(), "bieu-quyet", phien.getTieuDe(), "Chủ trì"));
        var bauChon = bauChonService.layVongDangMo(cuocHopId).stream()
                .map(vong -> new PhienCanDong(vong.vongBauId(), "bau-chon",
                        vong.tieuDe() + " · Vòng " + vong.soVong(), "Chủ trì"));
        var deCu = bauChonService.layDeCuDangMo(cuocHopId).stream()
                .map(cb -> new PhienCanDong(cb.cuocBauId(), "de-cu", cb.tieuDe() + " · Đang đề cử", "Chủ trì"));
        var chuaHoanTat = bauChonService.layVongChoPhanDinh(cuocHopId).stream()
                .map(v -> new PhienCanDong(v.vongBauId(), "bau-chon", v.tieuDe() + " · Vòng " + v.soVong() + " chưa hoàn tất", "Chủ trì"));
        return java.util.stream.Stream.of(bieuQuyet, bauChon, deCu, chuaHoanTat)
                .flatMap(java.util.function.Function.identity()).toList();
    }

    private CuocHop timCuocHopVaKhoa(Integer cuocHopId) {

        if (cuocHopId == null || cuocHopId <= 0) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Mã cuộc họp không hợp lệ");
        }

        CuocHop cuocHop = cuocHopRepository.findByIdForUpdate(cuocHopId)
                .orElseThrow(() -> loi(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy cuộc họp"));

        return cuocHop;
    }

    private void kiemTraQuyenDieuHanhCuocHop(
            CuocHop cuocHop,
            Integer nguoiDungId) {

        boolean laChuTri =
                ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId);

        boolean laThuKyPhuTrach =
                phanQuyenCuocHopService.laThuKyDuocPhanCong(
                        cuocHop.getCuocHopId(),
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

}
