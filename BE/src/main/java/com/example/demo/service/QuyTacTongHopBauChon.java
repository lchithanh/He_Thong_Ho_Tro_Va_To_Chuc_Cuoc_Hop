package com.example.demo.service;

import java.util.*;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeMap;

import com.example.demo.dto.response.BauChonResponses.KetQuaCuocBau;
import com.example.demo.dto.response.BauChonResponses.KetQuaVong;
import com.example.demo.dto.response.BauChonResponses.NguoiTrungVong;
import com.example.demo.dto.response.BauChonResponses.UngVien;
import com.example.demo.dto.response.BauChonResponses.Vong;

/** Tái dựng kết quả từng lượt từ số phiếu đã ghi, rồi hợp nhất chuỗi phân định.
 * Không dùng ket_qua đã bị ghi đè ở dữ liệu lịch sử làm căn cứ chọn người. */
final class QuyTacTongHopBauChon {
    private QuyTacTongHopBauChon() {
    }

    record Luot(Vong vong, List<UngVien> ungVien) {
    }

    static QuyTacKiemPhieuBau.KetQua ketQuaLuot(Luot luot) {
        if (coUngVienBatThuong(luot) || ids(luot).size() != luot.ungVien().size()) {
            throw new IllegalArgumentException("Dữ liệu ứng viên/lượt chọn không hợp lệ");
        }
        return QuyTacKiemPhieuBau.tinh(luot.ungVien(), luot.vong().soNguoiDuocChon());
    }

    private static Set<Integer> ids(Luot luot) {
        Set<Integer> ketQua = new HashSet<>();
        for (UngVien ungVienHienTai : luot.ungVien()) {
            ketQua.add(ungVienHienTai.ungVienId());
        }
        return ketQua;
    }

    private static KetQuaVong loi(int soVong, Integer goc, List<Integer> luot, String lyDo) {
        return new KetQuaVong(soVong, goc, "LOI_DU_LIEU", List.of(), luot, lyDo);
    }

