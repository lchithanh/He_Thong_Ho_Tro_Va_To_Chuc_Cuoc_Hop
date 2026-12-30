package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.ThongTinBoSungDeXuatDto;
import com.example.demo.dto.request.TaoDeXuatCuocHopRequest;
import com.example.demo.dto.response.DeXuatCuocHopResponse.PhanHoiKeHoach;
import com.example.demo.dto.response.DeXuatCuocHopResponse;
import com.example.demo.dto.response.DeXuatMenuResponse;
import com.example.demo.dto.response.DeXuatCuocHopResponses.PhongBanChuTriLuaChon;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.LichSuPheDuyet;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.PhanCongThuKy;
import com.example.demo.entity.PhongBan;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.ThanhVienCuocHopId;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.model.PhanCongXuLyKeHoachModel;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.LichSuPheDuyetRepository;
import com.example.demo.repository.NguoiDungRepository;
import com.example.demo.repository.PhanCongThuKyRepository;
import com.example.demo.repository.PhongBanRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Tiếp nhận nhu cầu tổ chức họp, từ lúc soạn bản nháp đến khi thư ký tiếp nhận đề xuất. */
@Service
@RequiredArgsConstructor
@Transactional
public class DeXuatCuocHopService {
    private final NoiDungDeXuatService noiDungDeXuat;
    private final CapNhatHoSoRealtime capNhatRealtime;
    private final ThongBaoService thongBaoService;
    private final CuocHopRepository cuocHopRepository;
    private final HuyCuocHopService huyCuocHopService;
    private final NguoiDungRepository nguoiDungRepository;
    private final PhongBanRepository phongBanRepository;
    private final ThanhVienCuocHopRepository thanhVienCuocHopRepository;
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final PhanCongThuKyRepository phanCongThuKyRepository;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;
    private final LichSuPheDuyetRepository lichSuPheDuyetRepository;
    private final ThongTinThuMoiDaDuyet thongTinThuMoiDaDuyet;
    private final TaiLieuCuocHopService taiLieuCuocHopService;

