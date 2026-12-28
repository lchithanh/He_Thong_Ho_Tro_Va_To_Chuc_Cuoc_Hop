package com.example.demo.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.ChiTietKeHoachPheDuyetResponse.QuyetDinh;
import com.example.demo.dto.response.ChiTietKeHoachPheDuyetResponse;
import com.example.demo.dto.response.KeHoachPheDuyetResponse;
import com.example.demo.dto.response.LichSuKeHoachResponse.HanhDong;
import com.example.demo.dto.response.LichSuKeHoachResponse;
import com.example.demo.dto.response.PheDuyetKeHoachResponses.DoiChieuLanTrinh;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.LichSuPheDuyet;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.PhongHop;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.repository.LichSuPheDuyetRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;

import lombok.RequiredArgsConstructor;

/** Xử lý quyết định duyệt, trả lại hoặc từ chối đối với từng lần trình kế hoạch. */
@Service
@RequiredArgsConstructor
public class PheDuyetKeHoachService {

    private final CuocHopRepository cuocHopRepository;
    private final KhachMoiCuocHopRepository khachMoiCuocHopRepository;
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;
    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;
    private final LichSuPheDuyetService lichSuPheDuyetService;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final QuyTrinhKeHoachService quyTrinhKeHoachService;
    private final LichSuPheDuyetRepository lichSuPheDuyetRepository;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;
    private final tools.jackson.databind.ObjectMapper objectMapper;

    @Transactional(isolation = Isolation.READ_COMMITTED)

    public Integer trinhKeHoachCuocHop(
            Integer cuocHopId,
            Integer lichHopId,
            Integer nguoiTrinhId,
            String ghiChuTrinh,
            Integer lanhDaoDuyetId) {
        return quyTrinhKeHoachService
                .trinhKeHoachCuocHop(cuocHopId,
                        lichHopId,
                        nguoiTrinhId,
                        ghiChuTrinh,
                        lanhDaoDuyetId);
    }

    @Transactional

    public boolean pheDuyetKeHoach(
            Integer cuocHopId,
            Integer yeuCauPheDuyetId,
            Integer nguoiDuyetId,
            String yKien) {
        return quyTrinhKeHoachService
                .pheDuyetKeHoach(cuocHopId,
                        yeuCauPheDuyetId,
                        nguoiDuyetId,
                        yKien);
    }

    @Transactional

    public void tuChoiKeHoach(
            Integer cuocHopId,
            Integer yeuCauPheDuyetId,
            Integer nguoiDuyetId,
            String lyDo) {
        quyTrinhKeHoachService.tuChoiKeHoach(cuocHopId, yeuCauPheDuyetId, nguoiDuyetId, lyDo);
    }

    @Transactional

    public void traLaiKeHoach(
            Integer cuocHopId,
            Integer yeuCauPheDuyetId,
            Integer nguoiDuyetId,
            String lyDo) {
        quyTrinhKeHoachService.traLaiKeHoach(cuocHopId, yeuCauPheDuyetId, nguoiDuyetId, lyDo);
    }

    @Transactional(readOnly = true)
    public List<KeHoachPheDuyetResponse> layDanhSachKeHoachChoDuyet(
            Integer nguoiDungId) {
        return layDanhSachKeHoachTheoTrangThai(nguoiDungId, TrangThai.CHO_DUYET);
    }

    @Transactional(readOnly = true)
    public List<KeHoachPheDuyetResponse> layDanhSachKeHoachDaDuyet(
            Integer nguoiDungId) {
        return layDanhSachKeHoachTheoTrangThai(nguoiDungId, TrangThai.DA_DUYET);
    }

