package com.example.demo.service;

import com.example.demo.dto.response.DieuKienBatDauResponses.TongHopThamDu;
import com.example.demo.dto.response.DieuKienBatDauResponses.BaoCao;
import com.example.demo.dto.response.DieuKienBatDauResponses.ThieuBatBuoc;
import com.example.demo.dto.response.DieuKienBatDauResponses.DieuKien;
import com.example.demo.dto.response.DieuKienBatDauResponses.NguoiThamDu;
import com.example.demo.dto.response.DieuKienBatDauResponses.NguoiDieuHanh;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.LanGiamTyLeThamDu;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.KhachMoiCuocHopRepository;

import lombok.RequiredArgsConstructor;

/**
 * Điều kiện mở cuộc họp, dùng chung cho báo cáo chuẩn bị và kiểm tra khi bắt
 * đầu.
 */
@Service
@RequiredArgsConstructor
public class DieuKienBatDauService {
    private final ThanhVienCuocHopRepository thanhVienRepository;
    private final PhanCongXuLyKeHoachService phanCong;
    private final KhachMoiCuocHopRepository khachRepository;
    private final com.example.demo.repository.LichSuPheDuyetRepository lichSuRepository;

    // Chỉ bật bằng cấu hình server trên môi trường dữ liệu kiểm thử; không nhận cờ
    // demo từ client.
    @org.springframework.beans.factory.annotation.Value("${emeeting.demo.enabled:false}")
    private boolean cheDoDemo;
    private static final String TIEN_TO_DEMO = "[DEMO] ";

    NguoiDung thuKyToChuc(CuocHop hop) {
        var lanTrinh = phanCong.layLanTrinhMoiNhat(hop.getCuocHopId());
        return lanTrinh != null && lanTrinh.getThuKyBanGiao() != null
                ? lanTrinh.getThuKyBanGiao()
                : phanCong.layThuKyBanDau(hop.getCuocHopId());
    }

    static LocalDateTime mocMoDiemDanh(LichHop lich) {
        return lich == null || lich.getThoiGianBatDau() == null
                ? null
                : lich.getThoiGianBatDau().minusMinutes(30);
    }

    static boolean trongGioDiemDanh(LichHop lich, LocalDateTime now) {
        var moc = mocMoDiemDanh(lich);
        return moc != null && !now.isBefore(moc);
    }

    static boolean trongGioDiemDanhTruocHop(LichHop lich, LocalDateTime now) {
        return trongGioDiemDanh(lich, now)
                && (lich.getThoiGianKetThuc() == null || now.isBefore(lich.getThoiGianKetThuc()));
    }

    static boolean daCoMat(ThanhVienCuocHop tv, LichHop lich, LocalDateTime now) {
        if (lich == null
                || tv == null
                || !"CO_MAT".equals(tv.getTrangThaiThamDu())
                || tv.getThoiGianRoiCuocHop() != null)
            return false;
        var doiChieu = tv.getThoiGianDoiChieuDiemDanh();
        return diemDanhHopLe(lich, doiChieu, now);
    }

    static boolean diemDanhHopLe(LichHop lich, LocalDateTime moc, LocalDateTime now) {
        return lich != null
                && moc != null
                && !moc.isAfter(now)
                && trongGioDiemDanh(lich, moc)
                && (lich.getThoiGianXacNhan() == null || !moc.isBefore(lich.getThoiGianXacNhan()));
    }

    static boolean datTyLe(int coMat, int tong, int nguong) {
        return nguong == 0
                || (tong > 0
                        && (long) coMat * 100 >= (long) tong * nguong);
    }

    static boolean laLoiMoiThanhVien(ThanhVienCuocHop tv) {
        return tv != null
                && "THAM_DU".equals(tv.getVaiTroTaiCuocHop())
                && !"DA_HUY".equals(tv.getTrangThaiMoi());
    }

    boolean laNguoiDieuHanh(CuocHop hop, Integer id) {
        var thuKy = thuKyToChuc(hop);
        return ThaoTacCuocHop.laNguoiChuTri(hop, id)
                || (thuKy != null && Objects.equals(thuKy.getNguoiDungId(), id));
    }

