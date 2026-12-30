package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.LuuBienBanRequest;
import com.example.demo.dto.response.BienBanDaPhatHanhResponse.ThongTinCuocHop;
import com.example.demo.dto.response.BienBanDaPhatHanhResponse;
import com.example.demo.dto.response.BienBanResponse;
import com.example.demo.dto.response.PhienBanBienBanResponse;
import com.example.demo.dto.response.TaiLieuBienBanResponse;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.PhienBanBienBan;
import com.example.demo.entity.TaiLieuCuocHop;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.PhienBanBienBanRepository.SoPhienBanMoiNhat;
import com.example.demo.repository.PhienBanBienBanRepository;
import com.example.demo.repository.TaiLieuCuocHopRepository;
import com.example.demo.service.LichSuVanBanPhatHanh.HieuLuc;

import lombok.RequiredArgsConstructor;

/** Quản lý nội dung biên bản và lịch sử phiên bản. Các bước trình duyệt nằm trong QuyTrinhBienBanService. */
@Service
@RequiredArgsConstructor
public class BienBanService {

    static final String LOAI_TAI_LIEU_BIEN_BAN = "BIEN_BAN_CUOC_HOP";

    private final QuyenPhanPhoiService quyenPhanPhoi;
    private final CapNhatHoSoRealtime capNhatRealtime;
    private final BienBanCuocHopRepository bienBanRepository;
    private final TaiLieuCuocHopRepository taiLieuCuocHopRepository;
    private final PhienBanBienBanRepository phienBanRepository;

    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final QuyenBienBanService quyenBienBanService;

    private final CuocHopRepository cuocHopRepository;
    private final ThongBaoService thongBaoService;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;

    /** Tạo bản nháp đầu tiên và lưu phiên bản trong cùng giao dịch với bước kiểm tra trùng. */
    @Transactional
    public BienBanResponse taoBienBan(
            Integer cuocHopId,
            LuuBienBanRequest request,
            Integer nguoiDungId) {
        NguoiDung nguoiSoan = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        kiemTraDuLieu(request);
        kiemTraMaHopLe(cuocHopId, "cuộc họp");

        CuocHop cuocHop = khoaCuocHopDeTaoBienBan(cuocHopId, nguoiDungId);
        BienBanCuocHop bienBan = ThaoTacBienBan.thucHien(() -> ThaoTacBienBan.taoNhap(
                cuocHop,
                nguoiSoan,
                request.getTieuDe().trim(),
                request.getNoiDungGoc(),
                request.getNoiDungChinhThuc(),
                LocalDateTime.now()));

        bienBanRepository.saveAndFlush(bienBan);
        luuPhienBan(bienBan, nguoiSoan, request.getGhiChuThayDoi(), "Tạo bản nháp biên bản");
        capNhatRealtime.baoCho(nguoiDungId);
        return chuyenResponse(bienBan);
    }