    private List<KeHoachPheDuyetResponse> layDanhSachKeHoachTheoTrangThai(
            Integer nguoiDungId,
            TrangThai trangThai) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        List<KeHoachPheDuyetResponse> ketQua = new ArrayList<>();
        for (YeuCauPheDuyet yeuCauPheDuyet : yeuCauPheDuyetRepository
                .timTheoNguoiDuyet(LoaiYeuCau.KE_HOACH_CUOC_HOP, trangThai, nguoiDungId)) {
            if (!(trangThai != TrangThai.CHO_DUYET || quyTrinhKeHoachService.dangChoDungCapDuyet(yeuCauPheDuyet))) {
                continue;
            }
            if (!(trangThai != TrangThai.DA_DUYET || !laDuyetCapTrungGian(yeuCauPheDuyet))) {
                continue;
            }
            ketQua.add(chuyenDanhSachResponse(yeuCauPheDuyet));
        }
        return Collections.unmodifiableList(ketQua);
    }

    @Transactional(readOnly = true)
    public ChiTietKeHoachPheDuyetResponse layChiTietKeHoachHienTai(
            Integer cuocHopId,
            Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        YeuCauPheDuyet yeuCau = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
        if (yeuCau == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Hồ sơ chưa có lần trình kế hoạch");
        }
        kiemTraQuyenXemYeuCau(yeuCau, nguoiDungId);
        QuyetDinh quyetDinh =
                yeuCau.getTrangThai() == TrangThai.DA_DUYET ? layThoiGianDuyet(yeuCau) : null;
        return taoChiTietKeHoachResponse(yeuCau, quyetDinh);
    }

    @Transactional(readOnly = true)

    public ChiTietKeHoachPheDuyetResponse layChiTietKeHoachChoDuyet(
            Integer yeuCauPheDuyetId,
            Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        YeuCauPheDuyet yeuCauPheDuyet = layYeuCauKeHoach(yeuCauPheDuyetId);
        kiemTraQuyenXemYeuCau(yeuCauPheDuyet, nguoiDungId);
        if (yeuCauPheDuyet.getTrangThai() != TrangThai.CHO_DUYET) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Yêu cầu không còn chờ xử lý");
        }
        return taoChiTietKeHoachResponse(yeuCauPheDuyet, null);
    }

    @Transactional(readOnly = true)
    public ChiTietKeHoachPheDuyetResponse layChiTietKeHoachDaDuyet(
            Integer yeuCauPheDuyetId,
            Integer nguoiDungId) {

        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);

        YeuCauPheDuyet yeuCau = layYeuCauKeHoach(yeuCauPheDuyetId);
        kiemTraQuyenXemYeuCau(yeuCau, nguoiDungId);

        if (yeuCau.getTrangThai() != TrangThai.DA_DUYET) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Yêu cầu chưa ở trạng thái đã duyệt");
        }
        // Phân biệt bước duyệt trung gian với quyết định phê duyệt cuối cùng.
        if (laDuyetCapTrungGian(yeuCau)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Đây là quyết định cấp 1; kế hoạch chưa được duyệt cuối");
        }

        LichSuPheDuyet quyetDinh = lichSuPheDuyetRepository
                .findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongOrderByThoiGianPheDuyetDescLichSuPheDuyetIdDesc(
                        yeuCauPheDuyetId,
                        "KE_HOACH",
                        "PHE_DUYET")
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy bản ghi quyết định phê duyệt"));

        NguoiDung nguoiDuyet = quyetDinh.getNguoiPheDuyet();

        QuyetDinh thongTinQuyetDinh = new QuyetDinh(
                nguoiDuyet.getNguoiDungId(),
                nguoiDuyet.getHoTen(),
                quyetDinh.getThoiGianPheDuyet(),
                quyetDinh.getYKien());

        return taoChiTietKeHoachResponse(yeuCau, thongTinQuyetDinh);
    }

    private ChiTietKeHoachPheDuyetResponse taoChiTietKeHoachResponse(
            YeuCauPheDuyet yeuCau,
            QuyetDinh quyetDinh) {

        ChiTietKeHoachPheDuyetResponse banChup;
        if (yeuCau.getKeHoachDaTrinh() == null) {
            banChup = taoBanChup(yeuCau);
        } else {
            banChup = objectMapper.readValue(yeuCau.getKeHoachDaTrinh(), ChiTietKeHoachPheDuyetResponse.class);
        }
        return new ChiTietKeHoachPheDuyetResponse(
                banChup.yeuCauPheDuyetId() == null
                        ? yeuCau.getYeuCauPheDuyetId()
                        : banChup.yeuCauPheDuyetId(),
                banChup.cuocHopId(),
                banChup.tieuDe(),
                banChup.mucTieu(),
                banChup.noiDungDuKien(),
                banChup.loaiHinh(),
                banChup.phamViCuocHop(),
                banChup.lichHopId(),
                banChup.thoiGianBatDau(),
                banChup.thoiGianKetThuc(),
                banChup.ghiChuTrinh(),
                yeuCau.getTrangThai().name(),
                banChup.tenNguoiTrinh(),
                banChup.tenThuKyCuocHop(),
                banChup.tenChuTri(),
                banChup.tenNguoiDeXuat(),
                banChup.tenPhongHop(),
                banChup.viTriPhongHop(),
                quyetDinh,
                yeuCau.getCapPheDuyet(),
                yeuCau.getYeuCauTruoc() == null
                        ? null
                        : yeuCau.getYeuCauTruoc().getYeuCauPheDuyetId(),
                ten(yeuCau.getNguoiDuyet()),
                yeuCau.getThoiGianTrinh(),
                banChup.lyDoGuiMuon(),
                banChup.tyLeThamDuToiThieu(),
                null);
    }

    static ChiTietKeHoachPheDuyetResponse taoBanChup(YeuCauPheDuyet yeuCau) {
        CuocHop cuocHop = yeuCau.getCuocHop();
        LichHop lichHop = yeuCau.getLichHop();
        PhongHop phong = lichHop == null ? null : lichHop.getPhongHop();

        return new ChiTietKeHoachPheDuyetResponse(
                yeuCau.getYeuCauPheDuyetId(),
                cuocHop.getCuocHopId(),
                cuocHop.getTieuDe(),
                cuocHop.getMucTieu(),
                cuocHop.getNoiDungDuKien(),
                cuocHop.getLoaiHinh(),
                cuocHop.getPhamViCuocHop(),
                lichHop == null ? null : lichHop.getLichHopId(),
                lichHop == null ? null : lichHop.getThoiGianBatDau(),
                lichHop == null ? null : lichHop.getThoiGianKetThuc(),
                yeuCau.getGhiChuTrinh(),
                yeuCau.getTrangThai().name(),
                ten(yeuCau.getNguoiTrinh()),
                ten(yeuCau.getThuKyBanGiao()),
                ten(cuocHop.getNguoiChuTri()),
                ten(cuocHop.getNguoiDeXuat()),
                phong == null ? null : phong.getTenPhongHop(),
                phong == null ? null : phong.getViTri(),
                null,
                yeuCau.getCapPheDuyet(),
                yeuCau.getYeuCauTruoc() == null
                        ? null
                        : yeuCau.getYeuCauTruoc().getYeuCauPheDuyetId(),
                ten(yeuCau.getNguoiDuyet()),
                yeuCau.getThoiGianTrinh(),
                cuocHop.getDeXuat() == null ? null : cuocHop.getDeXuat().getLyDoGuiMuon(),
                cuocHop.getTyLeThamDuToiThieu(),
                null);
    }

    private static String ten(NguoiDung nguoiDung) {
        return nguoiDung == null ? null : nguoiDung.getHoTen();
    }

    @Transactional(readOnly = true)
    public List<LichSuKeHoachResponse> layLichSuPheDuyetKeHoach(
            Integer cuocHopId,
            Integer nguoiDungId) {

        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);

        if (cuocHopId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu mã cuộc họp");
        }
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));

        List<YeuCauPheDuyet> cacLanTrinh = yeuCauPheDuyetRepository
                .findByCuocHop_CuocHopIdAndLoaiYeuCauOrderByThoiGianTrinhDescYeuCauPheDuyetIdDesc(cuocHopId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP);
        boolean duocXem =
                phanQuyenCuocHopService.coVaiTro(nguoiDungId, "ADMIN")
                        || ThaoTacCuocHop.laNguoiDeXuat(cuocHop, nguoiDungId)
                        || duocXemLanTrinh(cacLanTrinh, nguoiDungId);
        if (!duocXem) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xem lịch sử kế hoạch này");
        }

        if (cacLanTrinh.isEmpty()) {
            return List.of();
        }

        List<Integer> yeuCauIdsTam = new ArrayList<>();
        for (YeuCauPheDuyet yeuCauPheDuyet : cacLanTrinh) {
            yeuCauIdsTam.add(yeuCauPheDuyet.getYeuCauPheDuyetId());
        }
        List<Integer> yeuCauIds = Collections.unmodifiableList(yeuCauIdsTam);

        Map<Integer, List<HanhDong>> hanhDongTheoYeuCau = new HashMap<>();

        for (LichSuPheDuyet lichSu : lichSuPheDuyetRepository
                .findLichSuKeHoachTheoYeuCauIds(yeuCauIds)) {

            Integer yeuCauId = lichSu
                    .getYeuCauPheDuyet()
                    .getYeuCauPheDuyetId();
            NguoiDung nguoiThucHien = lichSu.getNguoiPheDuyet();

            hanhDongTheoYeuCau
                    .computeIfAbsent(yeuCauId, id -> new ArrayList<>())
                    .add(
                            new HanhDong(
                                    lichSu.getHanhDong(),
                                    nguoiThucHien.getNguoiDungId(),
                                    nguoiThucHien.getHoTen(),
                                    lichSu.getThoiGianPheDuyet(),
                                    lichSu.getYKien()));
        }

        List<LichSuKeHoachResponse> ketQua = new ArrayList<>();
        for (YeuCauPheDuyet yeuCau : cacLanTrinh) {
            ketQua.add(new LichSuKeHoachResponse(
                    yeuCau.getYeuCauPheDuyetId(),
                    yeuCau.getThoiGianTrinh(),
                    yeuCau.getGhiChuTrinh(),
                    yeuCau.getTrangThai().name(),
                    yeuCau.getCapPheDuyet(),
                    yeuCau.getYeuCauTruoc() == null ? null : yeuCau.getYeuCauTruoc().getYeuCauPheDuyetId(),
                    hanhDongTheoYeuCau.getOrDefault(yeuCau.getYeuCauPheDuyetId(),
                    List.of())));
        }
        return Collections.unmodifiableList(ketQua);
    }

    @Transactional(readOnly = true)
    public List<KeHoachPheDuyetResponse> layHoSoCuaThuKyLanhDao(Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        if (!phanQuyenCuocHopService.coVaiTro(nguoiDungId, "THU_KY")) {
            return List.of();
        }
        return layDanhSachTheoThuKy(nguoiDungId);
    }

    @Transactional(readOnly = true)
    public DoiChieuLanTrinh layDoiChieuLanTrinh(
            Integer cuocHopId,
            Integer yeuCauId,
            Integer nguoiId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        YeuCauPheDuyet hienTai = layYeuCauKeHoach(yeuCauId);
        if (!Objects.equals(cuocHopId, hienTai.getCuocHop().getCuocHopId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Không tìm thấy lần trình của hồ sơ");
        }
        kiemTraQuyenXemYeuCau(hienTai, nguoiId);
        // Sau khi chuyển cấp, lần chỉnh sửa là yêu cầu ngay sau lần bị trả lại.
        YeuCauPheDuyet lanSua = hienTai;
        YeuCauPheDuyet truoc = lanSua.getYeuCauTruoc();
        while (truoc != null
                && truoc.getTrangThai() != TrangThai.TRA_LAI
                && !(truoc.getTrangThai() == TrangThai.TU_CHOI
                        && lichSuPheDuyetService.daChoPhepMoLai(truoc.getYeuCauPheDuyetId()))) {
            if (!Objects.equals(cuocHopId, truoc.getCuocHop().getCuocHopId())
                    || truoc.getLoaiYeuCau() != LoaiYeuCau.KE_HOACH_CUOC_HOP
                    || truoc.getYeuCauPheDuyetId() >= lanSua.getYeuCauPheDuyetId()) {
                return new DoiChieuLanTrinh("KHONG_CO_BAN_CHUP", null, null, null, null, null);
            }
            lanSua = truoc;
            truoc = truoc.getYeuCauTruoc();
        }
        if (truoc == null) {
            return new DoiChieuLanTrinh("CHUA_TRA_LAI", null, null, null, null, null);
        }
        if (!Objects.equals(cuocHopId, truoc.getCuocHop().getCuocHopId())
                || truoc.getLoaiYeuCau() != LoaiYeuCau.KE_HOACH_CUOC_HOP
                || !coQuyenXemYeuCau(truoc, nguoiId)) {
            return new DoiChieuLanTrinh("KHONG_CO_QUYEN", null, null, null, null, null);
        }
        if (truoc.getKeHoachDaTrinh() == null
                || truoc.getKeHoachDaTrinh().isBlank()
                || hienTai.getKeHoachDaTrinh() == null
                || hienTai.getKeHoachDaTrinh().isBlank()) {
            return new DoiChieuLanTrinh("KHONG_CO_BAN_CHUP", null, null, null, null, null);
        }
        LichSuPheDuyet phanHoi = lichSuPheDuyetRepository
                .findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongOrderByThoiGianPheDuyetDescLichSuPheDuyetIdDesc(
                        truoc.getYeuCauPheDuyetId(),
                        "KE_HOACH",
                        truoc.getTrangThai() == TrangThai.TU_CHOI ? "TU_CHOI" : "YEU_CAU_CHINH_SUA")
                .orElse(null);
        // Ghi chú trình thuộc lịch sử hồ sơ mà người xem lần hiện tại đã được phép xem.
        return new DoiChieuLanTrinh(
                "CO_DOI_CHIEU",
                taoChiTietKeHoachResponse(truoc, null),
                taoChiTietKeHoachResponse(hienTai, null),
                phanHoi == null ? null : phanHoi.getYKien(),
                phanHoi == null ? null : ten(phanHoi.getNguoiPheDuyet()),
                lanSua.getGhiChuTrinh());
    }

    private KeHoachPheDuyetResponse chuyenDanhSachResponse(YeuCauPheDuyet yeuCauPheDuyet) {
        LichHop lich = yeuCauPheDuyet.getLichHop();
        return new KeHoachPheDuyetResponse(
                yeuCauPheDuyet.getYeuCauPheDuyetId(),
                yeuCauPheDuyet.getCuocHop().getCuocHopId(),
                yeuCauPheDuyet.getCuocHop().getTieuDe(),
                lich == null ? null : lich.getLichHopId(),
                lich == null ? null : lich.getThoiGianBatDau(),
                lich == null ? null : lich.getThoiGianKetThuc(),
                yeuCauPheDuyet.getTrangThai().name(),
                yeuCauPheDuyet.getYeuCauTruoc() == null
                        ? null
                        : yeuCauPheDuyet.getYeuCauTruoc().getYeuCauPheDuyetId(),
                yeuCauPheDuyet.getCapPheDuyet(),
                yeuCauPheDuyet.getTrangThai() == TrangThai.CHO_DUYET && laDuyetCapTrungGian(yeuCauPheDuyet),
                yeuCauPheDuyet.getThoiGianTrinh());
    }

    private boolean laDuyetCapTrungGian(YeuCauPheDuyet yeuCauPheDuyet) {
        return ("TRUONG_PHONG".equals(yeuCauPheDuyet.getCapPheDuyet())
                && QuyTacDuyetKeHoach
                        .canTrinhCapTren(phanQuyenCuocHopService
                                        .coVaiTro(
                                                yeuCauPheDuyet.getCuocHop().getNguoiDeXuat().getNguoiDungId(),
                                                "LANH_DAO"),
                                yeuCauPheDuyet.getCuocHop().getPhamViCuocHop(),
                                Boolean.TRUE.equals(yeuCauPheDuyet.getCuocHop().getCoKhachMoiBenNgoai())
                                        || khachMoiCuocHopRepository
                                                .existsByCuocHop_CuocHopIdAndTrangThaiMoiNot(
                                                        yeuCauPheDuyet.getCuocHop().getCuocHopId(),
                                                        "DA_HUY")));
    }

    private YeuCauPheDuyet layYeuCauKeHoach(Integer id) {
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu mã yêu cầu");
        }
        return timYeuCauKeHoach(id);
    }

    private boolean coQuyenXemYeuCau(YeuCauPheDuyet yeuCauPheDuyet, Integer id) {
        return phanCongXuLyKeHoachService.laThuKyDaNhanBanGiao(yeuCauPheDuyet, id)
                || phanQuyenCuocHopService.coVaiTro(id, "ADMIN")
                || ThaoTacCuocHop.laNguoiDeXuat(yeuCauPheDuyet.getCuocHop(), id)
                || (yeuCauPheDuyet.getNguoiTrinh() != null && id.equals(yeuCauPheDuyet.getNguoiTrinh().getNguoiDungId()))
                || (yeuCauPheDuyet.getNguoiDuyet() != null && id.equals(yeuCauPheDuyet.getNguoiDuyet().getNguoiDungId()))
                || (yeuCauPheDuyet.getThuKyTiepNhan() != null
                        && id.equals(yeuCauPheDuyet.getThuKyTiepNhan().getNguoiDungId()));
    }

    private void kiemTraQuyenXemYeuCau(YeuCauPheDuyet yeuCauPheDuyet, Integer id) {
        if (!coQuyenXemYeuCau(yeuCauPheDuyet, id)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xem hồ sơ này");
        }
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Integer trinhKeHoachCuocHop(
            Integer cuocHopId,
            Integer lichHopId,
            Integer nguoiTrinhId,
            String ghiChuTrinh,
            Integer lanhDaoDuyetId,
            List<Integer> taiLieuIds) {
        return quyTrinhKeHoachService
                .trinhKeHoachCuocHop(cuocHopId,
                        lichHopId,
                        nguoiTrinhId,
                        ghiChuTrinh,
                        lanhDaoDuyetId,
                        taiLieuIds);
    }

    private QuyetDinh layThoiGianDuyet(YeuCauPheDuyet yeuCau) {
        LichSuPheDuyet lichSuPheDuyet =
                lichSuPheDuyetRepository
                        .findFirstByYeuCauPheDuyet_YeuCauPheDuyetIdAndLoaiPheDuyetAndHanhDongOrderByThoiGianPheDuyetDescLichSuPheDuyetIdDesc(
                                yeuCau.getYeuCauPheDuyetId(),
                                "KE_HOACH",
                                laDuyetCapTrungGian(yeuCau) ? "DONG_Y_TRINH_CAP_TREN" : "PHE_DUYET")
                        .orElse(null);
        if (lichSuPheDuyet == null) {
            return null;
        }
        return new QuyetDinh(
                lichSuPheDuyet.getNguoiPheDuyet().getNguoiDungId(),
                lichSuPheDuyet.getNguoiPheDuyet().getHoTen(),
                lichSuPheDuyet.getThoiGianPheDuyet(),
                lichSuPheDuyet.getYKien());
    }

    private boolean duocXemLanTrinh(List<YeuCauPheDuyet> cacLanTrinh, Integer nguoiDungId) {
        for (YeuCauPheDuyet yeuCauPheDuyet : cacLanTrinh) {
            if (coQuyenXemYeuCau(yeuCauPheDuyet, nguoiDungId)) {
                return true;
            }
        }
        return false;
    }

    private List<KeHoachPheDuyetResponse> layDanhSachTheoThuKy(Integer nguoiDungId) {
        List<KeHoachPheDuyetResponse> ketQua = new ArrayList<>();
        for (YeuCauPheDuyet yeuCauPheDuyet :
                yeuCauPheDuyetRepository.timTheoThuKyTiepNhan(
                        LoaiYeuCau.KE_HOACH_CUOC_HOP,
                        TrangThai.CHO_DUYET,
                        nguoiDungId,
                        List.of("CHO_THU_KY_LANH_DAO", "THU_KY_LANH_DAO_XU_LY"))) {
            KeHoachPheDuyetResponse phanTu = this.chuyenDanhSachResponse(yeuCauPheDuyet);
            ketQua.add(phanTu);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private YeuCauPheDuyet timYeuCauKeHoach(Integer id) {
        YeuCauPheDuyet yeuCauPheDuyet = yeuCauPheDuyetRepository.findById(id).orElse(null);
        if (yeuCauPheDuyet == null
                || yeuCauPheDuyet.getLoaiYeuCau() != LoaiYeuCau.KE_HOACH_CUOC_HOP) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy kế hoạch");
        }
        return yeuCauPheDuyet;
    }
}
