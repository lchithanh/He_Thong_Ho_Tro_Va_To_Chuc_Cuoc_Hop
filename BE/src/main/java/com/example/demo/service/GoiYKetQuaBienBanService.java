package com.example.demo.service;

import com.example.demo.model.BauChonModel.TongHopVong;
import com.example.demo.model.BieuQuyetModel.TongHopDaDong;
import com.example.demo.dto.response.KetQuaBieuQuyetResponse;
import com.example.demo.dto.response.GoiYKetQuaBienBanResponses.GoiY;
import java.util.ArrayList;
import java.util.List;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.BienBanCuocHopRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class GoiYKetQuaBienBanService {
    private final CuocHopRepository cuocHopRepository;
    private final BienBanCuocHopRepository bienBanRepository;
    private final QuyenBienBanService quyenBienBanService;
    private final BieuQuyetService bieuQuyetService;
    private final BauChonService bauChonService;

    @Transactional(readOnly = true)
    public List<GoiY> layGoiY(Integer cuocHopId, Integer nguoiDungId) {
        var hop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        quyenBienBanService.kiemTraQuyenSoan(hop, nguoiDungId);
        if (!"DA_KET_THUC".equals(hop.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ tổng hợp kết quả sau khi cuộc họp kết thúc");
        }
        var bb = bienBanRepository.findByCuocHop_CuocHopId(cuocHopId).orElse(null);
        if (bb != null) {
            if (!List.of("NHAP", "BI_TRA_LAI").contains(bb.getTrangThai())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Biên bản hiện không thể chỉnh sửa");
            }
        }
        return tongHopKetQua(cuocHopId);
    }

    @Transactional(readOnly = true)
    public List<GoiY> layNguonChoAi(Integer cuocHopId, Integer nguoiDungId) {
        var hop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        quyenBienBanService.kiemTraQuyenHoSoAi(hop, nguoiDungId);
        if (!"DA_KET_THUC".equals(hop.getTrangThai()) && !"DANG_DIEN_RA".equals(hop.getTrangThai()))
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ phân tích trong hoặc sau cuộc họp");
        return tongHopKetQua(cuocHopId);
    }

    // Chỉ gọi từ service đã kiểm tra quyền và trạng thái cuộc họp.
    List<GoiY> tongHopKetQua(Integer cuocHopId) {
        List<GoiY> ds = new ArrayList<>();
        for (var muc : bieuQuyetService.layTongHopDaDong(cuocHopId)) {
            ds.add(tomTatBieuQuyet(muc));
        }
        for (var muc : bauChonService.layTongHopDaChot(cuocHopId)) {
            ds.add(tomTatBauChon(muc));
        }
        return List.copyOf(ds);
    }

    private GoiY tomTatBieuQuyet(TongHopDaDong muc) {
        var k = muc.ketQua();
        String thamGia = k.tongSoPhieu() + "/" + k.soNguoiDuocBieuQuyet()
                + " người đã bỏ phiếu";
        String ketQua = moTaBieuQuyet(k);
        List<String> canhBao = new ArrayList<>();
        if (!k.datTyLeThamGia())
            canhBao
                    .add(
                            muc.phienLaiDaDongId() != null
                                    ? "Phiên lịch sử không đủ tỷ lệ tham gia; xem kết quả lần biểu quyết lại."
                                    : "Không đủ tỷ lệ cử tri gửi phiếu; cần tổ chức phiên mới nếu muốn thông qua.");
        if (k.tongSoPhieu() == 0)
            canhBao
                    .add(
                            "Chưa ghi nhận phiếu nào; không được suy diễn kết quả hoặc quyết định.");
        // Chỉ chặn số liệu nguồn mâu thuẫn; không đủ tỷ lệ hoặc không có phiếu là diễn biến hợp lệ để ghi nhận.
        long tongTheoLuaChon = 0;
        boolean saiSoPhieu = false;
        for (var luaChon : k.luaChon()) {
            tongTheoLuaChon += luaChon.soPhieu();
            if (luaChon.soPhieu() < 0 || luaChon.soPhieu() > k.tongSoPhieu()) {
                saiSoPhieu = true;
            }
        }
        boolean saiTongPhieu = !"CHON_NHIEU".equals(muc.phuongThuc())
                && tongTheoLuaChon != k.tongSoPhieu();
        boolean batThuong = k.soNguoiDuocBieuQuyet() <= 0
                || k.tongSoPhieu() < 0
                || k.tongSoPhieu() > k.soNguoiDuocBieuQuyet()
                || saiSoPhieu || saiTongPhieu;
        if (k.soNguoiDuocBieuQuyet() == 0)
            canhBao
                    .add(
                            "Không có người được quyền biểu quyết; cần kiểm tra điều kiện và phạm vi biểu quyết.");
        if (k.tongSoPhieu() > k.soNguoiDuocBieuQuyet())
            canhBao.add("Số người bỏ phiếu vượt số người có quyền.");
        if (saiTongPhieu)
            canhBao.add("Tổng số phiếu theo phương án không khớp số phiếu đã ghi nhận.");
        if (k.hoaPhieu())
            canhBao.add("Đồng phiếu; cần ghi nhận đúng quyết định của chủ trì.");
        StringBuilder noiDung = new StringBuilder("Biểu quyết #")
                .append(k.bieuQuyetId())
                .append(": ")
                .append(muc.tieuDe())
                .append("\n")
                .append(thamGia);
        if (List
                .of("CONG_KHAI", "AN_DANH")
                .contains(java.util.Objects.toString(k.cheDoBieuQuyet(), "")))
            noiDung
                    .append("\nHình thức bỏ phiếu: ")
                    .append(QuyTacCheDoBauChon.ten(k.cheDoBieuQuyet()));
        for (var luaChon : k.luaChon()) {
            noiDung.append("\n- ").append(luaChon.noiDung())
                    .append(": ").append(luaChon.soPhieu()).append(" phiếu");
        }
        noiDung.append("\n").append(ketQua);
        if (muc.phienGocId() != null)
            noiDung.append("\nBiểu quyết lại từ phiên #").append(muc.phienGocId());
        if (muc.phienLaiDaDongId() != null) {
            noiDung
                    .append("\nHiệu lực phiên: Lịch sử; đã biểu quyết lại tại #")
                    .append(muc.phienLaiDaDongId());
        } else if (muc.phienGocId() != null) {
            noiDung
                    .append("\nHiệu lực phiên: Lần cuối đã đóng; ")
                    .append(
                            BieuQuyetLaiService
                                    .coTheBieuQuyetLai(k, k.ketQuaNghiQuyet() != null)
                                            ? "chưa có kết quả hợp lệ"
                                            : "kết quả đã xác định");
        }
        String ketQuaHienThi = muc.phienLaiDaDongId() != null
                ? "Lịch sử (đã biểu quyết lại #" + muc.phienLaiDaDongId() + "): " + ketQua
                : ketQua;
        return new GoiY(
                "BQ-" + k.bieuQuyetId(),
                "BIEU_QUYET",
                muc.tieuDe(),
                thamGia,
                ketQuaHienThi,
                noiDung.toString(),
                canhBao,
                batThuong);
    }

    private GoiY tomTatBauChon(TongHopVong muc) {
        var v = muc.vong();
        var t = muc.thongKe();
        String thamGia = t.soDaBoPhieu() + "/" + t.soCuTri() + " cử tri đã bỏ phiếu";
        boolean daDung = "DA_HUY".equals(v.trangThai());
        String ketQua = "Kết quả vòng đã chốt (không khẳng định kết quả cuối)";
        if (daDung) {
            ketQua = "Dừng khi chưa hoàn tất; không công bố kết quả vòng";
        } else if (muc.ketQuaCuoi()) {
            ketQua = "Kết quả cuối đã chốt";
        } else if (muc.phanDinh()) {
            ketQua = "Vòng phân định đã chốt";
        }
        List<String> canhBao = new ArrayList<>();
        if (muc.loiTongHop() != null)
            canhBao.add("Không xác minh được chuỗi bầu: " + muc.loiTongHop());
        if (!daDung && t.soDaBoPhieu() == 0)
            canhBao
                    .add(
                            "Chưa ghi nhận lượt chọn nào; không được suy diễn người trúng cử hoặc kết quả cuối.");
        if (!daDung && t.soCuTri() == 0)
            canhBao
                    .add(
                            "Không có cử tri trong vòng bầu chọn; cần kiểm tra điều kiện và phạm vi bầu chọn.");
        if (t.soDaBoPhieu() > t.soCuTri())
            canhBao.add("Số người bỏ phiếu vượt số cử tri.");
        for (var ungVien : muc.ungVien()) {
            var soLuot = ungVien.soLuotChon();
            if (soLuot == null || soLuot < 0 || soLuot > t.soDaBoPhieu()) {
                canhBao.add("Có số lượt chọn ứng viên bất thường.");
                break;
            }
        }
        String tieuDe = muc.tieuDe() + " — vòng " + v.soVong()
                + (muc.phanDinh() ? " (phân định)" : "");
        StringBuilder noiDung = new StringBuilder("Bầu chọn #")
                .append(v.vongBauId())
                .append(": ")
                .append(tieuDe)
                .append("\n")
                .append(thamGia);
        if (QuyTacCheDoBauChon.hopLeKhiTao(muc.cheDoBauChon()))
            noiDung
                    .append("\nHình thức bỏ phiếu: ")
                    .append(QuyTacCheDoBauChon.ten(muc.cheDoBauChon()));
        for (var ungVien : muc.ungVien()) {
            noiDung.append("\n- ").append(ungVien.hoTen())
                    .append(": ").append(ungVien.soLuotChon()).append(" lượt chọn");
            if ("DUOC_CHON".equals(ungVien.ketQua())) {
                noiDung.append(" — được chọn");
            } else if ("DONG_PHIEU".equals(ungVien.ketQua())) {
                noiDung.append(" — đồng phiếu");
            }
        }
        noiDung.append("\n").append(ketQua);
        if (!muc.ketQuaHopNhat().isEmpty()) {
            List<String> tenNguoiDuocChon = new ArrayList<>();
            for (var nguoi : muc.ketQuaHopNhat()) {
                tenNguoiDuocChon.add(nguoi.hoTen());
            }
            noiDung
                    .append("\n")
                    .append(
                            muc.ketQuaCuoi()
                                    ? "Kết quả chung cuộc: "
                                    : "Kết quả vòng sau phân định: ")
                    .append(String.join("; ", tenNguoiDuocChon));
        }
        if (daDung)
            noiDung
                    .append("\nLý do dừng: ")
                    .append(
                            java.util.Objects
                                    .toString(v.lyDoDung(), "")
                                    .strip()
                                    .replaceAll("\\s+", " "));
        return new GoiY(
                "BC-" + v.vongBauId(),
                "BAU_CHON",
                tieuDe,
                thamGia,
                ketQua,
                noiDung.toString(),
                canhBao,
                !canhBao.isEmpty());
    }

    private String moTaBieuQuyet(KetQuaBieuQuyetResponse k) {
        if (!k.datTyLeThamGia()) {
            return "Kết quả biểu quyết: Không đủ tỷ lệ tham gia";
        }
        if (k.tongSoPhieu() == 0) {
            return "Kết quả biểu quyết: Không ghi nhận phiếu";
        }
        if (k.ketQuaNghiQuyet() != null) {
            return "Kết quả nghị quyết: " + k.ketQuaNghiQuyet();
        }
        if (k.hoaPhieu()) {
            return "Đồng phiếu";
        }
        for (var luaChon : k.luaChon()) {
            if (luaChon.luaChonId().equals(k.luaChonThangId())) {
                return "Phương án dẫn đầu: " + luaChon.noiDung();
            }
        }
        return "Kết quả biểu quyết: Không có phương án dẫn đầu";
    }
}