    private CuocHop khoaCuocHopDeTaoBienBan(Integer cuocHopId, Integer nguoiDungId) {
        // Giữ khóa đến cuối giao dịch để hai yêu cầu không cùng tạo biên bản.
        CuocHop cuocHop = cuocHopRepository.findByIdForUpdate(cuocHopId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        quyenBienBanService.kiemTraQuyenSoan(cuocHop, nguoiDungId);

        if (!"DA_KET_THUC".equals(cuocHop.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Chỉ tạo biên bản sau khi cuộc họp đã kết thúc");
        }
        if (bienBanRepository.existsByCuocHop_CuocHopId(cuocHopId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cuộc họp đã có biên bản");
        }
        return cuocHop;
    }

    /** Lưu nội dung và lịch sử sửa đổi, giữ trạng thái phê duyệt hiện hành. */
    @Transactional
    public BienBanResponse capNhatBienBan(
            Integer bienBanId,
            LuuBienBanRequest request,
            Integer nguoiDungId) {
        NguoiDung nguoiCapNhat = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        kiemTraDuLieu(request);
        kiemTraMaHopLe(bienBanId, "biên bản");

        BienBanCuocHop bienBan = bienBanRepository.findByIdForUpdate(bienBanId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy biên bản"));
        quyenBienBanService.kiemTraQuyenSoan(bienBan.getCuocHop(), nguoiDungId);

        // Chỉ cập nhật nội dung. Trạng thái thay đổi khi trình duyệt.
        ThaoTacBienBan.thucHien(() -> ThaoTacBienBan.capNhatNoiDung(
                bienBan,
                request.getTieuDe().trim(),
                request.getNoiDungGoc(),
                request.getNoiDungChinhThuc()));

        luuPhienBan(bienBan, nguoiCapNhat, request.getGhiChuThayDoi(), "Cập nhật nội dung biên bản");
        capNhatRealtime.baoCho(nguoiDungId);
        return chuyenResponse(bienBan);
    }

    @Transactional(readOnly = true)
    public BienBanResponse layBienBanTheoCuocHop(
            Integer cuocHopId,
            Integer nguoiDungId) {

        BienBanCuocHop bienBan = layBienBanDuocXem(cuocHopId, nguoiDungId, true);
        return bienBan == null ? null : chuyenResponse(bienBan,
                phanCongXuLyKeHoachService.quanLyHoSo(bienBan.getCuocHop(), nguoiDungId), nguoiDungId);
    }

    /** Đã duyệt là điều kiện cần. Người phát hành còn phải có quyền trên từng cuộc họp. */
    @Transactional(readOnly = true)
    public List<BienBanResponse> layBienBanChoPhatHanh(Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        List<BienBanCuocHop> daDuyet = bienBanRepository.findByTrangThaiOrderByBienBanIdDesc("DA_PHE_DUYET");
        List<BienBanResponse> ketQua = new ArrayList<>();
        for (BienBanCuocHop bienBan : daDuyet) {
            if (quyenBienBanService.coQuyenPhatHanh(bienBan.getCuocHop(), nguoiDungId)) {
                ketQua.add(chuyenResponse(bienBan));
            }
        }
        return List.copyOf(ketQua);
    }

    /** Ghép nội dung còn hiệu lực với thông tin cuộc họp, tài liệu và số phiên bản. */
    @Transactional(readOnly = true)
    public List<BienBanDaPhatHanhResponse> layBienBanDaPhatHanhCuaToi(Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        List<BienBanCuocHop> bienBanDaPhatHanh = bienBanRepository
                .timBienBanDaPhatHanhDuocXem(nguoiDungId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP,
                        TrangThai.DA_DUYET);
        if (bienBanDaPhatHanh.isEmpty()) {
            return List.of();
        }

        // Gom mã trước để mỗi loại dữ liệu chỉ cần một truy vấn cho cả danh sách.
        List<Integer> cuocHopIds = new ArrayList<>();
        List<Integer> bienBanIds = new ArrayList<>();
        for (BienBanCuocHop bienBan : bienBanDaPhatHanh) {
            cuocHopIds.add(bienBan.getCuocHop().getCuocHopId());
            bienBanIds.add(bienBan.getBienBanId());
        }

        Map<Integer, List<TaiLieuBienBanResponse>> taiLieuTheoCuocHop = layTaiLieuTheoCuocHop(cuocHopIds);
        Map<Integer, Integer> soPhienBanTheoId = laySoPhienBanMoiNhat(bienBanIds);

        List<BienBanDaPhatHanhResponse> ketQua = new ArrayList<>();
        for (BienBanCuocHop bienBan : bienBanDaPhatHanh) {
            Integer cuocHopId = bienBan.getCuocHop().getCuocHopId();
            List<TaiLieuBienBanResponse> taiLieu = taiLieuTheoCuocHop.getOrDefault(cuocHopId, List.of());
            Integer soPhienBan = soPhienBanTheoId.get(bienBan.getBienBanId());
            boolean quanLy = phanCongXuLyKeHoachService.quanLyHoSo(bienBan.getCuocHop(), nguoiDungId);
            if (quanLy || duocXemBanDaPhatHanh(bienBan, nguoiDungId)) {
                ketQua.add(taoBanDaPhatHanh(bienBan, soPhienBan, taiLieu, quanLy, nguoiDungId));
            }
        }
        return List.copyOf(ketQua);
    }

    /** Giữ thứ tự tệp theo mã tài liệu trong từng cuộc họp. */
    private Map<Integer, List<TaiLieuBienBanResponse>> layTaiLieuTheoCuocHop(List<Integer> cuocHopIds) {
        List<TaiLieuCuocHop> danhSach = taiLieuCuocHopRepository
                .findByCuocHop_CuocHopIdInAndLoaiTaiLieuOrderByTaiLieuIdAsc(cuocHopIds, LOAI_TAI_LIEU_BIEN_BAN);
        Map<Integer, List<TaiLieuBienBanResponse>> theoCuocHop = new HashMap<>();
        for (TaiLieuCuocHop taiLieu : danhSach) {
            Integer cuocHopId = Objects.requireNonNull(taiLieu.getCuocHop().getCuocHopId());
            if (!theoCuocHop.containsKey(cuocHopId)) {
                theoCuocHop.put(cuocHopId, new ArrayList<>());
            }
            theoCuocHop.get(cuocHopId).add(TaiLieuBienBanResponse.tuTaiLieu(taiLieu));
        }
        return theoCuocHop;
    }

    /** Truy vấn tổng hợp chỉ được trả về một số phiên bản cho mỗi biên bản. */
    private Map<Integer, Integer> laySoPhienBanMoiNhat(List<Integer> bienBanIds) {
        Map<Integer, Integer> ketQua = new HashMap<>();
        for (SoPhienBanMoiNhat phienBan : phienBanRepository.timSoPhienBanMoiNhat(bienBanIds)) {
            Integer bienBanId = phienBan.getBienBanId();
            Integer soPhienBan = Objects.requireNonNull(phienBan.getSoPhienBan());
            if (ketQua.putIfAbsent(bienBanId, soPhienBan) != null) {
                throw new IllegalStateException("Trùng phiên bản mới nhất của biên bản " + bienBanId);
            }
        }
        return ketQua;
    }

    private ThongTinCuocHop layThongTinCuocHop(CuocHop cuocHop) {
        NguoiDung chuTri = cuocHop.getNguoiChuTri();
        String tenChuTri = null;
        if (chuTri != null) {
            tenChuTri = chuTri.getHoTen();
        }
        return new ThongTinCuocHop(
                cuocHop.getMaCuocHop(),
                tenChuTri,
                cuocHop.getLoaiHinh(),
                cuocHop.getPhamViCuocHop(),
                cuocHop.getThoiGianBatDauThucTe(),
                cuocHop.getThoiGianKetThucThucTe());
    }

    /** Áp dụng các lần điều chỉnh hoặc thu hồi sau khi phát hành. */
    private HieuLuc layHieuLuc(BienBanCuocHop bienBan) {
        return LichSuVanBanPhatHanh.xem(
                bienBan.getTieuDe(), bienBan.getNoiDungChinhThuc(), bienBan.getLichSuSauPhatHanh());
    }

    private BienBanDaPhatHanhResponse taoBanDaPhatHanh(
            BienBanCuocHop bienBan, Integer soPhienBan, List<TaiLieuBienBanResponse> taiLieu,
            boolean quanLy, Integer nguoiDungId) {
        CuocHop cuocHop = bienBan.getCuocHop();
        ThongTinCuocHop thongTin = layThongTinCuocHop(cuocHop);
        HieuLuc hieuLuc = layHieuLuc(bienBan);
        if (!quanLy) {
            hieuLuc = quyenPhanPhoi.banChoThanhVien(
                    bienBan.getCuocHop().getCuocHopId(), "bien-ban", hieuLuc, nguoiDungId);
        }
        return new BienBanDaPhatHanhResponse(
                bienBan.getBienBanId(),
                cuocHop.getCuocHopId(),
                cuocHop.getTieuDe(),
                hieuLuc.tieuDe(),
                hieuLuc.noiDung(),
                bienBan.getTrangThai(),
                bienBan.getNgayDuyet(),
                bienBan.getNgayPhatHanh(),
                soPhienBan,
                thongTin,
                quanLy || hieuLuc.phienBan() == 1 ? taiLieu : List.of(),
                hieuLuc);
    }

    boolean duocDocTepGoc(Integer cuocHopId, Integer nguoiDungId) {
        BienBanCuocHop bienBan = layBienBanDuocXem(cuocHopId, nguoiDungId, false);
        return phanCongXuLyKeHoachService.quanLyHoSo(bienBan.getCuocHop(), nguoiDungId)
                || layHieuLuc(bienBan).phienBan() == 1;
    }

    private BienBanCuocHop layBienBanDuocXem(
            Integer cuocHopId,
            Integer nguoiDungId,
            boolean choPhepChuaCo) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        kiemTraMaHopLe(cuocHopId, "cuộc họp");
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        BienBanCuocHop bienBan = bienBanRepository.findByCuocHop_CuocHopId(cuocHopId).orElse(null);
        if (bienBan == null) {
            if (!phanCongXuLyKeHoachService.laThuKyToChuc(cuocHop, nguoiDungId)) {
                quyenBienBanService.kiemTraQuyenXem(cuocHop, nguoiDungId);
            }
            if (choPhepChuaCo) {
                return null;
            }
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Cuộc họp chưa có biên bản");
        }
        if (!duocXemBanDaPhatHanh(bienBan, nguoiDungId)) {
            quyenBienBanService.kiemTraQuyenXem(cuocHop, nguoiDungId);
        }
        return bienBan;
    }

    /** Kiểm tra quyền phát hành và nội dung đã duyệt trước khi công bố. */
    @Transactional
    public BienBanResponse phatHanhBienBan(
            Integer cuocHopId,
            Integer nguoiDungId) {
        NguoiDung nguoiPhatHanh = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        if (!quyenBienBanService.coQuyenPhatHanh(cuocHop, nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký tổ chức cuộc họp được phát hành biên bản");
        }
        BienBanCuocHop bienBan = bienBanRepository
                .findByCuocHop_CuocHopId(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Cuộc họp chưa có biên bản"));
        if (!"DA_PHE_DUYET".equals(bienBan.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Biên bản chỉ được phát hành sau khi đã duyệt cuối");
        }
        bienBan.setTrangThai("DA_PHAT_HANH");
        bienBan.setNgayPhatHanh(LocalDateTime.now());
        bienBan.setLichSuSauPhatHanh(LichSuVanBanPhatHanh
                                .ghiPhatHanhLanDau(bienBan.getLichSuSauPhatHanh(),
                                        bienBan.getTieuDe(),
                                        bienBan.getNoiDungChinhThuc(),
                                        bienBan.getNgayPhatHanh(),
                                        nguoiDungId,
                                        nguoiPhatHanh == null ? null : nguoiPhatHanh.getHoTen()));
        thongBaoService.gui(cuocHop,
                        nguoiDungId,
                        "BIEN_BAN_DA_PHAT_HANH",
                        "Biên bản đã phát hành · Hãy kiểm tra và phân phối",
                        bienBan.getTieuDe(),
                        capNhatRealtime.nguoiQuanLyVanBan(cuocHop));
        capNhatRealtime.baoCuocHop(cuocHop, nguoiDungId);
        return chuyenResponse(bienBan);
    }

    /** Chỉ trả các phiên bản sau khi kiểm tra quyền xem biên bản. Phiên bản mới nhất đứng đầu. */
    @Transactional(readOnly = true)
    public List<PhienBanBienBanResponse> layLichSuPhienBan(
            Integer bienBanId,
            Integer nguoiDungId) {

        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);

        kiemTraMaHopLe(bienBanId, "biên bản");
        BienBanCuocHop bienBan = bienBanRepository
                .findById(bienBanId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy biên bản"));

        quyenBienBanService.kiemTraQuyenXem(bienBan.getCuocHop(),
                        nguoiDungId);

        List<PhienBanBienBan> lichSu = phienBanRepository
                .findByBienBan_BienBanIdOrderBySoPhienBanDesc(bienBanId);
        List<PhienBanBienBanResponse> ketQua = new ArrayList<>();
        for (PhienBanBienBan phienBan : lichSu) {
            ketQua.add(new PhienBanBienBanResponse(
                    phienBan.getPhienBanId(),
                    phienBan.getBienBan().getBienBanId(),
                    phienBan.getSoPhienBan(),
                    phienBan.getNguoiCapNhat().getNguoiDungId(),
                    phienBan.getNoiDung(),
                    phienBan.getGhiChuThayDoi(),
                    phienBan.getNgayTao()));
        }
        return List.copyOf(ketQua);
    }

    private void kiemTraDuLieu(LuuBienBanRequest request) {
        if (request == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Dữ liệu biên bản không được để trống");
        }
        kiemTraNoiDung(request.getTieuDe(), request.getNoiDungChinhThuc());
    }

    // Dùng chung cho tạo, cập nhật, API phiên bản và bước trình duyệt.
    void kiemTraNoiDung(String tieuDe, String noiDung) {
        if (tieuDe == null || tieuDe.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tiêu đề biên bản không được để trống");
        }
        if (tieuDe.trim().length() > 255) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tiêu đề biên bản không được quá 255 ký tự");
        }
        if (noiDung == null || noiDung.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nội dung biên bản không được để trống");
        }
    }

    private void kiemTraMaHopLe(Integer id, String doiTuong) {
        if (id == null || id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mã " + doiTuong + " không hợp lệ");
        }
    }

    /** API phiên bản cũ cũng đi qua quyền, khóa và cập nhật nội dung thống nhất. */
    @Transactional
    public PhienBanBienBan taoPhienBan(
            Integer bienBanId,
            Integer nguoiDungId,
            String noiDung,
            String ghiChu) {
        NguoiDung nguoiCapNhat = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        kiemTraMaHopLe(bienBanId, "biên bản");
        BienBanCuocHop bienBan = bienBanRepository
                .findByIdForUpdate(bienBanId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy biên bản"));
        quyenBienBanService.kiemTraQuyenSoan(bienBan.getCuocHop(), nguoiDungId);
        kiemTraNoiDung(bienBan.getTieuDe(), noiDung);
        ThaoTacBienBan
                .thucHien(
                        () -> ThaoTacBienBan
                                .capNhatNoiDung(bienBan,
                                        bienBan.getTieuDe(),
                                        bienBan.getNoiDungGoc(),
                                        noiDung));
        PhienBanBienBan phienBan = luuPhienBan(bienBan, nguoiCapNhat, ghiChu, "Cập nhật nội dung biên bản");
        capNhatRealtime.baoCho(nguoiDungId);
        return phienBan;
    }

    private PhienBanBienBan luuPhienBan(
            BienBanCuocHop bienBan,
            NguoiDung nguoiCapNhat,
            String ghiChu,
            String ghiChuMacDinh) {

        if (!ThaoTacBienBan.coTheChinhSua(bienBan)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ tạo phiên bản khi biên bản được phép chỉnh sửa");
        }
        kiemTraNoiDung(bienBan.getTieuDe(), bienBan.getNoiDungChinhThuc());
        Integer soPhienBanMoi = phienBanRepository
                .timSoPhienBanLonNhat(bienBan.getBienBanId()) + 1;

        if (soPhienBanMoi < 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Số phiên bản không hợp lệ");
        }
        String ghiChuDaXuLy;
        if (ghiChu == null || ghiChu.isBlank()) {
            ghiChuDaXuLy = ghiChuMacDinh;
        } else {
            ghiChuDaXuLy = ghiChu.trim();
        }
        PhienBanBienBan phienBan = ThaoTacBienBan
                .thucHien(
                        () -> taoBanChupPhienBan(
                                bienBan,
                                nguoiCapNhat,
                                soPhienBanMoi,
                                ghiChuDaXuLy));
        return phienBanRepository.save(phienBan);
    }

    private BienBanResponse chuyenResponse(
            BienBanCuocHop bienBan) {

        return chuyenResponse(bienBan, true, null);
    }

    private boolean duocXemBanDaPhatHanh(BienBanCuocHop bienBan, Integer id) {
        return "DA_PHAT_HANH".equals(bienBan.getTrangThai())
                && phanCongXuLyKeHoachService.duocXemVanBanNoiBo(
                        bienBan.getCuocHop(), id, bienBan.getLichSuSauPhatHanh());
    }

    private BienBanResponse chuyenResponse(BienBanCuocHop bienBan, boolean quanLy, Integer nguoiDungId) {
        // Khi chờ duyệt, hiển thị chủ trì thay cho người duyệt ở lần trước.
        NguoiDung nguoiDuyet;
        if ("CHO_DUYET".equals(bienBan.getTrangThai())) {
            nguoiDuyet = bienBan.getCuocHop().getNguoiChuTri();
        } else {
            nguoiDuyet = bienBan.getNguoiDuyet();
        }

        HieuLuc hieuLuc = null;
        if ("DA_PHAT_HANH".equals(bienBan.getTrangThai())) {
            hieuLuc = layHieuLuc(bienBan);
        }
        return new BienBanResponse(
                bienBan.getBienBanId(),
                bienBan.getCuocHop().getCuocHopId(),
                bienBan.getNguoiSoan().getNguoiDungId(),
                nguoiDuyet != null
                        ? nguoiDuyet.getNguoiDungId()
                        : null,
                nguoiDuyet != null
                        ? nguoiDuyet.getHoTen()
                        : null,
                hieuLuc == null ? bienBan.getTieuDe() : hieuLuc.tieuDe(),
                quanLy ? bienBan.getNoiDungGoc() : null,
                hieuLuc == null ? bienBan.getNoiDungChinhThuc() : hieuLuc.noiDung(),
                bienBan.getTrangThai(),
                quanLy ? bienBan.getYKienPhanHoi() : null,
                bienBan.getNgaySoan(),
                bienBan.getNgayTrinhDuyet(),
                bienBan.getNgayDuyet(),
                bienBan.getNgayPhatHanh(),
                bienBan.getCuocHop().getTieuDe(),
                bienBan.getNguoiSoan().getHoTen(),
                quanLy ? hieuLuc : quyenPhanPhoi.banChoThanhVien(
                        bienBan.getCuocHop().getCuocHopId(), "bien-ban", hieuLuc, nguoiDungId));
    }

    private static PhienBanBienBan taoBanChupPhienBan(
            BienBanCuocHop bienBan,
            NguoiDung nguoiCapNhat,
            Integer soPhienBan,
            String ghiChuThayDoi) {
        PhienBanBienBan phienBan = new PhienBanBienBan();
        phienBan.setBienBan(bienBan);
        phienBan.setNguoiCapNhat(nguoiCapNhat);
        phienBan.setSoPhienBan(soPhienBan);
        phienBan.setNoiDung(bienBan.getNoiDungChinhThuc());
        phienBan.setGhiChuThayDoi(ghiChuThayDoi);
        return phienBan;
    }
}
