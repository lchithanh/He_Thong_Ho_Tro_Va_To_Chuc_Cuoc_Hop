package com.example.demo.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.BauChonRequests.CauHinhDeCu;
import com.example.demo.dto.request.BauChonRequests.CauHinhVong;
import com.example.demo.dto.request.BauChonRequests.NguoiDeCu;
import com.example.demo.dto.response.BauChonResponses.ChiTietCuocBau;
import com.example.demo.dto.response.BauChonResponses.ChiTietVong;
import com.example.demo.dto.response.BauChonResponses.CuocBau;
import com.example.demo.dto.response.BauChonResponses.DuLieu;
import com.example.demo.dto.response.BauChonResponses.KetQuaCuocBau;
import com.example.demo.dto.response.BauChonResponses.KetQuaVong;
import com.example.demo.dto.response.BauChonResponses.LuotCanBau;
import com.example.demo.dto.response.BauChonResponses.Nguoi;
import com.example.demo.dto.response.BauChonResponses.NguoiTrungVong;
import com.example.demo.dto.response.BauChonResponses.ThongKeVong;
import com.example.demo.dto.response.BauChonResponses.UngVien;
import com.example.demo.dto.response.BauChonResponses.Vong;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.model.BauChonModel.TongHopVong;
import com.example.demo.model.BauChonModel.UngVienVong;
import com.example.demo.repository.BauChonRepository;
import com.example.demo.repository.CuocBauRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.projection.BauChonProjection.VongDangMo;
import com.example.demo.repository.projection.QuyTacKetThucCuocHopProjection;

import lombok.RequiredArgsConstructor;

/** Điều hành đề cử và từng vòng bầu. Quyền xem, quyền đề cử và quyền bỏ phiếu được xét riêng. */
@Service
@RequiredArgsConstructor
public class BauChonService {
    private final BauChonRepository truyVanBauChon;
    private final CuocBauRepository cuocBauRepository;
    private final PhieuBauChonService phieuService;
    private final VongBauChonService vongService;
    private final DeCuBauChonService deCuService;
    private final CuocHopRepository cuocHopRepository;
    private final ThanhVienCuocHopRepository thanhVienRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final CapNhatHoSoRealtime realtime;
    private final ThongBaoService thongBao;