    /** Lần theo liên kết giữa các lượt để hợp nhất kết quả của một vòng chính. */
    static KetQuaVong tongHopVong(List<Luot> cacLuot) {
        if (cacLuot.isEmpty()) {
            throw new IllegalArgumentException("Thiếu lượt bầu");
        }
        int soVong = cacLuot.get(0).vong().soVong();
        HashMap<Integer, Luot> theoId = new HashMap<Integer, Luot>();
        for (Luot l : cacLuot) {
            if (l.vong().soVong() != soVong || theoId.put(l.vong().vongBauId(), l) != null) {
                return loi(soVong, null, List.of(), "Có lượt trùng hoặc khác vòng");
            }
        }
        List<Luot> cacVongGocTam = new ArrayList<>();
        for (Luot luot : cacLuot) {
            if (!(!theoId.containsKey(luot.vong().vongTruocId()))) {
                continue;
            }
            cacVongGocTam.add(luot);
        }
        List<Luot> cacVongGoc = Collections.unmodifiableList(cacVongGocTam);
        if (cacVongGoc.size() != 1) {
            return loi(soVong, null, List.of(), "Không xác định được một vòng gốc");
        }
        Luot goc = cacVongGoc.get(0), hienTai = goc;
        Integer gocId = goc.vong().vongBauId();
        List<Integer> daDuyet = new ArrayList<>();
        Map<Integer, NguoiTrungVong> daChon = new LinkedHashMap<>();
        while (true) {
            Vong vongBau = hienTai.vong();
            if (daDuyet.contains(vongBau.vongBauId())) {
                return loi(soVong, gocId, List.copyOf(daDuyet), "Chuỗi phân định bị lặp");
            }
            daDuyet.add(vongBau.vongBauId());
            List<Luot> conTam = new ArrayList<>();
            for (Luot luot : cacLuot) {
                if (!(Objects.equals(luot.vong().vongTruocId(), vongBau.vongBauId()))) {
                    continue;
                }
                conTam.add(luot);
            }
            List<Luot> con = Collections.unmodifiableList(conTam);
            if (con.size() > 1) {
                return loi(soVong, gocId, List.copyOf(daDuyet), "Một lượt có nhiều lượt phân định");
            }
            String tt = vongBau.trangThai();
            if ("DA_HUY".equals(tt)) {
                // Việc dừng cả cuộc bầu có thể làm nhiều lượt trong cùng chuỗi chuyển DA_HUY.
                return new KetQuaVong(
                        soVong,
                        gocId,
                        "DA_HUY",
                        List.of(),
                        List.copyOf(daDuyet),
                        null);
            }
            if ("NHAP".equals(tt) || "DANG_MO".equals(tt)) {
                if (!con.isEmpty() || daDuyet.size() != cacLuot.size()) {
                    return loi(soVong,
                            gocId,
                            List.copyOf(daDuyet),
                            "Có lượt sau khi lượt trước chưa đóng");
                }
                return new KetQuaVong(
                        soVong,
                        gocId,
                        tt,
                        List.copyOf(daChon.values()),
                        List.copyOf(daDuyet),
                        null);
            }
            if (!List.of("DA_CHOT", "CHO_PHAN_DINH").contains(tt)) {
                return loi(soVong, gocId, List.copyOf(daDuyet), "Trạng thái lượt không hợp lệ");
            }
            QuyTacKiemPhieuBau.KetQua k;
            try {
                k = ketQuaLuot(hienTai);
            } catch (IllegalArgumentException ex) {
                return loi(soVong, gocId, List.copyOf(daDuyet), ex.getMessage());
            }
            for (UngVien u : k.ungVien()) {
                if ("DUOC_CHON".equals(u.ketQua())) {
                    if (daChon
                            .putIfAbsent(u.ungVienId(),
                                    new NguoiTrungVong(
                                            u.ungVienId(),
                                            u.hoTen(),
                                            vongBau.vongBauId())) != null) {
                        return loi(soVong,
                                gocId,
                                List.copyOf(daDuyet),
                                "Ứng viên đã chọn không được phân định lại");
                    }
                }
            }
            if (k.soSuatConLai() == 0) {
                if (!"DA_CHOT".equals(tt)
                        || !con.isEmpty()
                        || daDuyet.size() != cacLuot.size()
                        || daChon.size() != goc.vong().soNguoiDuocChon()) {
                    return loi(soVong,
                            gocId,
                            List.copyOf(daDuyet),
                            "Số suất hoặc chuỗi phân định không khớp");
                }
                return new KetQuaVong(
                        soVong,
                        gocId,
                        "DA_CHOT",
                        List.copyOf(daChon.values()),
                        List.copyOf(daDuyet),
                        null);
            }
            if (con.isEmpty()) {
                return loi(soVong,
                        gocId,
                        List.copyOf(daDuyet),
                        "Thiếu lượt bầu phụ cho ứng viên đồng phiếu");
            }
            Set<Integer> nhomDongPhieu = layIdDongPhieu(k);
            Luot phu = con.get(0);
            if (phu.vong().soNguoiDuocChon() != k.soSuatConLai()
                    || !ids(phu).equals(nhomDongPhieu)
                    || ids(phu).size() != phu.ungVien().size()) {
                return loi(soVong,
                        gocId,
                        List.copyOf(daDuyet),
                        "Danh sách ứng viên hoặc số suất bầu phụ không khớp");
            }
            hienTai = phu;
        }
    }

    /** Danh sách ứng viên của vòng mới phải khớp với những người trúng ở vòng trước. */
    private static boolean noiDungVongHopLe(Luot goc, KetQuaVong truoc) {
        if (goc == null) {
            return false;
        }
        if (truoc == null) {
            return goc.vong().vongTruocId() == null;
        }
        if (!"DA_CHOT".equals(truoc.trangThai())
                || !Objects.equals(goc.vong().vongTruocId(), truoc.vongGocId())) {
            return false;
        }
        Set<Integer> nguoiTrungVongTruoc = new HashSet<>();
        for (NguoiTrungVong nguoiTrungVong : truoc.nguoiDuocChon()) {
            nguoiTrungVongTruoc.add(nguoiTrungVong.ungVienId());
        }
        return ids(goc).equals(nguoiTrungVongTruoc);
    }