    BaoCao baoCao(CuocHop hop, Integer nguoiDungId, LocalDateTime now) {
        var lich = ThaoTacCuocHop.lichHienHanh(hop);
        boolean trongHoacSauHop = ThaoTacCuocHop.dangDienRa(hop)
                || "DA_KET_THUC".equals(hop.getTrangThai());
        boolean dangChuanBi = ThaoTacCuocHop.coTheLapLich(hop);
        boolean lichHopLe = ThaoTacCuocHop.coLichDaXacNhan(hop)
                && lich.getThoiGianBatDau() != null
                && lich.getThoiGianKetThuc() != null
                && lich.getThoiGianKetThuc().isAfter(lich.getThoiGianBatDau());
        boolean quaGio = lichHopLe && !now.isBefore(lich.getThoiGianKetThuc());
        boolean denGio = lichHopLe && trongGioDiemDanh(lich, now) && !quaGio;
        List<String> canXuLy = new ArrayList<>();
        List<String> canhBao = new ArrayList<>();
        List<DieuKien> dieuKien = new ArrayList<>();
        themDieuKien(
                dieuKien,
                canXuLy,
                "KE_HOACH",
                "Kế hoạch đã duyệt và được bàn giao",
                dangChuanBi,
                "Cuộc họp chưa ở bước tổ chức hoặc đã bắt đầu.");
        themDieuKien(
                dieuKien,
                canXuLy,
                "LICH",
                "Có lịch hợp lệ",
                lichHopLe,
                "Cần lịch đã xác nhận, hợp lệ và không có yêu cầu dời lịch đang chờ.");
        boolean batDauSom = lichHopLe && !trongHoacSauHop && now.isBefore(lich.getThoiGianBatDau());
        if (lichHopLe && !trongHoacSauHop) {
            boolean moSom = trongGioDiemDanh(lich, now);
            // Bắt đầu sớm trong cửa sổ điểm danh 30 phút, không đổi lịch đã duyệt.
            // Demo có thể bắt đầu sớm hơn nữa với lý do, nhưng không hồi sinh lịch đã hết
            // hạn.
            boolean khoaGio = quaGio || !cheDoDemo;
            themDieuKien(
                    dieuKien,
                    khoaGio ? canXuLy : canhBao,
                    "GIO_HOP",
                    "Khung giờ tổ chức còn hiệu lực",
                    moSom && !quaGio,
                    quaGio
                            ? "Lịch đã hết giờ. Cần dời lịch trước khi tổ chức."
                            : cheDoDemo
                                    ? "Chưa mở điểm danh; chế độ demo cho phép bắt đầu sớm với lý do."
                                    : "Chỉ bắt đầu từ 30 phút trước giờ họp.",
                    khoaGio);
            if (batDauSom && moSom)
                canhBao
                        .add(
                                "Có thể bắt đầu sớm trong 30 phút trước giờ họp; giờ thực tế sẽ được ghi nhận riêng.");
            if ("TRUC_TIEP".equals(hop.getLoaiHinh())) {
                boolean phongSanSang = lich.getPhongHop() != null
                        && "SAN_SANG".equals(lich.getPhongHop().getTrangThai());
                themDieuKien(
                        dieuKien,
                        canXuLy,
                        "PHONG",
                        "Phòng họp sẵn sàng",
                        phongSanSang,
                        "Phòng họp chưa sẵn sàng. Dời lịch hoặc đổi phòng trước khi tổ chức.");
            }
        }
        if (dangChuanBi && lich != null) {
            var yc = phanCong.layLanTrinhMoiNhat(hop.getCuocHopId());
            boolean choHuy = QuyTacDeNghiHuyCuocHop.dangCho(lichSuRepository, hop, lich, yc);
            themDieuKien(
                    dieuKien,
                    canXuLy,
                    "DE_NGHI_HUY",
                    "Không có đề nghị hủy đang chờ",
                    !choHuy,
                    "Đề nghị hủy đang chờ quyết định. Cần xử lý hoặc rút đề nghị trước khi bắt đầu.");
        }
        var thanhVien = thanhVienRepository
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(hop.getCuocHopId());
        NguoiDung chuTri = hop.getNguoiChuTri();
        NguoiDung thuKy = thuKyToChuc(hop);
        var nguoiDieuHanh = List
                .of(
                        muc(chuTri, "Chủ trì", thanhVien, lich, now, trongHoacSauHop),
                        muc(thuKy, "Thư ký tổ chức", thanhVien, lich, now, trongHoacSauHop));
        // Phân công và quyền tổ chức là bắt buộc; có mặt là kiểm tra nghiệp vụ có thể
        // xác nhận ngoại lệ.
        boolean banGiao = thuKy != null && phanCong.laThuKyToChuc(hop, thuKy.getNguoiDungId());
        boolean khacNguoi = chuTri != null
                && thuKy != null
                && !Objects.equals(chuTri.getNguoiDungId(), thuKy.getNguoiDungId());
        boolean phanCongHopLe = banGiao
                && khacNguoi
                && nguoiDieuHanh.stream().allMatch(NguoiDieuHanh::hoatDong);
        themDieuKien(
                dieuKien,
                canXuLy,
                "PHAN_CONG",
                "Chủ trì và thư ký được phân công hợp lệ",
                phanCongHopLe,
                "Cần chủ trì và thư ký tổ chức khác nhau, đang hoạt động và thư ký đã được bàn giao.");
        for (int i = 0; i < nguoiDieuHanh.size(); i++) {
            var muc = nguoiDieuHanh.get(i);
            themDieuKien(
                    dieuKien,
                    canhBao,
                    i == 0 ? "CHU_TRI" : "THU_KY",
                    muc.vaiTro() + " có mặt",
                    muc.hoatDong() && muc.daCoMat(),
                    muc.vaiTro() + " chưa được thư ký xác nhận có mặt.",
                    false);
        }
        boolean laChuTri = chuTri != null && Objects.equals(chuTri.getNguoiDungId(), nguoiDungId);
        boolean laThuKy = thuKy != null
                && Objects.equals(thuKy.getNguoiDungId(), nguoiDungId)
                && phanCong.laThuKyToChuc(hop, nguoiDungId);
        boolean actorHopLe = laChuTri || laThuKy;
        boolean duocDiemDanh = dangChuanBi && denGio && laThuKy;
        var ds = new ArrayList<NguoiThamDu>();
        var ids = new java.util.HashSet<Integer>();
        for (var m : nguoiDieuHanh) {
            if (m.nguoiDungId() != null && ids.add(m.nguoiDungId())) {
                ds
                        .add(
                                new NguoiThamDu(
                                        m.nguoiDungId(),
                                        false,
                                        m.hoTen(),
                                        m.vaiTro(),
                                        "PHAN_CONG",
                                        m.hoatDong(),
                                        m.daCoMat(),
                                        "BAT_BUOC",
                                        m.hoatDong()));
            }
        }
        for (var tv : thanhVien) {
            if (!laLoiMoiThanhVien(tv) || !ids.add(tv.getId().getNguoiDungId()))
                continue;
            var nd = tv.getNguoiDung();
            boolean hoatDong = nd != null && NguoiDungHienTaiService.dangHoatDong(nd);
            ds
                    .add(
                            new NguoiThamDu(
                                    tv.getId().getNguoiDungId(),
                                    false,
                                    nd == null ? "Thành viên" : nd.getHoTen(),
                                    "Thành viên",
                                    tv.getTrangThaiMoi(),
                                    hoatDong,
                                    hoatDong
                                            && !"TU_CHOI".equals(tv.getTrangThaiMoi())
                                            && coMatTheoGiaiDoan(tv, lich, now, trongHoacSauHop),
                                    QuyTacLoiMoiHop.loaiThamDu(hop, tv),
                                    hoatDong && !"TU_CHOI".equals(tv.getTrangThaiMoi())));
        }
        for (var khach : khachRepository
                .findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(
                        hop.getCuocHopId())) {
            if ("DA_HUY".equals(khach.getTrangThaiMoi()))
                continue;
            ds
                    .add(
                            new NguoiThamDu(
                                    khach.getKhachMoiCuocHopId(),
                                    true,
                                    khach.getKhachMoi().getHoTen(),
                                    "Khách ngoài",
                                    khach.getTrangThaiMoi(),
                                    true,
                                    !"TU_CHOI".equals(khach.getTrangThaiMoi())
                                            && "CO_MAT".equals(khach.getTrangThaiThamDu())
                                            && (trongHoacSauHop
                                                    || diemDanhHopLe(
                                                            lich,
                                                            khach.getThoiGianDiemDanh(),
                                                            now)),
                                    khach.getLoaiKhach(),
                                    !"TU_CHOI".equals(khach.getTrangThaiMoi())));
        }
        int tong = ds.size(),
                coMat = (int) ds
                        .stream()
                        .filter(NguoiThamDu::daCoMat)
                        .count();
        int nguong = hop.getTyLeThamDuToiThieu();

        // Khách chỉ tính ngưỡng khi được mời bắt buộc.
        var tinhTyLe = ds
                .stream()
                .filter(
                        m -> m.khachNgoai()
                                ? "BAT_BUOC".equals(m.loaiThamDu())
                                : !QuyTacLoiMoiHop.NAM_THONG_TIN
                                        .equals(m.loaiThamDu()))
                .toList();
        int tongTinhTyLe = tinhTyLe.size(),
                coMatTinhTyLe = (int) tinhTyLe
                        .stream()
                        .filter(NguoiThamDu::daCoMat)
                        .count();

        // Người bắt buộc vẫn được báo riêng; chỉ người có thẩm quyền mới xác nhận bắt
        // đầu khi thiếu.
        var thieuBatBuoc = new java.util.LinkedHashMap<Integer, ThieuBatBuoc>();
        for (var m : ds) {
            if (!m.khachNgoai()
                    && !"PHAN_CONG".equals(m.trangThaiMoi())
                    && QuyTacLoiMoiHop.BAT_BUOC.equals(m.loaiThamDu())
                    && !m.daCoMat()) {
                thieuBatBuoc.put(m.id(), new ThieuBatBuoc(m.id(), m.hoTen(), m.trangThaiMoi()));
            }
        }
        // Người bắt buộc trong đề xuất gốc vẫn xuất hiện trong cảnh báo nếu chưa mời
        // hoặc đã thu hồi.
        // Dòng mô tả phòng ban và hồ sơ cũ không có ID không suy diễn thành một cá
        // nhân.
        if (!trongHoacSauHop && hop.getDeXuat() != null) {
            var deXuat = hop.getDeXuat();
            var batBuocIds = deXuat.idsThanhPhan("BAT_BUOC");
            var tt = deXuat.getThongTinBoSung();
            String[] ten = tt == null || tt.getThanhPhanBatBuoc() == null
                    ? new String[0]
                    : tt.getThanhPhanBatBuoc().split("\\R");
            for (int i = 0; i < batBuocIds.size(); i++) {
                Integer id = batBuocIds.get(i);
                if (id == null || thieuBatBuoc.containsKey(id))
                    continue;
                var m = ds
                        .stream()
                        .filter(x -> !x.khachNgoai() && id.equals(x.id()))
                        .findFirst()
                        .orElse(null);
                if (m != null && m.daCoMat())
                    continue;
                var tv = thanhVien
                        .stream()
                        .filter(x -> id.equals(x.getId().getNguoiDungId()))
                        .findFirst()
                        .orElse(null);
                String hoTen = m != null
                        ? m.hoTen()
                        : tv != null && tv.getNguoiDung() != null
                                ? tv.getNguoiDung().getHoTen()
                                : i < ten.length ? ten[i] : "Người tham dự (ID " + id + ")";
                String trangThai = m != null
                        ? m.trangThaiMoi()
                        : tv != null && "DA_HUY".equals(tv.getTrangThaiMoi())
                                ? "DA_HUY"
                                : "CHUA_MOI";
                thieuBatBuoc.put(id, new ThieuBatBuoc(id, hoTen, trangThai));
            }
        }
        for (var m : ds) {
            if (m.khachNgoai() && "BAT_BUOC".equals(m.loaiThamDu()) && !m.daCoMat())
                thieuBatBuoc
                        .put(
                                -m.id(),
                                new ThieuBatBuoc(
                                        -m.id(),
                                        "Khách · " + m.hoTen(),
                                        m.trangThaiMoi()));
        }
        String lyDoBatBuoc = "Còn " + thieuBatBuoc.size()
                + " người bắt buộc chưa có mặt. Kiểm tra lời mời hoặc dời lịch.";
        themDieuKien(
                dieuKien,
                canhBao,
                "BAT_BUOC",
                "Thành phần bắt buộc có mặt",
                thieuBatBuoc.isEmpty(),
                lyDoBatBuoc,
                false);
        boolean dat = datTyLe(coMatTinhTyLe, tongTinhTyLe, nguong);
        themDieuKien(
                dieuKien,
                canhBao,
                "TY_LE",
                "Đạt tỷ lệ tham dự tối thiểu",
                dat,
                "Chưa đạt tỷ lệ tối thiểu " + nguong + "%.",
                false);
        List<String> canXacNhan = dieuKien
                .stream()
                .filter(m -> !m.dat() && !m.batBuoc())
                .map(DieuKien::chiTiet)
                .toList();
        boolean ngoaiLe = actorHopLe
                && !canXacNhan.isEmpty()
                && canXuLy.isEmpty()
                && (laChuTri || cheDoDemo && laThuKy);
        return new BaoCao(
                actorHopLe && canXuLy.isEmpty() && canXacNhan.isEmpty(),
                duocDiemDanh,
                lichHopLe ? mocMoDiemDanh(lich) : null,
                lichHopLe ? lich.getThoiGianBatDau() : null,
                lichHopLe ? lich.getThoiGianKetThuc() : null,
                nguoiDieuHanh,
                List.copyOf(canXuLy),
                List.copyOf(canhBao),
                List.copyOf(ds),
                tong,
                coMat,
                tongTinhTyLe,
                coMatTinhTyLe,
                nguong,
                dat,
                ngoaiLe,
                List.copyOf(hop.getLichSuGiamTyLeThamDu()),
                List.copyOf(dieuKien),
                List.copyOf(thieuBatBuoc.values()),
                cheDoDemo,
                batDauSom,
                List.copyOf(canXacNhan),
                1000 - (cheDoDemo ? TIEN_TO_DEMO.length() : 0),
                hop.getThoiGianBatDauThucTe());
    }