    /** Chuẩn bị dữ liệu theo vai trò của người xem trong chính cuộc họp này. */
    @Transactional(readOnly = true)
    public DuLieu xem(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = cuocHopRepository.findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        List<ThanhVienCuocHop> thanhVien = thanhVienRepository
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId);
        boolean laChuTri = ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId);
        if (!laChuTri && !daDiemDanh(thanhVien, nguoiDungId)) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn cần có mặt tại cuộc họp để xem bầu chọn");
        }

        List<CuocBau> danhSachBau = cuocBauRepository.layDanhSach(cuocHopId);
        List<Nguoi> nguoiCoMat = laChuTri ? thanhVienCoMat(thanhVien) : List.of();
        boolean xemUngVien = laChuTri || coCuocBauDuocDeCu(danhSachBau, nguoiDungId, cuocHopId);
        List<Nguoi> ungVien = xemUngVien ? deCuService.danhSachUngVien() : List.of();

        List<ChiTietCuocBau> chiTiet = new ArrayList<>();
        for (CuocBau cuocBau : danhSachBau) {
            chiTiet.add(chiTietCuocBau(cuocBau, cuocHopId, nguoiDungId, laChuTri));
        }
        return new DuLieu(laChuTri, nguoiCoMat, ungVien, List.copyOf(chiTiet));
    }

    /** Quyền xem chỉ xét dấu điểm danh. Khi bỏ phiếu còn phải kiểm tra người đó chưa rời họp. */
    private boolean daDiemDanh(List<ThanhVienCuocHop> danhSach, Integer nguoiDungId) {
        for (ThanhVienCuocHop thanhVien : danhSach) {
            if ("CO_MAT".equals(thanhVien.getTrangThaiThamDu())
                    && nguoiDungId.equals(thanhVien.getId().getNguoiDungId())) {
                return true;
            }
        }
        return false;
    }

    /** Ghép từng vòng với thông tin đề cử và kết quả tổng hợp của cùng cuộc bầu. */
    private ChiTietCuocBau chiTietCuocBau(
            CuocBau cuocBau, Integer cuocHopId, Integer nguoiDungId, boolean laChuTri) {
        List<Vong> danhSachVong = vongService.cacVong(cuocBau.cuocBauId());
        List<ChiTietVong> chiTiet = new ArrayList<>();
        for (Vong vong : danhSachVong) {
            chiTiet.add(chiTietVong(cuocBau, vong, cuocHopId, nguoiDungId, laChuTri));
        }
        return new ChiTietCuocBau(
                cuocBau,
                List.copyOf(chiTiet),
                deCuService.deCu(cuocBau.cuocBauId(), nguoiDungId, laChuTri),
                duocDeCu(cuocBau, nguoiDungId, cuocHopId),
                laChuTri ? cuocBauRepository.layCuTriDeCu(cuocBau.cuocBauId()) : List.of(),
                vongService.tongHopCuocBau(cuocBau.cuocBauId(), danhSachVong));
    }

    /** Chỉ tải phiếu công khai khi cả chế độ bầu và trạng thái vòng đều cho phép. */
    private ChiTietVong chiTietVong(
            CuocBau cuocBau, Vong vong, Integer cuocHopId, Integer nguoiDungId, boolean laChuTri) {
        Integer vongId = vong.vongBauId();
        List<UngVien> ungVien = ungVienHienThi(vong);
        boolean duocBoPhieu = phieuService.coQuyenBoPhieu(vongId, nguoiDungId);
        boolean daBoPhieu = phieuService.daBoPhieu(vongId, nguoiDungId);
        ThongKeVong thongKe = phieuService.thongKeVong(vongId);

        List<Integer> cuTri = List.of();
        if (laChuTri && "NHAP".equals(vong.trangThai()) && laBauPhu(cuocHopId, vong)) {
            cuTri = cuTriBauPhu(cuocHopId, vong);
        }
        boolean xemPhieu = QuyTacCheDoBauChon.duocXemPhieuCongKhai(
                cuocBau.cheDoBauChon(), vong.trangThai());
        return new ChiTietVong(vong, ungVien, duocBoPhieu, daBoPhieu, thongKe, cuTri,
                xemPhieu ? phieuService.phieuCongKhai(vongId) : List.of());
    }

    /** Nơi gọi phải kiểm tra quyền soạn biên bản trước khi lấy số liệu đã chốt hoặc đã hủy. */
    List<TongHopVong> layTongHopDaChot(Integer cuocHopId) {
        List<TongHopVong> ketQua = new ArrayList<>();
        for (CuocBau cuocBau : cuocBauRepository.layCuocBauTongHop(cuocHopId)) {
            List<Vong> cacVong = vongService.cacVong(cuocBau.cuocBauId());
            KetQuaCuocBau tongHop = vongService.tongHopCuocBau(cuocBau.cuocBauId(), cacVong);
            int soVongCuoi = timSoVongCuoi(cacVong);
            for (Vong vong : cacVong) {
                if (!List.of("DA_CHOT", "DA_HUY").contains(vong.trangThai())) {
                    continue;
                }
                boolean phanDinh = laVongPhanDinh(cacVong, vong);
                List<NguoiTrungVong> hopNhat = ketQuaHopNhat(tongHop, vong);
                ketQua.add(new TongHopVong(cuocBau.tieuDe(), vong, ungVienHienThi(vong),
                        phieuService.thongKeVong(vong.vongBauId()),
                        tongHop.daHoanTat() && vong.soVong() == soVongCuoi && !phanDinh,
                        phanDinh, cuocBau.cheDoBauChon(), hopNhat, tongHop.loi()));
            }
        }
        return List.copyOf(ketQua);
    }

    /** Chỉ ghi kết quả hợp nhất ở vòng gốc để biên bản không lặp người trúng qua từng lượt phụ. */
    private List<NguoiTrungVong> ketQuaHopNhat(KetQuaCuocBau tongHop, Vong vong) {
        for (KetQuaVong ketQua : tongHop.cacVong()) {
            if (ketQua.soVong() != vong.soVong()) {
                continue;
            }
            if (tongHop.loi() == null && Objects.equals(ketQua.vongGocId(), vong.vongBauId())
                    && "DA_CHOT".equals(ketQua.trangThai()) && ketQua.luotIds().size() > 1) {
                return ketQua.nguoiDuocChon();
            }
            break;
        }
        return List.of();
    }

    private List<UngVien> ungVienHienThi(Vong vong) {
        if ("DA_HUY".equals(vong.trangThai())) {
            // Phiếu đã nhận được giữ nguyên; không suy diễn người trúng cử của vòng bị dừng.
            return anKetQuaTrungCu(phieuService.xepHang(vong.vongBauId()));
        }
        List<UngVien> danhSachUngVien = vongService.ungVien(vong.vongBauId());
        if (List.of("DA_CHOT", "CHO_PHAN_DINH").contains(vong.trangThai())) {
            try {
                return QuyTacTongHopBauChon
                        .ketQuaLuot(new QuyTacTongHopBauChon.Luot(vong, danhSachUngVien))
                        .ungVien();
            } catch (IllegalArgumentException ex) {
                // Thiếu dữ liệu phân định nên chỉ hiển thị số phiếu.
                return anKetQuaTrungCu(danhSachUngVien);
            }
        }
        return danhSachUngVien;
    }

    private List<UngVien> anKetQuaTrungCu(List<UngVien> danhSach) {
        List<UngVien> ketQua = new ArrayList<>();
        for (UngVien ungVien : danhSach) {
            ketQua.add(new UngVien(ungVien.ungVienId(), ungVien.hoTen(), ungVien.soLuotChon(), null));
        }
        return Collections.unmodifiableList(ketQua);
    }

    private CuocBau timCuocBau(int hopId, int bauId) {
        return cuocBauRepository
                .timCuocBau(bauId, hopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc bầu"));
    }

    private boolean duocDeCu(CuocBau cuocBau, int nguoiId, int hopId) {
        return "DANG_DE_CU".equals(cuocBau.trangThaiDeCu())
                && deCuService.laCuTriDeCu(cuocBau.cuocBauId(), nguoiId)
                && coMatTaiCuocHop(hopId, nguoiId);
    }

    /** Kiểm tra hạn mức và kiểu đề cử trước khi tiếp nhận ứng viên nhập tay hoặc từ tài khoản. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void guiDeCu(int hopId, int bauId, int nguoiId, NguoiDeCu request) {
        CuocHop cuocHop = khoaHop(hopId, nguoiId, false);
        CuocBau cuocBau = timCuocBau(hopId, bauId);
        if (!duocDeCu(cuocBau, nguoiId, hopId)) {
            throw loi(HttpStatus.FORBIDDEN, "Không có quyền đề cử hoặc đã đóng đề cử");
        }
        if (request == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu ứng viên");
        }
        int count = cuocBauRepository.demDeCu(bauId, nguoiId);
        if (count >= cuocBau.gioiHanDeCu()) {
            throw loi(HttpStatus.CONFLICT, "Đã hết lượt đề cử");
        }
        Integer id = request.nguoiDungId();
        String ten, dv = "", cv = "";
        Optional<Integer> cu;
        if (id != null) {
            if ("MANUAL".equals(cuocBau.kieuDeCu())) {
                throw loi(HttpStatus.BAD_REQUEST, "Chỉ cho nhập tự do");
            }
            ten = deCuService.chonUngVien(List.of(id)).getFirst().hoTen();
            cu = cuocBauRepository.timUngVienNoiBo(bauId, id);
        } else {
            if ("ACCOUNT".equals(cuocBau.kieuDeCu())) {
                throw loi(HttpStatus.BAD_REQUEST, "Chỉ cho chọn tài khoản");
            }
            ten = deCuService.sach(request.hoTen(), true);
            dv = deCuService.sach(request.donVi(), true);
            cv = deCuService.sach(request.chucVu(), false);
            if (ten.length() + dv.length() + cv.length() + 6 > 255) {
                throw loi(HttpStatus.BAD_REQUEST, "Thông tin ứng viên quá dài");
            }
            cu = cuocBauRepository.timUngVienNgoai(bauId, ten, dv, cv);
        }
        int ungVienId = cu.isPresent()
                ? cu.get()
                : deCuService.taoUngVien(bauId, id, ten, dv, cv, "CHO_DUYET");
        if (cuocBauRepository.daDeCu(ungVienId, nguoiId)) {
            throw loi(HttpStatus.CONFLICT, "Bạn đã đề cử người này");
        }
        truyVanBauChon.ghiDeCu(ungVienId, nguoiId);
        if (cuocHop.getNguoiChuTri() != null) {
            thongBao.gui(cuocHop,
                            nguoiId,
                            "BAU_CHON_DE_CU_MOI",
                            "Có đề cử ứng viên mới",
                            cuocBau.tieuDe() + " · " + ten,
                            cuocHop.getNguoiChuTri());
        }
        realtime.baoCuocHop(cuocHop, nguoiId);
    }

    /** Ghi quyết định của chủ trì đối với một ứng viên trong đợt đề cử đang mở. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void duyetDeCu(
            int hopId,
            int bauId,
            int ungVienId,
            int nguoiId,
            boolean dongY,
            String lyDo) {
        CuocHop cuocHop = khoaHop(hopId, nguoiId, true);
        if (!"DANG_DE_CU".equals(timCuocBau(hopId, bauId).trangThaiDeCu())) {
            throw loi(HttpStatus.CONFLICT, "Đã đóng đề cử");
        }
        if (!dongY && (lyDo == null || lyDo.isBlank() || lyDo.length() > 500)) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập lý do từ chối (tối đa 500 ký tự)");
        }
        int rows = cuocBauRepository
                .duyetUngVien(
                        dongY ? "DA_DUYET" : "TU_CHOI",
                        dongY ? null : lyDo.strip(),
                        bauId,
                        ungVienId);
        if (rows != 1) {
            throw loi(HttpStatus.CONFLICT, "Đề cử không còn chờ duyệt");
        }
        realtime.baoCuocHop(cuocHop, nguoiId);
    }

    /** Chỉ tạo vòng đầu khi không còn đề cử chờ duyệt và số ứng viên đáp ứng cấu hình. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void chotDeCu(int hopId, int bauId, int nguoiId) {
        CuocHop cuocHop = khoaHop(hopId, nguoiId, true);
        if (!"DANG_DE_CU".equals(timCuocBau(hopId, bauId).trangThaiDeCu())) {
            throw loi(HttpStatus.CONFLICT, "Đã đóng đề cử");
        }
        if (cuocBauRepository.conChoDuyet(bauId)) {
            throw loi(HttpStatus.CONFLICT, "Còn đề cử chưa xử lý");
        }
        List<UngVienVong> ungVien = deCuService.ungVienDaDuyet(bauId);
        List<CauHinhVong> cauHinhCacVong = cuocBauRepository.layCauHinhVong(bauId);
        vongService.kiemTraCauHinhVong(cauHinhCacVong, ungVien.size());
        vongService.taoVong(bauId, null, 1, cauHinhCacVong.getFirst(), ungVien);
        cuocBauRepository.chotDeCu(bauId);
        realtime.baoCuocHop(cuocHop, nguoiId);
    }

    /** Dừng đợt đề cử theo yêu cầu của người điều hành và ghi nhận lý do. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void huyDeCu(int hopId, int bauId, int nguoiId, String lyDo) {
        CuocHop cuocHop = khoaHop(hopId, nguoiId, true);
        if (!"DANG_DE_CU".equals(timCuocBau(hopId, bauId).trangThaiDeCu())) {
            throw loi(HttpStatus.CONFLICT, "Đã đóng đề cử");
        }
        if (lyDo == null || lyDo.isBlank() || lyDo.length() > 500) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập lý do hủy");
        }
        cuocBauRepository.huyDeCu(lyDo.strip(), bauId);
        realtime.baoCuocHop(cuocHop, nguoiId);
    }

    List<CuocBau> layDeCuDangMo(int hopId) {
        return cuocBauRepository.layDeCuDangMo(hopId);
    }

    @Transactional(readOnly = true)
    public List<LuotCanBau> layLuotCanBau(Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        return cuocBauRepository.layLuotCanBau(nguoiDungId);
    }

    /** Tạo cuộc bầu. Nếu mở đề cử thì chờ chốt ứng viên trước khi lập vòng đầu. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Integer tao(
            Integer cuocHopId,
            Integer nguoiDungId,
            String tieuDe,
            List<Integer> ungVienIds,
            List<CauHinhVong> cacVong,
            CauHinhDeCu cauHinhDeCu,
            String cheDoBauChon) {
        CuocHop cuocHop = khoaHop(cuocHopId, nguoiDungId, true);
        if (tieuDe == null || tieuDe.isBlank() || tieuDe.strip().length() > 255) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập tiêu đề cuộc bầu chọn");
        }
        String cheDo = cheDoBauChon == null ? "AN_DANH" : cheDoBauChon;
        if (!QuyTacCheDoBauChon.hopLeKhiTao(cheDo)) {
            throw loi(HttpStatus.BAD_REQUEST, "Chọn hình thức bỏ phiếu công khai hoặc kín");
        }
        boolean moDeCu = cauHinhDeCu != null && cauHinhDeCu.choDeCu();
        List<Nguoi> ungVien;
        if (moDeCu && (ungVienIds == null || ungVienIds.isEmpty())) {
            ungVien = List.<Nguoi>of();
        } else {
            ungVien = deCuService.chonUngVien(ungVienIds);
        }
        if (moDeCu
                && (cauHinhDeCu.gioiHanDeCu() < 1
                        || cauHinhDeCu.gioiHanDeCu() > 20
                        || cauHinhDeCu.kieuDeCu() == null
                        || !List
                                .of("BOTH", "ACCOUNT", "MANUAL")
                                .contains(cauHinhDeCu.kieuDeCu()))) {
            throw loi(HttpStatus.BAD_REQUEST, "Cấu hình đề cử không hợp lệ");
        }
        vongService.kiemTraCauHinhVong(cacVong, moDeCu ? Integer.MAX_VALUE : ungVien.size());
        GeneratedKeyHolder khoa = new GeneratedKeyHolder();
        truyVanBauChon
                .taoCuocBau(cuocHopId,
                        tieuDe.strip(),
                        nguoiDungId,
                        moDeCu,
                        moDeCu ? "DANG_DE_CU" : "DA_CHOT",
                        moDeCu ? cauHinhDeCu.gioiHanDeCu() : 1,
                        moDeCu ? cauHinhDeCu.kieuDeCu() : "BOTH",
                        cheDo,
                        khoa);
        int cuocBauId = Objects.requireNonNull(khoa.getKey()).intValue();
        for (int i = 0; i < cacVong.size(); i++) {
            CauHinhVong cauHinh = cacVong.get(i);
            truyVanBauChon
                    .luuCauHinhVong(cuocBauId,
                            i + 1,
                            cauHinh.soNguoiDuocChon(),
                            "FREE".equals(cauHinh.kieuLuaChon())
                                    ? Math.max(1, cauHinh.soLuaChonMoiPhieu())
                                    : cauHinh.soLuaChonMoiPhieu(),
                            cauHinh.kieuLuaChon());
        }
        for (Nguoi n : ungVien)
            deCuService.taoUngVien(cuocBauId, n.nguoiDungId(), n.hoTen(), "", "", "DA_DUYET");
        if (moDeCu) {
            List<Nguoi> cuTriDeCu = chonNguoiCoMat(cuocHopId, cauHinhDeCu.cuTriIds(), "cử tri đề cử");
            for (Nguoi n : cuTriDeCu) {
                truyVanBauChon.themCuTriDeCu(cuocBauId, n.nguoiDungId());
            }
            thongBao.guiTheoId(
                    cuocHop,
                    nguoiDungId,
                    "BAU_CHON_DE_CU_MO",
                    "Đã mở lượt đề cử",
                    tieuDe.strip()
                            + " · "
                            + cuocHop.getTieuDe()
                            + " · "
                            + QuyTacCheDoBauChon.ten(cheDo)
                            + " · Mời bạn đề cử ứng viên.",
                    layIdCuTriDeCu(cuTriDeCu));
        } else {
            vongService
                    .taoVong(cuocBauId,
                            null,
                            1,
                            cacVong.getFirst(),
                            deCuService.ungVienDaDuyet(cuocBauId));
        }
        realtime.baoCuocHop(cuocHop, nguoiDungId);
        return cuocBauId;
    }

    private boolean laBauPhu(Integer hopId, Vong vong) {
        return vong.vongTruocId() != null
                && vongService.timVong(hopId, vong.vongTruocId()).soVong() == vong.soVong();
    }

    private List<Integer> cuTriBauPhu(Integer hopId, Vong vong) {
        List<Integer> ketQua = new ArrayList<>();
        for (Nguoi nguoi : danhSachCoMat(hopId)) {
            Integer ma = nguoi.nguoiDungId();
            if (!phieuService.coQuyenBoPhieu(vong.vongTruocId(), ma)) {
                continue;
            }
            ketQua.add(ma);
        }
        return Collections.unmodifiableList(ketQua);
    }

    /** Kiểm tra thứ tự vòng, danh sách cử tri và kết quả chốt đề cử trước khi mở. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void mo(Integer cuocHopId, Integer vongId, Integer nguoiDungId, List<Integer> cuTriIds) {
        CuocHop cuocHop = khoaHop(cuocHopId, nguoiDungId, true);
        Vong vong = vongService.timVong(cuocHopId, vongId);
        kiemTraThuTuMoVong(vong, vongId);

        List<Integer> danhSachCuTriTam = new ArrayList<>();
        for (Nguoi nguoi : chonNguoiCoMat(cuocHopId, cuTriIds, "người bỏ phiếu")) {
            danhSachCuTriTam.add(nguoi.nguoiDungId());
        }
        List<Integer> danhSachCuTri = Collections.unmodifiableList(danhSachCuTriTam);
        kiemTraCuTriBauPhu(cuocHopId, vong, danhSachCuTri);

        CuocBau cuocBau = timCuocBau(cuocHopId, vong.cuocBauId());
        kiemTraDeCuTruocKhiMo(cuocBau, danhSachCuTri);

        phieuService.ganCuTri(vongId, danhSachCuTri);
        vongService.capNhatTrangThai(vongId, "DANG_MO");

        String noiDung = cuocBau.tieuDe() + " · " + cuocHop.getTieuDe() + " · Vòng " + vong.soVong()
                + " · " + QuyTacCheDoBauChon.ten(cuocBau.cheDoBauChon());
        thongBao.guiTheoId(cuocHop, nguoiDungId, "BAU_CHON_MO", "Đã mở lượt bầu chọn", noiDung, danhSachCuTri);
        realtime.baoCuocHop(cuocHop, nguoiDungId);
    }

    private void kiemTraThuTuMoVong(Vong vong, Integer vongId) {
        if (!"NHAP".equals(vong.trangThai())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ mở vòng ở trạng thái nháp");
        }

        List<Vong> cacVong = vongService.cacVong(vong.cuocBauId());
        for (Vong vongBau : cacVong) {
            if ("DANG_MO".equals(vongBau.trangThai())) {
                throw loi(HttpStatus.CONFLICT, "Cuộc bầu đã có lượt đang mở");
            }
        }

        KetQuaCuocBau tongHop = vongService.tongHopCuocBau(vong.cuocBauId(), cacVong);
        if (tongHop.loi() == null) {
            // Chỉ lượt cuối của một vòng đang ở trạng thái nháp mới được mở.
            for (KetQuaVong nhomVong : tongHop.cacVong()) {
                if (!"NHAP".equals(nhomVong.trangThai()) || nhomVong.luotIds().isEmpty()) {
                    continue;
                }
                int viTriCuoi = nhomVong.luotIds().size() - 1;
                if (Objects.equals(nhomVong.luotIds().get(viTriCuoi), vongId)) {
                    return;
                }
            }
        }
        throw loi(HttpStatus.CONFLICT, "Lượt bầu không thuộc trình tự hợp lệ");
    }

    /** Bầu phụ giữ toàn bộ cử tri của lượt trước còn có mặt, không bổ sung người mới. */
    private void kiemTraCuTriBauPhu(Integer cuocHopId, Vong vong, List<Integer> danhSachCuTri) {
        if (!laBauPhu(cuocHopId, vong)) {
            return;
        }

        // So sánh theo tập hợp vì thứ tự chọn trên giao diện không ảnh hưởng đến quyền bầu.
        HashSet<Integer> cuTriConCoMat = new HashSet<>(cuTriBauPhu(cuocHopId, vong));
        if (!cuTriConCoMat.equals(new HashSet<>(danhSachCuTri))) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Bầu phụ chỉ sử dụng toàn bộ cử tri của vòng trước còn có mặt. Hãy tải lại danh sách.");
        }
    }

    private void kiemTraDeCuTruocKhiMo(CuocBau cuocBau, List<Integer> danhSachCuTri) {
        if (!"DA_CHOT".equals(cuocBau.trangThaiDeCu())) {
            throw loi(HttpStatus.CONFLICT, "Chưa chốt đề cử");
        }
        if (!cuocBau.choDeCu()) {
            return;
        }
        for (Integer cuTriId : danhSachCuTri) {
            if (!deCuService.laCuTriDeCu(cuocBau.cuocBauId(), cuTriId)) {
                throw loi(HttpStatus.BAD_REQUEST, "Chỉ chọn cử tri đã được chỉ định khi mở đề cử");
            }
        }
    }

    /** Kiểm tra quyền, sự hiện diện và tình trạng đã bỏ phiếu trước khi lưu lựa chọn. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void boPhieu(
            Integer cuocHopId,
            Integer vongId,
            Integer nguoiDungId,
            List<Integer> luaChon) {
        khoaHop(cuocHopId, nguoiDungId, false);
        Vong vong = vongService.timVong(cuocHopId, vongId);
        if (!"DANG_MO".equals(vong.trangThai())) {
            throw loi(HttpStatus.CONFLICT, "Vòng bầu hiện không nhận phiếu");
        }
        if (!phieuService.coQuyenBoPhieu(vongId, nguoiDungId)
                || !coMatTaiCuocHop(cuocHopId, nguoiDungId)) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không có quyền bỏ phiếu ở vòng này");
        }
        if (phieuService.daBoPhieu(vongId, nguoiDungId)) {
            throw loi(HttpStatus.CONFLICT, "Bạn đã gửi phiếu");
        }
        kiemTraLuaChonTrenPhieu(vongId, vong, luaChon);
        CuocBau cuocBau = timCuocBau(cuocHopId, vong.cuocBauId());
        phieuService.luuPhieu(vongId, nguoiDungId, luaChon, cuocBau.cheDoBauChon());
        realtime.baoCuocHop(cuocHopRepository.getReferenceById(cuocHopId), nguoiDungId);
    }

    /** Kiểu FREE vẫn giới hạn lựa chọn trong danh sách ứng viên của vòng và cấm chọn trùng. */
    private void kiemTraLuaChonTrenPhieu(Integer vongId, Vong vong, List<Integer> luaChon) {
        List<Integer> ungVienHopLeTam = new ArrayList<>();
        for (UngVien ungVienHienTai : vongService.ungVien(vongId)) {
            ungVienHopLeTam.add(ungVienHienTai.ungVienId());
        }
        List<Integer> ungVienHopLe = Collections.unmodifiableList(ungVienHopLeTam);
        int canChon = "FREE".equals(vong.kieuLuaChon()) ? ungVienHopLe.size() : vong.soLuaChonMoiPhieu();
        if (luaChon == null
                || !QuyTacPhieuBau.hopLe(vong.kieuLuaChon(), canChon, luaChon.size())
                || new HashSet<>(luaChon).size() != luaChon.size()
                || coMaNull(luaChon)
                || !ungVienHopLe.containsAll(luaChon)) {
            throw loi(HttpStatus.BAD_REQUEST, "Số lựa chọn không hợp lệ hoặc ứng viên bị trùng");
        }
    }

    /** Chốt kết quả hoặc lập lượt phân định cùng số vòng nếu còn suất chưa xác định. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void dong(Integer cuocHopId, Integer vongId, Integer nguoiDungId) {
        CuocHop cuocHop = khoaHop(cuocHopId, nguoiDungId, true);
        Vong vong = vongService.timVong(cuocHopId, vongId);
        if (!"DANG_MO".equals(vong.trangThai())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ đóng vòng đang mở");
        }
        if (phieuService.thongKeVong(vongId).soDaBoPhieu() == 0) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chưa có phiếu. Tiếp tục nhận phiếu hoặc dừng cuộc bầu và ghi lý do.");
        }
        CuocBau cuocBau = timCuocBau(cuocHopId, vong.cuocBauId());
        if ("AN_DANH".equals(cuocBau.cheDoBauChon()) && !phieuService.phieuKinNhatQuan(vongId)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Dữ liệu phiếu kín không nhất quán; không thể công bố kết quả");
        }
        List<UngVien> xepHang = phieuService.xepHang(vongId);
        if (vong.soNguoiDuocChon() < 1 || vong.soNguoiDuocChon() > xepHang.size()) {
            throw loi(HttpStatus.CONFLICT, "Cấu hình số suất không phù hợp với danh sách ứng viên");
        }
        if (!QuyTacKiemPhieuBau.duSoUngVienCoPhieu(xepHang, vong.soNguoiDuocChon())) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Không đủ ứng viên có ít nhất một lượt chọn để lấp số suất. Tiếp tục nhận phiếu hoặc dừng cuộc bầu có lý do.");
        }
        QuyTacKiemPhieuBau.KetQua ketQua = QuyTacKiemPhieuBau.tinh(xepHang, vong.soNguoiDuocChon());
        for (UngVien ungVien : ketQua.ungVien()) {
            phieuService.ghiKetQua(vongId, ungVien, ungVien.ketQua());
        }
        if (ketQua.soSuatConLai() > 0) {
            vongService.capNhatTrangThai(vongId, "CHO_PHAN_DINH");
            int soSuatConLai = ketQua.soSuatConLai();
            vongService.taoVong(
                    vong.cuocBauId(),
                    vongId,
                    vong.soVong(),
                    new CauHinhVong(soSuatConLai, soSuatConLai),
                    layUngVienDongPhieu(ketQua));
        } else {
            vongService.capNhatTrangThai(vongId, "DA_CHOT");
            vongService.chotVongGoc(cuocHopId, vong);
        }
        realtime.baoCuocHop(cuocHop, nguoiDungId);
    }

    /** Dừng cả cuộc bầu chưa hoàn tất; không xóa phiếu hay vòng đã chốt. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void dungChuaHoanTat(
            Integer cuocHopId,
            Integer vongId,
            Integer nguoiDungId,
            String lyDo) {
        CuocHop cuocHop = khoaHop(cuocHopId, nguoiDungId, true);
        Vong vong = vongService.timVong(cuocHopId, vongId);
        if (!List.of("NHAP", "DANG_MO", "CHO_PHAN_DINH").contains(vong.trangThai())) {
            throw loi(HttpStatus.CONFLICT, "Vòng đã hoàn tất hoặc đã dừng");
        }
        if (lyDo == null || lyDo.isBlank() || lyDo.strip().length() > 500) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập lý do dừng cuộc bầu (tối đa 500 ký tự)");
        }
        cuocBauRepository.dungCacVong(lyDo.strip(), vong.cuocBauId());
        thongBao.guiTheoId(
                cuocHop,
                nguoiDungId,
                "BAU_CHON_MO",
                "Cuộc bầu dừng khi chưa hoàn tất",
                cuocHop.getTieuDe() + " · Lý do: " + lyDo.strip(),
                layIdNhanThongBao(cuocHopId));
        realtime.baoCuocHop(cuocHop, nguoiDungId);
    }

    List<VongDangMo> layVongDangMo(Integer cuocHopId) {
        return cuocBauRepository.layVongDangMo(cuocHopId);
    }

    List<VongDangMo> layVongChoPhanDinh(Integer cuocHopId) {
        return cuocBauRepository.layVongChoPhanDinh(cuocHopId);
    }

    List<QuyTacKetThucCuocHopProjection.Luot> layVongCanXuLy(Integer cuocHopId) {
        List<QuyTacKetThucCuocHopProjection.Luot> cacLuot = cuocBauRepository.layVongCanXuLy(cuocHopId);
        return QuyTacKetThucCuocHop.luotCanXuLy(cacLuot);
    }

    /** Khóa cuộc họp trước khi thay đổi dữ liệu bầu. Chỉ thao tác điều hành mới đòi quyền chủ trì. */
    private CuocHop khoaHop(Integer cuocHopId, Integer nguoiDungId, boolean canChuTri) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (canChuTri && !ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ chủ trì được điều hành bầu chọn");
        }
        if (!ThaoTacCuocHop.dangDienRa(cuocHop) || !"DANG_DIEN_RA".equals(cuocHop.getTrangThai())) {
            throw loi(HttpStatus.CONFLICT, "Cần cuộc họp đang diễn ra");
        }
        return cuocHop;
    }

    /** Đối chiếu từng mã đã chọn với danh sách hiện diện và từ chối danh sách trùng. */
    private List<Nguoi> chonNguoiCoMat(Integer cuocHopId, List<Integer> ids, String vaiTro) {
        if (ids == null || ids.isEmpty() || coMaNull(ids)) {
            throw loi(HttpStatus.BAD_REQUEST, "Chọn ít nhất một " + vaiTro);
        }
        HashSet<Integer> idsDaChon = new HashSet<>(ids);
        if (idsDaChon.size() != ids.size()) {
            throw loi(HttpStatus.BAD_REQUEST, "Danh sách " + vaiTro + " có người bị chọn trùng");
        }
        List<Nguoi> daChonTam = new ArrayList<>();
        for (Nguoi nguoi : danhSachCoMat(cuocHopId)) {
            if (!(idsDaChon.contains(nguoi.nguoiDungId()))) {
                continue;
            }
            daChonTam.add(nguoi);
        }
        List<Nguoi> daChon = Collections.unmodifiableList(daChonTam);
        if (daChon.size() != idsDaChon.size()) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Chỉ chọn " + vaiTro + " trong số thành viên đang có mặt");
        }
        return daChon;
    }

    private List<Nguoi> danhSachCoMat(Integer cuocHopId) {
        return thanhVienCoMat(
                thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId));
    }

    /** Giữ nguyên thứ tự danh sách khi chuyển thành thông tin chọn cử tri. */
    private List<Nguoi> thanhVienCoMat(List<ThanhVienCuocHop> danhSachThanhVien) {
        List<Nguoi> danhSachCoMat = new ArrayList<>();
        for (ThanhVienCuocHop thanhVien : danhSachThanhVien) {
            if (!coMat(thanhVien)) {
                continue;
            }
            Integer nguoiDungId = thanhVien.getId().getNguoiDungId();
            String hoTen = thanhVien.getNguoiDung().getHoTen();
            danhSachCoMat.add(new Nguoi(nguoiDungId, hoTen));
        }
        return List.copyOf(danhSachCoMat);
    }

    /** Người đã rời phòng vẫn có lịch sử điểm danh nhưng không còn trong danh sách cử tri hiện diện. */
    private boolean coMat(ThanhVienCuocHop thanhVien) {
        if (!"CO_MAT".equals(thanhVien.getTrangThaiThamDu())) {
            return false;
        }
        if (thanhVien.getThoiGianRoiCuocHop() != null) {
            return false;
        }
        return NguoiDungHienTaiService.dangHoatDong(thanhVien.getNguoiDung());
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }

    private boolean coCuocBauDuocDeCu(
            List<CuocBau> danhSachBau, Integer nguoiDungId, Integer cuocHopId) {
        for (CuocBau cuocBau : danhSachBau) {
            if (duocDeCu(cuocBau, nguoiDungId, cuocHopId)) {
                return true;
            }
        }
        return false;
    }

    private int timSoVongCuoi(List<Vong> cacVong) {
        int lonNhat = 0;
        boolean daCoVong = false;
        for (Vong vong : cacVong) {
            if (!daCoVong || vong.soVong() > lonNhat) {
                lonNhat = vong.soVong();
                daCoVong = true;
            }
        }
        return lonNhat;
    }

    private boolean laVongPhanDinh(List<Vong> cacVong, Vong vong) {
        for (Vong mucVong : cacVong) {
            if (Objects.equals(mucVong.vongBauId(), vong.vongTruocId())
                    && mucVong.soVong() == vong.soVong()) {
                return true;
            }
        }
        return false;
    }

    private boolean coMatTaiCuocHop(int hopId, int nguoiId) {
        for (Nguoi nguoi : danhSachCoMat(hopId)) {
            if (Objects.equals(nguoi.nguoiDungId(), nguoiId)) {
                return true;
            }
        }
        return false;
    }

    private List<Integer> layIdCuTriDeCu(List<Nguoi> cuTriDeCu) {
        List<Integer> ketQua = new ArrayList<>();
        for (Nguoi nguoi : cuTriDeCu) {
            Integer ma = nguoi.nguoiDungId();
            ketQua.add(ma);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private boolean coMaNull(List<Integer> luaChon) {
        for (Integer ma : luaChon) {
            if (ma == null) {
                return true;
            }
        }
        return false;
    }

    private List<UngVienVong> layUngVienDongPhieu(QuyTacKiemPhieuBau.KetQua ketQua) {
        List<UngVienVong> danhSachKetQua = new ArrayList<>();
        for (UngVien ungVien : ketQua.ungVien()) {
            if (!"DONG_PHIEU".equals(ungVien.ketQua())) {
                continue;
            }
            UngVienVong ungVienVong = new UngVienVong(ungVien.ungVienId(), ungVien.hoTen());
            danhSachKetQua.add(ungVienVong);
        }
        return Collections.unmodifiableList(danhSachKetQua);
    }

    private List<Integer> layIdNhanThongBao(Integer cuocHopId) {
        List<Integer> ketQua = new ArrayList<>();
        for (ThanhVienCuocHop thanhVien :
                thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId)) {
            if ("DA_HUY".equals(thanhVien.getTrangThaiMoi())
                    || "TU_CHOI".equals(thanhVien.getTrangThaiMoi())) {
                continue;
            }
            Integer ma = thanhVien.getId().getNguoiDungId();
            ketQua.add(ma);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
