package com.example.demo.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.DongHoSoCuocHopRequests.YeuCau;
import com.example.demo.dto.response.DongHoSoCuocHopResponses.DieuKien;
import com.example.demo.dto.response.DongHoSoCuocHopResponses.Moc;
import com.example.demo.dto.response.DongHoSoCuocHopResponses.TrangThaiHoSo;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.LichSuPheDuyet;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.repository.*;

import lombok.RequiredArgsConstructor;

/** Đóng hồ sơ tài liệu, không đổi trạng thái kết thúc của phiên họp. */
@Service
@RequiredArgsConstructor
public class DongHoSoCuocHopService {
    static final String DONG = "DONG_HO_SO", MO = "MO_LAI_HO_SO";
    private final CuocHopRepository hops;
    private final BienBanCuocHopRepository bienBan;
    private final KetLuanCuocHopRepository ketLuan;
    private final BieuQuyetRepository bieuQuyet;
    private final BauChonService bauChon;
    private final LichSuPheDuyetRepository lichSu;
    private final LichSuPheDuyetService ghiLichSu;
    private final NguoiDungHienTaiService nguoiDung;
    private final PhanCongXuLyKeHoachService phanCong;
    private final ThongBaoService thongBao;
    private final CapNhatHoSoRealtime realtime;

    private record VanBan(Integer id, int phien, String trangThai, boolean hieuLuc) {
    }

    private record KiemTra(
            List<DieuKien> dk,
            String dauVet,
            List<LichSuPheDuyet> moc,
            String trangThai,
            String phien) {
        boolean duDieuKien() {
            for (DieuKien dieuKien : dk) {
                if (!(dieuKien.dat())) {
                    return false;
                }
            }
            return true;
        }
    }

    private static VanBan vanBan(
            Integer id,
            String trangThai,
            String tieuDe,
            String noiDung,
            String ls) {
        if (!"DA_PHAT_HANH".equals(trangThai)) {
            return new VanBan(id, 0, trangThai, false);
        }
        LichSuVanBanPhatHanh.HieuLuc hl = LichSuVanBanPhatHanh.xem(tieuDe, noiDung, ls);
        return new VanBan(id, hl.phienBan(), hl.trangThai(), "HIEN_HANH".equals(hl.trangThai()));
    }

    private static VanBan chuaCo() {
        return new VanBan(null, 0, "CHUA_SOAN", false);
    }

    static String trangThai(boolean dat, String hanhDongCuoi, String dauVetCu, String dauVetMoi) {
        if (DONG.equals(hanhDongCuoi)) {
            return dat && Objects.equals(dauVetCu, dauVetMoi) ? "DA_DONG" : "CAN_DONG_LAI";
        }
        return dat ? "SAN_SANG_DONG" : "DANG_HOAN_THIEN";
    }

    private KiemTra kiemTra(CuocHop cuocHop) {
        int id = cuocHop.getCuocHopId();
        VanBan bb = layThongTinBienBan(id);
        VanBan kl = layThongTinKetLuan(id);
        boolean ketThuc = "DA_KET_THUC".equals(cuocHop.getTrangThai());
        boolean bqDaDong = bieuQuyet
                .findByCuocHop_CuocHopIdAndTrangThaiOrderByBieuQuyetIdAsc(id, "DANG_MO")
                .isEmpty();
        boolean bcDaChot = bauChon.layVongCanXuLy(id).isEmpty()
                && bauChon.layDeCuDangMo(id).isEmpty();
        boolean dangCho = bienBan.findByCuocHop_CuocHopId(id)
                .map(b -> DuyetSauPhatHanhService.dangCho(b.getXuLySauPhatHanh())).orElse(false)
                || ketLuan.findByCuocHop_CuocHopId(id)
                .map(k -> DuyetSauPhatHanhService.dangCho(k.getXuLySauPhatHanh())).orElse(false);
        List<DieuKien> dk = List
                .of(
                        new DieuKien(
                                "HOP",
                                "Cuộc họp đã kết thúc",
                                ketThuc,
                                ketThuc ? "Đã kết thúc" : "Chưa kết thúc"),
                        new DieuKien(
                                "BB",
                                "Biên bản đã phát hành và còn hiệu lực",
                                bb.hieuLuc(),
                                bb.hieuLuc() ? "Bản " + bb.phien() : bb.trangThai()),
                        new DieuKien(
                                "KL",
                                "Kết luận đã phát hành và còn hiệu lực",
                                kl.hieuLuc(),
                                kl.hieuLuc() ? "Bản " + kl.phien() : kl.trangThai()),
                        new DieuKien("DIEU_CHINH", "Không còn yêu cầu điều chỉnh đang chờ", !dangCho,
                                dangCho ? "Cần hoàn tất yêu cầu điều chỉnh" : "Đã kiểm tra"),
                        new DieuKien(
                                "BQ",
                                "Không còn biểu quyết đang mở",
                                bqDaDong,
                                bqDaDong ? "Đã kiểm tra" : "Còn biểu quyết đang mở"),
                        new DieuKien(
                                "BC",
                                "Không còn lượt bầu hoặc đề cử cần xử lý",
                                bcDaChot,
                                bcDaChot ? "Đã kiểm tra" : "Còn lượt bầu hoặc đề cử chưa xử lý"));
        // Gắn mốc đóng với đúng hai văn bản, kể cả trường hợp thay đổi phiên bản mà vẫn còn hiệu lực.
        String dauVet = "BB=" + bb.id() + ":" + bb.phien() + ";KL=" + kl.id() + ":" + kl.phien();
        List<LichSuPheDuyet> moc = layMocPheDuyet(id);
        LichSuPheDuyet cuoi = moc.isEmpty() ? null : moc.getFirst();
        String tt =
                trangThai(
                        duDieuKien(dk),
                        cuoi == null ? null : cuoi.getHanhDong(),
                        cuoi == null ? null : cuoi.getYKien(),
                        dauVet);
        return new KiemTra(
                dk,
                dauVet,
                moc,
                tt,
                dauVet + ";MOC=" + (cuoi == null ? 0 : cuoi.getLichSuPheDuyetId()));
    }