    private static void themDieuKien(
            List<DieuKien> ds,
            List<String> loi,
            String ma,
            String ten,
            boolean dat,
            String lyDo) {
        themDieuKien(ds, loi, ma, ten, dat, lyDo, true);
    }

    private static void themDieuKien(
            List<DieuKien> ds,
            List<String> loi,
            String ma,
            String ten,
            boolean dat,
            String lyDo,
            boolean batBuoc) {
        ds.add(new DieuKien(ma, ten, dat, dat ? null : lyDo, batBuoc));
        if (!dat)
            loi.add(lyDo);
    }

    /** Read-only aggregate for callers that have already checked meeting access. */

    public TongHopThamDu tongHopChoAi(CuocHop hop, Integer actor) {
        var bc = baoCao(hop, actor, LocalDateTime.now());
        return new TongHopThamDu(
                bc.tongMoi(),
                bc.coMat(),
                (int) bc.danhSachThamDu().stream().filter(NguoiThamDu::khachNgoai).count(),
                (int) bc
                        .danhSachThamDu()
                        .stream()
                        .filter(m -> m.khachNgoai() && m.daCoMat())
                        .count());
    }

    private NguoiDieuHanh muc(
            NguoiDung nd,
            String vaiTro,
            List<ThanhVienCuocHop> danhSach,
            LichHop lich,
            LocalDateTime now,
            boolean trongHoacSauHop) {
        if (nd == null)
            return new NguoiDieuHanh(null, null, vaiTro, false, false);
        var tv = danhSach
                .stream()
                .filter(muc -> Objects.equals(muc.getId().getNguoiDungId(), nd.getNguoiDungId()))
                .findFirst()
                .orElse(null);
        return new NguoiDieuHanh(
                nd.getNguoiDungId(),
                nd.getHoTen(),
                vaiTro,
                NguoiDungHienTaiService.dangHoatDong(nd),
                NguoiDungHienTaiService.dangHoatDong(nd)
                        && coMatTheoGiaiDoan(tv, lich, now, trongHoacSauHop));
    }

