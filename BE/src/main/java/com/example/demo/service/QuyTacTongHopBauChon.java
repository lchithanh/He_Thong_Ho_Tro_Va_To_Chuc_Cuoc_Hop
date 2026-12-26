package com.example.demo.service;

import com.example.demo.dto.response.BauChonResponses.KetQuaCuocBau;
import com.example.demo.dto.response.BauChonResponses.KetQuaVong;
import com.example.demo.dto.response.BauChonResponses.NguoiTrungVong;
import com.example.demo.dto.response.BauChonResponses.Vong;
import com.example.demo.dto.response.BauChonResponses.UngVien;

import java.util.*;
import java.util.stream.Collectors;

/** Tái dựng kết quả từng lượt từ số phiếu đã ghi, rồi hợp nhất chuỗi phân định.
 * Không dùng ket_qua đã bị ghi đè ở dữ liệu lịch sử làm căn cứ chọn người. */
final class QuyTacTongHopBauChon {
    private QuyTacTongHopBauChon() {
    }

    record Luot(Vong vong, List<UngVien> ungVien) {
    }

    static QuyTacKiemPhieuBau.KetQua ketQuaLuot(Luot luot) {
        if (luot
                .ungVien()
                .stream()
                .anyMatch(
                        u -> u.ungVienId() == null || u.soLuotChon() == null || u.soLuotChon() < 0)
                || ids(luot).size() != luot.ungVien().size()) {
            throw new IllegalArgumentException("Dữ liệu ứng viên/lượt chọn không hợp lệ");
        }
        return QuyTacKiemPhieuBau.tinh(luot.ungVien(), luot.vong().soNguoiDuocChon());
    }

    private static Set<Integer> ids(Luot luot) {
        return luot.ungVien().stream().map(UngVien::ungVienId).collect(Collectors.toSet());
    }

    private static KetQuaVong loi(int soVong, Integer goc, List<Integer> luot, String lyDo) {
        return new KetQuaVong(soVong, goc, "LOI_DU_LIEU", List.of(), luot, lyDo);
    }

    static KetQuaVong tongHopVong(List<Luot> cacLuot) {
        if (cacLuot.isEmpty()) {
            throw new IllegalArgumentException("Thiếu lượt bầu");
        }
        int soVong = cacLuot.get(0).vong().soVong();
        var theoId = new HashMap<Integer, Luot>();
        for (Luot l : cacLuot) {
            if (l.vong().soVong() != soVong || theoId.put(l.vong().vongBauId(), l) != null) {
                return loi(soVong, null, List.of(), "Có lượt trùng hoặc khác vòng");
            }
        }
        var roots = cacLuot
                .stream()
                .filter(l -> !theoId.containsKey(l.vong().vongTruocId()))
                .toList();
        if (roots.size() != 1) {
            return loi(soVong, null, List.of(), "Không xác định được một vòng gốc");
        }
        Luot goc = roots.get(0), hienTai = goc;
        Integer gocId = goc.vong().vongBauId();
        List<Integer> daDuyet = new ArrayList<>();
        Map<Integer, NguoiTrungVong> daChon = new LinkedHashMap<>();
        while (true) {
            Vong v = hienTai.vong();
            if (daDuyet.contains(v.vongBauId())) {
                return loi(soVong, gocId, List.copyOf(daDuyet), "Chuỗi phân định bị lặp");
            }
            daDuyet.add(v.vongBauId());
            var con = cacLuot
                    .stream()
                    .filter(l -> Objects.equals(l.vong().vongTruocId(), v.vongBauId()))
                    .toList();
            if (con.size() > 1) {
                return loi(soVong, gocId, List.copyOf(daDuyet), "Một lượt có nhiều lượt phân định");
            }
            String tt = v.trangThai();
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
                    return loi(
                            soVong,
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
                            .putIfAbsent(
                                    u.ungVienId(),
                                    new NguoiTrungVong(
                                            u.ungVienId(),
                                            u.hoTen(),
                                            v.vongBauId())) != null) {
                        return loi(
                                soVong,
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
                    return loi(
                            soVong,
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
                return loi(
                        soVong,
                        gocId,
                        List.copyOf(daDuyet),
                        "Thiếu lượt bầu phụ cho ứng viên đồng phiếu");
            }
            var tie = k
                    .ungVien()
                    .stream()
                    .filter(u -> "DONG_PHIEU".equals(u.ketQua()))
                    .map(UngVien::ungVienId)
                    .collect(Collectors.toSet());
            Luot phu = con.get(0);
            if (phu.vong().soNguoiDuocChon() != k.soSuatConLai()
                    || !ids(phu).equals(tie)
                    || ids(phu).size() != phu.ungVien().size()) {
                return loi(
                        soVong,
                        gocId,
                        List.copyOf(daDuyet),
                        "Danh sách ứng viên hoặc số suất bầu phụ không khớp");
            }
            hienTai = phu;
        }
    }

    static KetQuaCuocBau tongHop(List<Luot> cacLuot, int soVongCauHinh) {
        var nhom = cacLuot
                .stream()
                .collect(
                        Collectors
                                .groupingBy(
                                        l -> l.vong().soVong(),
                                        TreeMap::new,
                                        Collectors.toList()));
        List<KetQuaVong> ds = nhom
                .values()
                .stream()
                .map(QuyTacTongHopBauChon::tongHopVong)
                .toList();
        if (ds.isEmpty()) {
            return new KetQuaCuocBau(ds, false, List.of(), null);
        }
        KetQuaVong truoc = null;
        for (KetQuaVong k : ds) {
            if (k.loi() != null) {
                return new KetQuaCuocBau(ds, false, List.of(), k.loi());
            }
            if (k.soVong() != (truoc == null ? 1 : truoc.soVong() + 1)) {
                return new KetQuaCuocBau(ds, false, List.of(), "Thiếu vòng chính theo cấu hình");
            }
            Luot goc = nhom
                    .get(k.soVong())
                    .stream()
                    .filter(l -> Objects.equals(l.vong().vongBauId(), k.vongGocId()))
                    .findFirst()
                    .orElse(null);
            if (goc == null
                    || (truoc == null && goc.vong().vongTruocId() != null)
                    || (truoc != null
                            && (!"DA_CHOT".equals(truoc.trangThai())
                                    || !Objects.equals(goc.vong().vongTruocId(), truoc.vongGocId())
                                    || !ids(goc)
                                            .equals(
                                                    truoc
                                                            .nguoiDuocChon()
                                                            .stream()
                                                            .map(NguoiTrungVong::ungVienId)
                                                            .collect(Collectors.toSet()))))) {
                return new KetQuaCuocBau(
                        ds,
                        false,
                        List.of(),
                        "Ứng viên hoặc liên kết vòng kế tiếp không khớp");
            }
            truoc = k;
        }
        if (soVongCauHinh < ds.size()) {
            return new KetQuaCuocBau(ds, false, List.of(), "Số vòng vượt cấu hình");
        }
        boolean tatCaChot = ds.stream().allMatch(k -> "DA_CHOT".equals(k.trangThai()));
        if (tatCaChot && ds.size() != soVongCauHinh) {
            return new KetQuaCuocBau(ds, false, List.of(), "Thiếu vòng tiếp theo theo cấu hình");
        }
        return new KetQuaCuocBau(
                ds,
                tatCaChot,
                tatCaChot ? truoc.nguoiDuocChon() : List.of(),
                null);
    }
}