    /** Gom các lượt phụ về cùng số vòng trước khi kiểm tra thứ tự các vòng chính. */
    static KetQuaCuocBau tongHop(List<Luot> cacLuot, int soVongCauHinh) {
        TreeMap<Integer, List<Luot>> nhom = nhomTheoSoVong(cacLuot);
        List<KetQuaVong> ketQuaCacVong = tongHopTungVong(nhom);
        if (ketQuaCacVong.isEmpty()) {
            return new KetQuaCuocBau(ketQuaCacVong, false, List.of(), null);
        }
        KetQuaVong vongTruoc = null;
        for (KetQuaVong ketQuaVong : ketQuaCacVong) {
            if (ketQuaVong.loi() != null) {
                return new KetQuaCuocBau(ketQuaCacVong, false, List.of(), ketQuaVong.loi());
            }
            if (ketQuaVong.soVong() != (vongTruoc == null ? 1 : vongTruoc.soVong() + 1)) {
                return new KetQuaCuocBau(ketQuaCacVong, false, List.of(), "Thiếu vòng chính theo cấu hình");
            }
            Luot goc = timLuotGoc(nhom, ketQuaVong);
            if (!noiDungVongHopLe(goc, vongTruoc)) {
                return new KetQuaCuocBau(
                        ketQuaCacVong,
                        false,
                        List.of(),
                        "Ứng viên hoặc liên kết vòng kế tiếp không khớp");
            }
            vongTruoc = ketQuaVong;
        }
        if (soVongCauHinh < ketQuaCacVong.size()) {
            return new KetQuaCuocBau(ketQuaCacVong, false, List.of(), "Số vòng vượt cấu hình");
        }
        boolean tatCaChot = tatCaDaChot(ketQuaCacVong);
        if (tatCaChot && ketQuaCacVong.size() != soVongCauHinh) {
            return new KetQuaCuocBau(ketQuaCacVong, false, List.of(), "Thiếu vòng tiếp theo theo cấu hình");
        }
        return new KetQuaCuocBau(
                ketQuaCacVong,
                tatCaChot,
                tatCaChot ? vongTruoc.nguoiDuocChon() : List.of(),
                null);
    }

    private static boolean coUngVienBatThuong(Luot luot) {
        for (UngVien ungVien : luot.ungVien()) {
            if (ungVien.ungVienId() == null
                    || ungVien.soLuotChon() == null
                    || ungVien.soLuotChon() < 0) {
                return true;
            }
        }
        return false;
    }

    private static Set<Integer> layIdDongPhieu(QuyTacKiemPhieuBau.KetQua k) {
        Set<Integer> ketQua = new HashSet<>();
        for (UngVien ungVien : k.ungVien()) {
            if (!"DONG_PHIEU".equals(ungVien.ketQua())) {
                continue;
            }
            Integer ma = ungVien.ungVienId();
            ketQua.add(ma);
        }
        return ketQua;
    }

    private static TreeMap<Integer, List<Luot>> nhomTheoSoVong(List<Luot> cacLuot) {
        TreeMap<Integer, List<Luot>> nhom = new TreeMap<>();
        for (Luot luot : cacLuot) {
            Integer maNhom = luot.vong().soVong();
            if (!nhom.containsKey(maNhom)) {
                nhom.put(maNhom, new ArrayList<>());
            }
            nhom.get(maNhom).add(luot);
        }
        return nhom;
    }

    private static List<KetQuaVong> tongHopTungVong(TreeMap<Integer, List<Luot>> nhom) {
        List<KetQuaVong> ketQua = new ArrayList<>();
        for (List<Luot> phanTu : nhom.values()) {
            KetQuaVong ketQuaVong = QuyTacTongHopBauChon.tongHopVong(phanTu);
            ketQua.add(ketQuaVong);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private static Luot timLuotGoc(TreeMap<Integer, List<Luot>> nhom, KetQuaVong ketQuaVong) {
        for (Luot luot : nhom.get(ketQuaVong.soVong())) {
            if (!Objects.equals(luot.vong().vongBauId(), ketQuaVong.vongGocId())) {
                continue;
            }
            return luot;
        }
        return null;
    }

    private static boolean tatCaDaChot(List<KetQuaVong> ketQuaCacVong) {
        for (KetQuaVong ketQuaVong : ketQuaCacVong) {
            if (!"DA_CHOT".equals(ketQuaVong.trangThai())) {
                return false;
            }
        }
        return true;
    }
}