    private static boolean coMatTheoGiaiDoan(
            ThanhVienCuocHop tv,
            LichHop lich,
            LocalDateTime now,
            boolean trongHoacSauHop) {
        if (!trongHoacSauHop)
            return daCoMat(tv, lich, now);
        return tv != null
                && "CO_MAT".equals(tv.getTrangThaiThamDu())
                && tv.getThoiGianRoiCuocHop() == null;
    }

    BaoCao truocThayDoiThamDu(CuocHop hop, Integer actor) {
        return ThaoTacCuocHop.dangDienRa(hop) ? baoCao(hop, actor, LocalDateTime.now()) : null;
    }

    void ghiNhanGiamTyLe(CuocHop hop, BaoCao truoc, Integer actor) {
        if (truoc == null || !ThaoTacCuocHop.dangDienRa(hop))
            return;
        var now = LocalDateTime.now();
        var sau = baoCao(hop, actor, now);
        if (tyLeGiam(
                truoc.coMatTinhTyLe(),
                truoc.tongTinhTyLe(),
                sau.coMatTinhTyLe(),
                sau.tongTinhTyLe())) {
            hop
                    .getLichSuGiamTyLeThamDu()
                    .add(
                            new LanGiamTyLeThamDu(
                                    now,
                                    truoc.coMatTinhTyLe(),
                                    truoc.tongTinhTyLe(),
                                    sau.coMatTinhTyLe(),
                                    sau.tongTinhTyLe(),
                                    sau.tyLeToiThieu(),
                                    actor));
        }
    }