    @Transactional(readOnly = true)
    public List<PhongBanChuTriLuaChon> layPhongBanChuTriCoTheChon(Integer nguoiDungId) {
        phanQuyenCuocHopService.kiemTraQuyenTaoDeXuat(nguoiDungId);
        if (!phanQuyenCuocHopService.coVaiTro(nguoiDungId, "LANH_DAO")) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ lãnh đạo được chọn phòng ban chủ trì khác phòng ban của mình");
        }
        List<PhongBanChuTriLuaChon> ketQua = new ArrayList<>();
        for (PhongBan phongBan : phongBanRepository.findByTrangThaiOrderByTenPhongBanAsc("HOAT_DONG")) {
            ketQua.add(new PhongBanChuTriLuaChon(phongBan.getPhongBanId(), phongBan.getTenPhongBan()));
        }
        return Collections.unmodifiableList(ketQua);
    }

    public Integer taoDeXuatCuocHop(
            TaoDeXuatCuocHopRequest request,
            Integer nguoiDangNhapId) {
        return taoDeXuatCuocHop(request, nguoiDangNhapId, List.of());
    }

    public Integer taoDeXuatCuocHop(
            TaoDeXuatCuocHopRequest request,
            Integer nguoiDangNhapId,
            List<MultipartFile> taiLieu) {
        phanQuyenCuocHopService.kiemTraQuyenTaoDeXuat(nguoiDangNhapId);
        QuyTacDeXuatCuocHop.kiemTraDuLieuDeXuat(request);
        String lyDoGuiMuon = request.isGuiNgay()
                ? QuyTacThoiHanHop
                        .kiemTraGui(
                                request.getThongTinDeXuat() == null
                                        ? null
                                        : request.getThongTinDeXuat().khungGioDeXuat(),
                                request.getLyDoGuiMuon())
                : null;

        NguoiDung nguoiDeXuat = nguoiDungRepository
                .findById(nguoiDangNhapId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Không tìm thấy người đề xuất"));
        boolean laLanhDao = phanQuyenCuocHopService
                .coVaiTro(nguoiDangNhapId, "LANH_DAO");
        boolean laHopNoiBo = "NOI_BO".equals(request.getPhamViCuocHop());
        PhongBan phongBanChuTri = null;
        if (laHopNoiBo && !laLanhDao) {
            // Trưởng phòng tạo họp nội bộ:
            // tự lấy phòng ban từ tài khoản đăng nhập.
            phongBanChuTri = nguoiDeXuat.getPhongBan();
            if (phongBanChuTri == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Người đề xuất chưa được phân công vào phòng ban");
            }
            // Nếu request có gửi phòng ban thì phải đúng phòng mình.
            if (request.getPhongBanChuTriId() != null
                    && !request
                            .getPhongBanChuTriId()
                            .equals(
                                    phongBanChuTri.getPhongBanId())) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Bạn chỉ được tổ chức cuộc họp trong phòng ban của mình");
            }
        } else {
            // Lãnh đạo hoặc đề xuất ngoài phạm vi nội bộ:
            // lấy phòng ban được chọn trong request.
            if (request.getPhongBanChuTriId() != null) {
                phongBanChuTri = phongBanRepository
                        .findById(request.getPhongBanChuTriId())
                        .orElse(null);
                if (phongBanChuTri == null) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Không tìm thấy phòng ban chủ trì");
                }
            }
            if (laHopNoiBo && phongBanChuTri == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Vui lòng chọn phòng ban tổ chức cuộc họp nội bộ");
            }
        }
        Integer nguoiChuTriId = request.getNguoiChuTriId();
        NguoiDung nguoiChuTri;
        if (nguoiChuTriId == null) {
            nguoiChuTri = null;
        } else {
            nguoiChuTri = timNguoiChuTriHoatDong(nguoiChuTriId);
        }
        CuocHop cuocHop = taoDeXuatNhap(
                request,
                nguoiDeXuat,
                phongBanChuTri,
                nguoiChuTri);
        Integer thuKyCuocHopId = request.getThuKyCuocHopId() != null
                ? request.getThuKyCuocHopId()
                : request.getThuKyId();
        cuocHop.setThuKyCuocHop(
                        phanCongXuLyKeHoachService.chonThuKyCuocHop(cuocHop, thuKyCuocHopId));
        NguoiDung thuKy = chonThuKy(
                null,
                nguoiDangNhapId,
                null,
                request.isGuiNgay());
        noiDungDeXuat.luuNoiDungDeXuat(cuocHop, request);
        cuocHop.getDeXuat().setLyDoGuiMuon(lyDoGuiMuon);
        CuocHop daLuu = cuocHopRepository.save(cuocHop);
        ganNhomThamDuNeuChon(request, daLuu, laLanhDao);
        for (MultipartFile file : taiLieu) {
            taiLieuCuocHopService.luuTepDeXuat(daLuu, nguoiDeXuat, file);
        }
        if (request.isGuiNgay()) {
            ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.guiDeXuat(daLuu));
            daLuu.getDeXuat().ghiNhanBuocXuLy(daLuu);
        }
        if (thuKy != null) {
            ganThuKy(daLuu, thuKy);
        }
        if (request.isGuiNgay()) {
            thongBaoDeXuatMoi(daLuu, nguoiDangNhapId, thuKy);
        } else {
            capNhatRealtime.baoCho(nguoiDangNhapId);
        }
        return daLuu.getCuocHopId();
    }

    public void capNhatDeXuat(
            Integer cuocHopId,
            TaoDeXuatCuocHopRequest request,
            Integer nguoiDangNhapId) {
        phanQuyenCuocHopService.kiemTraQuyenTaoDeXuat(nguoiDangNhapId);
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        if (!ThaoTacCuocHop.laNguoiDeXuat(cuocHop, nguoiDangNhapId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ người đề xuất được sửa bản nháp này");
        }
        if (!ThaoTacCuocHop.laDeXuatNhap(cuocHop)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ được sửa đề xuất khi còn nháp");
        }
        QuyTacDeXuatCuocHop.kiemTraDuLieuDeXuat(request);
        if (request.isGuiNgay() || request.getThuKyId() != null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng dùng chức năng gửi đề xuất để chọn thư ký và gửi");
        }
        NguoiDung nguoiDeXuat = cuocHop.getNguoiDeXuat();
        boolean laLanhDao = phanQuyenCuocHopService
                .coVaiTro(nguoiDangNhapId, "LANH_DAO");
        boolean laHopNoiBo = "NOI_BO".equals(request.getPhamViCuocHop());
        PhongBan phongBanChuTri = null;
        if (laHopNoiBo && !laLanhDao) {
            phongBanChuTri = nguoiDeXuat.getPhongBan();
            if (phongBanChuTri == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Người đề xuất chưa được phân công vào phòng ban");
            }
            if (request.getPhongBanChuTriId() != null
                    && !request
                            .getPhongBanChuTriId()
                            .equals(
                                    phongBanChuTri.getPhongBanId())) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Bạn chỉ được tổ chức cuộc họp trong phòng ban của mình");
            }
        } else {
            if (request.getPhongBanChuTriId() != null) {
                phongBanChuTri = phongBanRepository
                        .findById(request.getPhongBanChuTriId())
                        .orElse(null);
                if (phongBanChuTri == null) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Không tìm thấy phòng ban chủ trì");
                }
            }
            if (laHopNoiBo && phongBanChuTri == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Vui lòng chọn phòng ban tổ chức cuộc họp nội bộ");
            }
        }
        Integer nguoiChuTriId = request.getNguoiChuTriId();
        NguoiDung nguoiChuTri;
        if (nguoiChuTriId == null) {
            nguoiChuTri = null;
        } else {
            nguoiChuTri = timNguoiChuTriHoatDong(nguoiChuTriId);
        }
        capNhatDeXuat(cuocHop, request, phongBanChuTri, nguoiChuTri);
        if (request.getThuKyCuocHopId() != null) {
            cuocHop.setThuKyCuocHop(phanCongXuLyKeHoachService
                                    .chonThuKyCuocHop(cuocHop, request.getThuKyCuocHopId()));
        }
        noiDungDeXuat.luuNoiDungDeXuat(cuocHop, request);
        cuocHopRepository.save(cuocHop);
        ganNhomThamDuNeuChon(request, cuocHop, laLanhDao);
        capNhatRealtime.baoCho(nguoiDangNhapId);
    }

    public void xoaBanNhap(Integer cuocHopId, Integer nguoiDangNhapId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        if (!ThaoTacCuocHop.laNguoiDeXuat(cuocHop, nguoiDangNhapId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ người đề xuất được xóa bản nháp");
        }
        if (!ThaoTacCuocHop.laDeXuatNhap(cuocHop)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chỉ được xóa đề xuất chưa gửi");
        }
        huyCuocHopService.huy(cuocHopId, nguoiDangNhapId, "Người đề xuất đã xóa bản nháp");
    }

    /** Chuyển đề xuất đã chuẩn bị sang bước chờ tiếp nhận. */
    public void guiDeXuat(
            Integer cuocHopId,
            Integer thuKyId,
            Integer nguoiDangNhapId,
            String lyDoGuiMuon) {
        phanQuyenCuocHopService.kiemTraQuyenTaoDeXuat(nguoiDangNhapId);
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        if (!ThaoTacCuocHop.laNguoiDeXuat(cuocHop, nguoiDangNhapId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ người đề xuất mới được gửi bản nháp này");
        }
        if (!ThaoTacCuocHop.laDeXuatNhap(cuocHop)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ được gửi đề xuất đang ở trạng thái nháp");
        }
        // Kiểm tra lại dữ liệu đã lưu.
        TaoDeXuatCuocHopRequest duLieu = new TaoDeXuatCuocHopRequest();
        duLieu.setTieuDe(cuocHop.getTieuDe());
        duLieu.setLoaiHinh(cuocHop.getLoaiHinh());
        duLieu.setPhamViCuocHop(cuocHop.getPhamViCuocHop());
        QuyTacDeXuatCuocHop.kiemTraDuLieuDeXuat(duLieu);
        ThongTinBoSungDeXuatDto thongTin = ThongTinBoSungDeXuatDto.tu(cuocHop.getThongTinDeXuat());
        String lyDo = QuyTacThoiHanHop
                .kiemTraGui(thongTin == null ? null : thongTin.khungGioDeXuat(), lyDoGuiMuon);
        if (ThaoTacCuocHop.laCuocHopNoiBo(cuocHop)) {
            if (cuocHop.getPhongBanChuTri() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Họp nội bộ phải có phòng ban chủ trì");
            }
            if (!phanQuyenCuocHopService
                    .coVaiTro(nguoiDangNhapId,
                            "LANH_DAO")) {
                phanQuyenCuocHopService.kiemTraCungPhongBan(nguoiDangNhapId,
                                cuocHop.getPhongBanChuTri().getPhongBanId());
            }
        }
        if (cuocHop.getNguoiDeXuat() == null || cuocHop.getNguoiTao() == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Thiếu người tạo hoặc người đề xuất");
        }
        if (cuocHop.getNguoiChuTri() != null
                && !NguoiDungHienTaiService.dangHoatDong(cuocHop.getNguoiChuTri())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Người chủ trì không còn hoạt động");
        }
        if (thuKyId != null) {
            cuocHop.setThuKyCuocHop(phanCongXuLyKeHoachService.chonThuKyCuocHop(cuocHop, thuKyId));
        }
        NguoiDung thuKy = chonThuKy(
                null,
                cuocHop.getNguoiDeXuat().getNguoiDungId(),
                cuocHop,
                true);

        ganThuKy(cuocHop, thuKy);
        ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.guiDeXuat(cuocHop));
        if (cuocHop.getDeXuat() != null) {
            cuocHop.getDeXuat().setLyDoGuiMuon(lyDo);
            cuocHop.getDeXuat().ghiNhanBuocXuLy(cuocHop);
        }
        cuocHopRepository.save(cuocHop);
        thongBaoDeXuatMoi(cuocHop, nguoiDangNhapId, thuKy);
    }

    // TIẾP NHẬN ĐỀ XUẤT
    /** Tiếp nhận đề xuất để bắt đầu lập kế hoạch tổ chức. */
    public void tiepNhanDeXuat(
            Integer cuocHopId,
            Integer nguoiDangNhapId) {
        NguoiDung nguoiDung = nguoiDungRepository
                .findById(nguoiDangNhapId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "Không tìm thấy tài khoản đăng nhập"));
        if (!NguoiDungHienTaiService.dangHoatDong(nguoiDung)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tài khoản không hoạt động");
        }
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        if (!phanQuyenCuocHopService
                .laThuKyDuocPhanCong(cuocHopId,
                        nguoiDangNhapId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký được chỉ định mới được tiếp nhận đề xuất");
        }
        ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.tiepNhanDeXuat(cuocHop));
        cuocHopRepository.save(cuocHop);
        thongBaoService.gui(cuocHop,
                        nguoiDangNhapId,
                        "KE_HOACH_TIEP_NHAN",
                        "Đề xuất đã được tiếp nhận",
                        cuocHop.getTieuDe(),
                        cuocHop.getNguoiDeXuat());
        capNhatRealtime.baoBuocDeXuat(cuocHop, nguoiDangNhapId);
    }

    private void thongBaoDeXuatMoi(CuocHop cuocHop, Integer nguoiGui, NguoiDung thuKy) {
        thongBaoService.gui(cuocHop,
                        nguoiGui,
                        "KE_HOACH_DE_XUAT_MOI",
                        "Có đề xuất cuộc họp cần tiếp nhận",
                        cuocHop.getTieuDe(),
                        thuKy);
        capNhatRealtime.baoBuocDeXuat(cuocHop, nguoiGui);
    }

    /** Dùng chung phạm vi hồ sơ cho API cũ và API phân trang. */
    List<CuocHop> layCuocHopDeXuat(Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        if (phanQuyenCuocHopService.coVaiTro(nguoiDungId, "ADMIN")) {
            List<CuocHop> daSapXep = new ArrayList<>(cuocHopRepository.findAll());
            daSapXep.sort(Comparator.comparing(CuocHop::getCuocHopId).reversed());
            return daSapXep;
        }
        return cuocHopRepository.findDeXuatCuaNguoiDeXuatHoacThuKy(
                nguoiDungId, LoaiYeuCau.KE_HOACH_CUOC_HOP, TrangThai.DA_DUYET);
    }

    @Transactional(readOnly = true)
    public List<DeXuatCuocHopResponse> layDanhSachDeXuat(Integer nguoiDungId) {
        List<DeXuatCuocHopResponse> ketQua = new ArrayList<>();
        for (CuocHop hop : layCuocHopDeXuat(nguoiDungId)) {
            ketQua.add(chuyenDeXuatResponse(hop, nguoiDungId));
        }
        return List.copyOf(ketQua);
    }

    @Transactional(readOnly = true)
    public List<DeXuatMenuResponse> layTomTatMenu(Integer id) {
        List<DeXuatMenuResponse> ds = new ArrayList<>();
        List<CuocHop> cacHop = layCuocHopDeXuat(id);
        List<Integer> ids = new ArrayList<>();
        for (CuocHop hop : cacHop) ids.add(hop.getCuocHopId());
        Map<Integer, YeuCauPheDuyet> lanTrinh = phanCongXuLyKeHoachService.layLanTrinhTheoCuocHop(ids);
        for (CuocHop hop : cacHop) {
            YeuCauPheDuyet moi = lanTrinh.get(hop.getCuocHopId());
            YeuCauPheDuyet banGiao = phanCongXuLyKeHoachService.layBanGiaoHoSo(hop, moi);
            Integer giaoId = phanCongXuLyKeHoachService.laThuKyDaNhanBanGiao(banGiao, id)
                    ? banGiao.getYeuCauPheDuyetId() : null;
            boolean lap = (ThaoTacCuocHop.dangChoTiepNhan(hop) || ThaoTacCuocHop.dangLapKeHoach(hop))
                    && phanQuyenCuocHopService.laThuKyDuocPhanCong(hop.getCuocHopId(), id);
            boolean toChuc = phanCongXuLyKeHoachService.laThuKyDuocBanGiaoHoSo(hop, id, moi)
                    && !phanCongXuLyKeHoachService.daHoanTatHoSo(hop);
            Integer chuyenCap = phanCongXuLyKeHoachService.layYeuCauChoChuyenCap(hop, moi, id);
            Integer chuTri = hop.getNguoiChuTri() == null ? null : hop.getNguoiChuTri().getNguoiDungId();
            ds.add(new DeXuatMenuResponse(hop.getCuocHopId(), chuTri,
                    hop.getTrangThai(), hop.getBuocXuLyHienTai(), giaoId, lap, toChuc, chuyenCap,
                    lap ? layPhanHoiKeHoach(hop, moi) : null));
        }
        return List.copyOf(ds);
    }

    // Chỉ đọc phản hồi đối với bước phải dùng thông tin này để xác định nhãn trạng thái.
    String trangThaiPhanHoiKhiLoc(CuocHop hop) {
        if (!"DANG_CHUAN_BI".equals(hop.getTrangThai()) || !"LAP_KE_HOACH".equals(hop.getBuocXuLyHienTai())) return null;
        PhanHoiKeHoach phanHoi = layPhanHoiKeHoach(hop,
                phanCongXuLyKeHoachService.layLanTrinhMoiNhat(hop.getCuocHopId()));
        return phanHoi == null ? null : phanHoi.trangThai();
    }

    @Transactional(readOnly = true)
    public DeXuatCuocHopResponse layChiTietDeXuat(
            Integer cuocHopId,
            Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        if (!phanQuyenCuocHopService
                .coQuyenXemChiTietDeXuat(cuocHop,
                        nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xem đề xuất này");
        }
        return chuyenDeXuatResponse(cuocHop, nguoiDungId, true);
    }

    @Transactional(readOnly = true)
    public String layTrangThai(Integer cuocHopId) {
        return cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"))
                .getTrangThai();
    }

    private void ganNhomThamDuNeuChon(
            TaoDeXuatCuocHopRequest request,
            CuocHop cuocHop,
            boolean lanhDao) {
        if (request.getNhomThamDuId() == null) {
            return;
        }
        throw new ResponseStatusException(
                HttpStatus.GONE,
                "Không còn hỗ trợ chỉ định nhóm cho cuộc họp mới");
    }

    private NguoiDung kiemTraThuKy(Integer thuKyId) {

        if (thuKyId == null || thuKyId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng chọn người làm thư ký cuộc họp");
        }

        NguoiDung thuKy = nguoiDungRepository
                .findById(thuKyId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Không tìm thấy người được chọn làm thư ký"));

        if (!NguoiDungHienTaiService.dangHoatDong(thuKy)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tài khoản được chọn làm thư ký không hoạt động");
        }

        // Thư ký riêng của cuộc họp không bắt buộc
        // có vai trò hệ thống THU_KY.
        return thuKy;
    }

    private void ganThuKy(
            CuocHop cuocHop,
            NguoiDung thuKy) {

        Integer cuocHopId = cuocHop.getCuocHopId();
        Integer thuKyId = thuKy.getNguoiDungId();

        ThanhVienCuocHopId id = new ThanhVienCuocHopId();
        id.setCuocHopId(cuocHopId);
        id.setNguoiDungId(thuKyId);

        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository
                .findById(id)
                .orElse(null);

        if (thanhVien != null
                && !"THU_KY".equals(thanhVien.getVaiTroTaiCuocHop())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Người được chọn đã có vai trò khác trong cuộc họp");
        }

        List<ThanhVienCuocHop> thuKyCuTam = new ArrayList<>();
        for (ThanhVienCuocHop thanhVienCuocHop : thanhVienCuocHopRepository
                .findByCuocHop_CuocHopIdAndVaiTroTaiCuocHop(cuocHopId, "THU_KY")) {
            if (!(!thuKyId.equals(thanhVienCuocHop.getId().getNguoiDungId()))) {
                continue;
            }
            thuKyCuTam.add(thanhVienCuocHop);
        }
        List<ThanhVienCuocHop> thuKyCu = Collections.unmodifiableList(thuKyCuTam);

        thanhVienCuocHopRepository.deleteAll(thuKyCu);

        if (thanhVien != null) {
            return;
        }

        ThanhVienCuocHop thuKyMoi = new ThanhVienCuocHop();
        thuKyMoi.setId(id);
        thuKyMoi.setCuocHop(cuocHop);
        thuKyMoi.setNguoiDung(thuKy);
        thuKyMoi.setVaiTroTaiCuocHop("THU_KY");
        thuKyMoi.setTrangThaiMoi("CHO_PHAN_HOI");
        thuKyMoi.setTrangThaiThamDu("CHUA_DIEM_DANH");

        thanhVienCuocHopRepository.save(thuKyMoi);
    }

    DeXuatCuocHopResponse chuyenDeXuatResponse(CuocHop cuocHop, Integer nguoiDungId) {
        return chuyenDeXuatResponse(cuocHop, nguoiDungId, false);
    }

    private DeXuatCuocHopResponse chuyenDeXuatResponse(
            CuocHop cuocHop,
            Integer nguoiDungId,
            boolean laChiTiet) {
        YeuCauPheDuyet lanMoiNhat = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHop.getCuocHopId());
        YeuCauPheDuyet banGiao = phanCongXuLyKeHoachService.layBanGiaoHoSo(cuocHop, lanMoiNhat);
        NguoiDung nguoiDangXuLy = layNguoiDangXuLy(cuocHop, lanMoiNhat);
        boolean nguoiNhan = phanCongXuLyKeHoachService.laThuKyDaNhanBanGiao(banGiao, nguoiDungId);
        boolean duocLap = (ThaoTacCuocHop.dangChoTiepNhan(cuocHop) || ThaoTacCuocHop.dangLapKeHoach(cuocHop))
                && phanQuyenCuocHopService.laThuKyDuocPhanCong(cuocHop.getCuocHopId(), nguoiDungId);
        PhanCongXuLyKeHoachModel.TrangThaiVanBan trangThaiVanBan = phanCongXuLyKeHoachService.layTrangThaiVanBan(cuocHop);
        boolean hoanTat = trangThaiVanBan.daHoanTat();
        boolean laThuKy = phanCongXuLyKeHoachService.laThuKyDuocBanGiaoHoSo(cuocHop, nguoiDungId, lanMoiNhat);
        boolean duocToChuc = !hoanTat && laThuKy;
        boolean xemTienDoVanBan = ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId) || laThuKy;
        Integer choChuyenCap = phanCongXuLyKeHoachService
                .layYeuCauChoChuyenCap(cuocHop, lanMoiNhat, nguoiDungId);
        return new DeXuatCuocHopResponse(
                cuocHop.getCuocHopId(),
                cuocHop.getMaCuocHop(),
                cuocHop.getTieuDe(),
                cuocHop.getMucTieu(),
                cuocHop.getNoiDungDuKien(),
                cuocHop.getThoiLuongDuKienPhut(),
                laChiTiet
                        ? (cuocHop.getDeXuat() == null
                                ? ThongTinBoSungDeXuatDto.tu(cuocHop.getThongTinDeXuat())
                                : ThongTinBoSungDeXuatDto.tuDeXuat(cuocHop.getDeXuat()))
                        : null,
                cuocHop.getLoaiHinh(),
                cuocHop.getPhamViCuocHop(),
                cuocHop.getPhongBanChuTri() != null
                        ? cuocHop.getPhongBanChuTri().getPhongBanId()
                        : null,
                cuocHop.getPhongBanChuTri() != null
                        ? cuocHop.getPhongBanChuTri().getTenPhongBan()
                        : null,
                cuocHop.getNguoiDeXuat() != null
                        ? cuocHop.getNguoiDeXuat().getNguoiDungId()
                        : null,
                cuocHop.getNguoiDeXuat() != null
                        ? cuocHop.getNguoiDeXuat().getHoTen()
                        : null,
                cuocHop.getNguoiChuTri() != null
                        ? cuocHop.getNguoiChuTri().getNguoiDungId()
                        : null,
                cuocHop.getTrangThai(),
                cuocHop.getBuocXuLyHienTai(),
                cuocHop.getNgayTao(),
                cuocHop.getCoKhachMoiBenNgoai(),
                layPhanHoiKeHoach(cuocHop, lanMoiNhat),
                cuocHop.getThuKyCuocHop() == null
                        ? null
                        : cuocHop.getThuKyCuocHop().getNguoiDungId(),
                nguoiNhan ? banGiao.getYeuCauPheDuyetId() : null,
                duocLap,
                duocToChuc,
                hoanTat,
                xemTienDoVanBan ? trangThaiVanBan.bienBan() : null,
                xemTienDoVanBan ? trangThaiVanBan.ketLuan() : null,
                xacDinhVaiTroNguoiDeXuat(cuocHop),
                choChuyenCap,
                nguoiDangXuLy == null ? null : nguoiDangXuLy.getNguoiDungId(),
                nguoiDangXuLy == null ? null : nguoiDangXuLy.getHoTen(),
                layLichHopIdKeHoachDaDuyet(banGiao),
                cuocHop.getNguoiChuTri() == null ? null : cuocHop.getNguoiChuTri().getHoTen(),
                cuocHop.getThuKyCuocHop() == null ? null : cuocHop.getThuKyCuocHop().getHoTen(),
                cuocHop.getThoiGianBatDauThucTe(),
                cuocHop.getThoiGianKetThucThucTe(),
                ThaoTacCuocHop.coTheLapLich(cuocHop) && ThaoTacCuocHop.coLichDaXacNhan(cuocHop),
                ThaoTacCuocHop.coTheLapLich(cuocHop) && ThaoTacCuocHop.choXacNhanDoiLich(cuocHop),
                laChiTiet && huyCuocHopService.duocHuy(cuocHop, nguoiDungId),
                laChiTiet ? huyCuocHopService.lyDoDaHuy(cuocHop) : null,
                choChuyenCap == null
                        ? null
                        : mocKeHoach(cuocHop.getCuocHopId(), "DONG_Y_TRINH_CAP_TREN"),
                lanMoiNhat == null || lanMoiNhat.getYeuCauTruoc() == null
                        ? null
                        : mocKeHoach(cuocHop.getCuocHopId(), "TRINH_CAP_TREN"),
                cuocHop.getDeXuat() == null ? null : cuocHop.getDeXuat().getLyDoGuiMuon(),
                cuocHop.getTyLeThamDuToiThieu(),
                laChiTiet ? cuocHop.getTongMoiKhiBatDau() : null,
                laChiTiet ? cuocHop.getCoMatKhiBatDau() : null,
                laChiTiet ? cuocHop.getLyDoBatDauThieu() : null,
                laChiTiet ? cuocHop.getNguoiBatDauId() : null,
                laChiTiet && ThaoTacCuocHop.coLichMoiThamDu(cuocHop, lanMoiNhat)
                        ? thongTinThuMoiDaDuyet.doc(lanMoiNhat)
                        : null,
                xemTienDoVanBan);
    }

    private LocalDateTime mocKeHoach(Integer cuocHopId, String hanhDong) {
        LichSuPheDuyet lichSuPheDuyet =
                lichSuPheDuyetRepository
                        .findFirstByCuocHop_CuocHopIdAndLoaiPheDuyetAndHanhDongOrderByLichSuPheDuyetIdDesc(
                                cuocHopId, "KE_HOACH", hanhDong)
                        .orElse(null);
        if (lichSuPheDuyet == null) {
            return null;
        }
        LocalDateTime localDateTime = lichSuPheDuyet.getThoiGianPheDuyet();
        if (localDateTime == null) {
            return null;
        }
        return localDateTime;
    }

    private NguoiDung layNguoiDangXuLy(CuocHop cuocHop, YeuCauPheDuyet yeuCau) {
        return switch (cuocHop.getBuocXuLyHienTai() == null ? "" : cuocHop.getBuocXuLyHienTai()) {
        case "CHO_TIEP_NHAN", "CHO_XAC_NHAN_LICH_DU_KIEN", "LAP_KE_HOACH" ->
            phanCongXuLyKeHoachService.layThuKyCuocHop(cuocHop);
        case "CHO_TRUONG_PHONG", "CHO_TRUONG_NHOM", "CHO_LANH_DAO" ->
            yeuCau == null ? null : yeuCau.getNguoiDuyet();
        case "CHO_GUI_CAP_TREN" ->
            phanCongXuLyKeHoachService.layThuKyBanDau(cuocHop.getCuocHopId());
        case "CHO_THU_KY_LANH_DAO", "THU_KY_LANH_DAO_XU_LY" ->
            yeuCau == null ? null : yeuCau.getThuKyTiepNhan();
        case "THU_KY_TO_CHUC", "SAU_CUOC_HOP" ->
            yeuCau != null && yeuCau.getThuKyBanGiao() != null
                    ? yeuCau.getThuKyBanGiao()
                    : phanCongXuLyKeHoachService.layThuKyCuocHop(cuocHop);
        default -> null;
        };
    }

    private Integer layLichHopIdKeHoachDaDuyet(YeuCauPheDuyet yeuCau) {
        if (yeuCau == null
                || yeuCau.getTrangThai() != TrangThai.DA_DUYET
                || yeuCau.getLichHop() == null) {
            return null;
        }
        LichHop lichHienHanh = ThaoTacCuocHop.lichHienHanh(yeuCau.getCuocHop());
        if (lichHienHanh == null) {
            return yeuCau.getLichHop().getLichHopId();
        } else {
            return lichHienHanh.getLichHopId();
        }
    }

    private PhanHoiKeHoach layPhanHoiKeHoach(CuocHop cuocHop, YeuCauPheDuyet yeuCau) {
        if (!ThaoTacCuocHop.dangLapKeHoach(cuocHop) && !"TU_CHOI".equals(cuocHop.getTrangThai())) {
            return null;
        }
        if (yeuCau == null
                || (yeuCau.getTrangThai() != TrangThai.TRA_LAI
                        && yeuCau.getTrangThai() != TrangThai.TU_CHOI)) {
            return null;
        }
        if (yeuCau.getTrangThai() == TrangThai.TU_CHOI && ThaoTacCuocHop.dangLapKeHoach(cuocHop)) {
            LichSuPheDuyet moLai = lichSuPheDuyetRepository
                    .findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongOrderByThoiGianPheDuyetDescLichSuPheDuyetIdDesc(
                            yeuCau.getYeuCauPheDuyetId(),
                            "KE_HOACH",
                            QuyTacMoLaiKeHoach.DONG_Y)
                    .orElse(null);
            if (moLai != null) {
                return new PhanHoiKeHoach(
                        yeuCau.getYeuCauPheDuyetId(),
                        "MO_LAI",
                        moLai.getYKien(),
                        moLai.getNguoiPheDuyet().getHoTen(),
                        moLai.getThoiGianPheDuyet());
            }
        }
        String hanhDong;
        if (yeuCau.getTrangThai() == TrangThai.TRA_LAI) {
            hanhDong = "YEU_CAU_CHINH_SUA";
        } else {
            hanhDong = "TU_CHOI";
        }
        LichSuPheDuyet lichSu = lichSuPheDuyetRepository
                .findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongOrderByThoiGianPheDuyetDescLichSuPheDuyetIdDesc(
                        yeuCau.getYeuCauPheDuyetId(),
                        "KE_HOACH",
                        hanhDong)
                .orElse(null);
        return new PhanHoiKeHoach(
                yeuCau.getYeuCauPheDuyetId(),
                yeuCau.getTrangThai().name(),
                lichSu == null ? null : lichSu.getYKien(),
                lichSu == null ? null : lichSu.getNguoiPheDuyet().getHoTen(),
                lichSu == null ? null : lichSu.getThoiGianPheDuyet());
    }

    private NguoiDung chonThuKy(
            Integer thuKyDuocChonId,
            Integer nguoiDeXuatId,
            CuocHop cuocHop,
            boolean batBuoc) {

        // Ưu tiên 1: người đề xuất chủ động chọn.
        if (thuKyDuocChonId != null) {
            return kiemTraThuKy(thuKyDuocChonId);
        }

        // Ưu tiên 2: giữ người đã được chọn trong bản nháp.
        if (cuocHop != null && cuocHop.getCuocHopId() != null) {

            List<ThanhVienCuocHop> danhSachThuKy = thanhVienCuocHopRepository
                    .findByCuocHop_CuocHopIdAndVaiTroTaiCuocHop(cuocHop.getCuocHopId(),
                            "THU_KY");

            if (danhSachThuKy.size() > 1) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Cuộc họp đang có nhiều thư ký, vui lòng chọn lại người phụ trách");
            }

            if (!danhSachThuKy.isEmpty()) {
                Integer thuKyDaChonId = danhSachThuKy
                        .get(0)
                        .getId()
                        .getNguoiDungId();

                return kiemTraThuKy(thuKyDaChonId);
            }
        }

        // Ưu tiên 3: thư ký mặc định của người đề xuất.
        PhanCongThuKy phanCong = phanCongThuKyRepository
                .findById(nguoiDeXuatId)
                .orElse(null);

        if (phanCong == null) {
            if (batBuoc) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Chưa có thư ký mặc định, vui lòng chọn người làm thư ký cuộc họp");
            }

            // Vẫn cho phép lưu nháp khi chưa có thư ký.
            return null;
        }

        Integer thuKyMacDinhId = phanCong.getThuKy().getNguoiDungId();

        NguoiDung thuKy = kiemTraThuKy(thuKyMacDinhId);

        // Chỉ bắt buộc vai trò hệ thống khi lấy từ phân công mặc định.
        if (!phanQuyenCuocHopService
                .coVaiTro(thuKyMacDinhId,
                        "THU_KY")) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Thư ký mặc định không còn vai trò THU_KY, vui lòng chọn người khác hoặc cập nhật phân công");
        }

        return thuKy;
    }

    private NguoiDung timNguoiChuTriHoatDong(Integer nguoiChuTriId) {
        NguoiDung nguoiChuTri = nguoiDungRepository
                .findById(nguoiChuTriId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Không tìm thấy người chủ trì"));

        if (!NguoiDungHienTaiService.dangHoatDong(nguoiChuTri)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Người chủ trì không còn hoạt động");
        }
        return nguoiChuTri;
    }

    private CuocHop taoDeXuatNhap(
            TaoDeXuatCuocHopRequest request,
            NguoiDung nguoiDeXuat,
            PhongBan phongBan,
            NguoiDung chuTri) {
        String maCuocHop = "CH-" + UUID.randomUUID();
        if (maCuocHop.length() > 40) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mã cuộc họp không được quá 40 ký tự");
        }
        return ThaoTacCuocHop
                .thucHien(
                        () -> ThaoTacCuocHop
                                .taoDeXuatNhap(maCuocHop,
                                        nguoiDeXuat,
                                        request.getTieuDe().trim(),
                                        request.getMucTieu(),
                                        request.getNoiDungDuKien(),
                                        request.getLoaiHinh(),
                                        request.getPhamViCuocHop(),
                                        phongBan,
                                        chuTri,
                                        request.isCoKhachMoiBenNgoai()));
    }

    private void capNhatDeXuat(
            CuocHop cuocHop,
            TaoDeXuatCuocHopRequest request,
            PhongBan phongBan,
            NguoiDung chuTri) {
        ThaoTacCuocHop
                .thucHien(
                        () -> ThaoTacCuocHop
                                .capNhatDeXuat(cuocHop,
                                        request.getTieuDe().trim(),
                                        request.getMucTieu(),
                                        request.getNoiDungDuKien(),
                                        request.getLoaiHinh(),
                                        request.getPhamViCuocHop(),
                                        phongBan,
                                        chuTri,
                                        request.isCoKhachMoiBenNgoai()));
    }

    private String xacDinhVaiTroNguoiDeXuat(CuocHop cuocHop) {
        NguoiDung nguoiDeXuat = cuocHop.getNguoiDeXuat();
        if (nguoiDeXuat == null) {
            return null;
        }

        Integer nguoiDungId = nguoiDeXuat.getNguoiDungId();

        if (phanQuyenCuocHopService.coVaiTro(nguoiDungId, "LANH_DAO")) {
            return "LANH_DAO";
        }
        if (phanQuyenCuocHopService.laTruongPhong(nguoiDungId)) {
            return "TRUONG_PHONG";
        }
        if (phanQuyenCuocHopService.coVaiTro(nguoiDungId, "THU_KY")) {
            return "THU_KY";
        }

        return null;
    }
}