    @Transactional(readOnly = true)
    public TrangThaiHoSo xem(int id, int nd) {
        nguoiDung.layTaiKhoanHoatDong(nd);
        CuocHop hop = hops
                .findById(id)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        boolean chuTri = ThaoTacCuocHop.laNguoiChuTri(hop, nd);
        boolean thuKy = phanCong.laThuKyDuocBanGiaoHoSo(hop, nd) || phanCong.laThuKyToChuc(hop, nd);
        if (!chuTri
                && !thuKy
                && !hops
                        .coQuyenDocVanBanDaPhatHanh(id,
                                nd,
                                LoaiYeuCau.KE_HOACH_CUOC_HOP,
                                TrangThai.DA_DUYET)) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không có quyền xem hồ sơ");
        }
        KiemTra k = kiemTra(hop);
        // Người chỉ có quyền đọc không nhận trạng thái bản nháp hoặc ghi chú nội bộ.
        List<Moc> moc = chuTri || thuKy ? chuyenDanhSachMoc(k) : List.<Moc>of();
        return new TrangThaiHoSo(
                k.trangThai(),
                chuTri && k.duDieuKien() && !"DA_DONG".equals(k.trangThai()),
                chuTri && "DA_DONG".equals(k.trangThai()),
                chuTri ? k.phien() : null,
                chuTri || thuKy ? k.dk() : List.of(),
                moc);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void xuLy(int id, int nd, String thaoTac, YeuCau yc) {
        nguoiDung.layTaiKhoanHoatDong(nd);
        CuocHop hop = hops
                .findByIdForUpdate(id)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!ThaoTacCuocHop.laNguoiChuTri(hop, nd)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ chủ trì được đóng hoặc mở lại hồ sơ");
        }
        KiemTra k = kiemTra(hop);
        if (yc == null || !Objects.equals(yc.phienKiemTra(), k.phien())) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Hồ sơ đã thay đổi. Hãy tải lại và kiểm tra các điều kiện.");
        }
        boolean dong = "dong".equals(thaoTac);
        if (!dong && !"mo-lai".equals(thaoTac)) {
            throw loi(HttpStatus.BAD_REQUEST, "Thao tác không hợp lệ");
        }
        if (dong && (!k.duDieuKien() || "DA_DONG".equals(k.trangThai()))) {
            throw loi(HttpStatus.CONFLICT, "Hồ sơ chưa đủ điều kiện hoặc đã đóng");
        }
        if (!dong && !"DA_DONG".equals(k.trangThai())) {
            throw loi(HttpStatus.CONFLICT, "Hồ sơ không ở trạng thái đã đóng");
        }
        String lyDo = yc.lyDo() == null ? "" : yc.lyDo().strip();
        if (!dong && (lyDo.isBlank() || lyDo.length() > 1000)) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập lý do mở lại (tối đa 1000 ký tự)");
        }
        ghiLichSu
                .ghiNhan(id,
                        null,
                        null,
                        nd,
                        "CUOC_HOP",
                        dong ? DONG : MO,
                        dong ? k.dauVet() : lyDo);
        List<Integer> ids = layIdDuocDocVanBan(hop, id);
        thongBao
                .guiTheoId(hop,
                        nd,
                        dong ? "HO_SO_DA_DONG" : "HO_SO_MO_LAI",
                        dong ? "Hồ sơ cuộc họp đã hoàn tất" : "Hồ sơ cuộc họp được mở lại",
                        hop.getTieuDe() + (dong
                                ? " · Hai văn bản hiện hành đã được xác nhận."
                                : " · Chủ trì sẽ rà soát lại hồ sơ."),
                        ids);
        realtime.baoCuocHop(hop, nd);
    }

    private static ResponseStatusException loi(HttpStatus tt, String msg) {
        return new ResponseStatusException(tt, msg);
    }

    private VanBan layThongTinBienBan(int id) {
        BienBanCuocHop bienBanCuocHop = bienBan.findByCuocHop_CuocHopId(id).orElse(null);
        if (bienBanCuocHop == null) {
            return DongHoSoCuocHopService.chuaCo();
        }
        return vanBan(
                bienBanCuocHop.getBienBanId(),
                bienBanCuocHop.getTrangThai(),
                bienBanCuocHop.getTieuDe(),
                bienBanCuocHop.getNoiDungChinhThuc(),
                bienBanCuocHop.getLichSuSauPhatHanh());
    }

    private VanBan layThongTinKetLuan(int id) {
        KetLuanCuocHop ketLuanCuocHop = ketLuan.findByCuocHop_CuocHopId(id).orElse(null);
        if (ketLuanCuocHop == null) {
            return DongHoSoCuocHopService.chuaCo();
        }
        return vanBan(
                ketLuanCuocHop.getKetLuanId(),
                ketLuanCuocHop.getTrangThai(),
                ketLuanCuocHop.getTieuDe(),
                ketLuanCuocHop.getNoiDung(),
                ketLuanCuocHop.getLichSuSauPhatHanh());
    }

    private List<LichSuPheDuyet> layMocPheDuyet(int id) {
        List<LichSuPheDuyet> daSapXep = new ArrayList<>();
        for (LichSuPheDuyet lichSuPheDuyet : lichSu.findByCuocHop_CuocHopId(id)) {
            if (!"CUOC_HOP".equals(lichSuPheDuyet.getLoaiPheDuyet())
                    || !DONG.equals(lichSuPheDuyet.getHanhDong())
                            && !MO.equals(lichSuPheDuyet.getHanhDong())) {
                continue;
            }
            daSapXep.add(lichSuPheDuyet);
        }
        daSapXep.sort(Comparator.comparing(LichSuPheDuyet::getLichSuPheDuyetId).reversed());
        return Collections.unmodifiableList(daSapXep);
    }

    private boolean duDieuKien(List<DieuKien> dk) {
        for (DieuKien dieuKien : dk) {
            if (!dieuKien.dat()) {
                return false;
            }
        }
        return true;
    }

    private List<Moc> chuyenDanhSachMoc(KiemTra k) {
        List<Moc> ketQua = new ArrayList<>();
        for (LichSuPheDuyet lichSuPheDuyet : k.moc()) {
            Moc moc =
                    new Moc(
                            lichSuPheDuyet.getLichSuPheDuyetId(),
                            lichSuPheDuyet.getHanhDong(),
                            lichSuPheDuyet.getNguoiPheDuyet() == null
                                    ? null
                                    : lichSuPheDuyet.getNguoiPheDuyet().getHoTen(),
                            lichSuPheDuyet.getThoiGianPheDuyet(),
                            lichSuPheDuyet.getYKien());
            ketQua.add(moc);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<Integer> layIdDuocDocVanBan(CuocHop hop, int id) {
        List<Integer> ketQua = new ArrayList<>();
        for (NguoiDung nguoiDung : realtime.nguoiDocVanBan(hop)) {
            if (nguoiDung == null) {
                continue;
            }
            Integer ma = nguoiDung.getNguoiDungId();
            if (!hops.coQuyenDocVanBanDaPhatHanh(
                    id, ma, LoaiYeuCau.KE_HOACH_CUOC_HOP, TrangThai.DA_DUYET)) {
                continue;
            }
            if (phanCong.duocXemCaHai(hop, ma)) ketQua.add(ma);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