    static boolean tyLeGiam(int coMatTruoc, int tongTruoc, int coMatSau, int tongSau) {
        return tongTruoc > 0
                && tongSau > 0
                && (long) coMatSau * tongTruoc < (long) coMatTruoc * tongSau;
    }

    void kiemTraBatDau(CuocHop hop, Integer nguoiDungId, LocalDateTime now) {
        kiemTraBatDau(hop, nguoiDungId, now, null);
    }

    void kiemTraBatDau(CuocHop hop, Integer nguoiDungId, LocalDateTime now, String lyDo) {
        var baoCao = baoCao(hop, nguoiDungId, now);
        if (!baoCao.canXuLy().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    String.join(" ", baoCao.canXuLy()));
        }
        boolean canXacNhan = !baoCao.canXacNhan().isEmpty();
        if (!baoCao.duocBatDau() && !baoCao.duocNgoaiLe()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ chủ trì được xác nhận ngoại lệ; thư ký được phép khi server bật chế độ demo.");
        }
        if (canXacNhan
                && (lyDo == null
                        || lyDo.isBlank()
                        || lyDo.strip().length() > baoCao.gioiHanLyDo())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nhập lý do bắt đầu khi còn cảnh báo (tối đa " + baoCao.gioiHanLyDo()
                            + " ký tự)");
        }
        hop.setTongMoiKhiBatDau(baoCao.tongMoi());
        hop.setCoMatKhiBatDau(baoCao.coMat());
        hop.setTongTinhTyLeKhiBatDau(baoCao.tongTinhTyLe());
        hop.setCoMatTinhTyLeKhiBatDau(baoCao.coMatTinhTyLe());
        hop.setNguoiBatDauId(nguoiDungId);
        hop.setLyDoBatDauThieu(canXacNhan ? (cheDoDemo ? TIEN_TO_DEMO : "") + lyDo.strip() : null);
        var lich = ThaoTacCuocHop.lichHienHanh(hop);
        var ids = baoCao
                .danhSachThamDu()
                .stream()
                .filter(m -> !m.khachNgoai())
                .map(NguoiThamDu::id)
                .toList();
        for (var tv : thanhVienRepository
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(hop.getCuocHopId())) {
            if (tv.getThoiGianDoiChieuDiemDanh() != null
                    && tv.getThoiGianTuDiemDanh() == null
                    && tv.getThoiGianRoiCuocHop() == null
                    && (!ids.contains(tv.getId().getNguoiDungId())
                            || !diemDanhHopLe(lich, tv.getThoiGianDoiChieuDiemDanh(), now))) {
                tv.setTrangThaiThamDu("CHUA_DIEM_DANH");
                tv.setThoiGianDiemDanh(null);
                tv.setThoiGianDoiChieuDiemDanh(null);
            }
        }
        for (var khach : khachRepository
                .findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(
                        hop.getCuocHopId())) {
            if (khach.getThoiGianDiemDanh() != null
                    && ("DA_HUY".equals(khach.getTrangThaiMoi())
                            || !diemDanhHopLe(lich, khach.getThoiGianDiemDanh(), now))) {
                khach.setTrangThaiThamDu("CHUA_DIEM_DANH");
                khach.setThoiGianDiemDanh(null);
            }
        }
    }
}
