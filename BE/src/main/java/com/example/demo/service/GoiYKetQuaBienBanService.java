package com.example.demo.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.BauChonResponses;
import com.example.demo.dto.response.GoiYKetQuaBienBanResponses.GoiY;
import com.example.demo.dto.response.KetQuaBieuQuyetResponse;
import com.example.demo.entity.CuocHop;
import com.example.demo.model.BauChonModel;
import com.example.demo.model.BieuQuyetModel;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Tổng hợp kết quả đã ghi nhận làm nguồn cho thư ký và chức năng hỗ trợ soạn biên bản. */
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
        CuocHop hop = cuocHopRepository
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
        bienBanRepository.findByCuocHop_CuocHopId(cuocHopId).ifPresent(bienBan -> {
            if (!List.of("NHAP", "BI_TRA_LAI").contains(bienBan.getTrangThai())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Biên bản hiện không thể chỉnh sửa");
            }
        });
        return tongHopKetQua(cuocHopId);
    }

    @Transactional(readOnly = true)
    public List<GoiY> layNguonChoAi(Integer cuocHopId, Integer nguoiDungId) {
        CuocHop hop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        quyenBienBanService.kiemTraQuyenHoSoAi(hop, nguoiDungId);
        if (!"DA_KET_THUC".equals(hop.getTrangThai()) && !"DANG_DIEN_RA".equals(hop.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ phân tích trong hoặc sau cuộc họp");
        }
        return tongHopKetQua(cuocHopId);
    }

    // Chỉ gọi từ service đã kiểm tra quyền và trạng thái cuộc họp.
    List<GoiY> tongHopKetQua(Integer cuocHopId) {
        List<GoiY> danhSach = new ArrayList<>();
        themKetQuaBieuQuyet(cuocHopId, danhSach);
        themKetQuaBauChon(cuocHopId, danhSach);
        return List.copyOf(danhSach);
    }

    /** Xét tỷ lệ tham gia trước khi công bố phương án dẫn đầu. */
    private String moTaKetQuaBieuQuyet(KetQuaBieuQuyetResponse ketQua) {
        if (!ketQua.datTyLeThamGia()) {
            return "Kết quả biểu quyết: Không đủ tỷ lệ tham gia";
        }
        if (ketQua.tongSoPhieu() == 0) {
            return "Kết quả biểu quyết: Không ghi nhận phiếu";
        }
        if (ketQua.ketQuaNghiQuyet() != null) {
            return "Kết quả nghị quyết: " + ketQua.ketQuaNghiQuyet();
        }
        if (ketQua.hoaPhieu()) {
            return "Đồng phiếu";
        }
        for (KetQuaBieuQuyetResponse.KetQuaLuaChon phuongAn : ketQua.luaChon()) {
            if (phuongAn.luaChonId().equals(ketQua.luaChonThangId())) {
                return "Phương án dẫn đầu: " + phuongAn.noiDung();
            }
        }
        return "Kết quả biểu quyết: Không có phương án dẫn đầu";
    }

    private String moTaKetQuaVong(BauChonModel.TongHopVong vong, boolean daDung) {
        if (daDung) {
            return "Dừng khi chưa hoàn tất; không công bố kết quả vòng";
        }
        if (vong.ketQuaCuoi()) {
            return "Kết quả cuối đã chốt";
        }
        if (vong.phanDinh()) {
            return "Vòng phân định đã chốt";
        }
        return "Kết quả vòng đã chốt (không khẳng định kết quả cuối)";
    }

    private void themKetQuaBieuQuyet(Integer cuocHopId, List<GoiY> danhSach) {
        for (BieuQuyetModel.TongHopDaDong muc : bieuQuyetService.layTongHopDaDong(cuocHopId)) {
            KetQuaBieuQuyetResponse k = muc.ketQua();
            String thamGia = k.tongSoPhieu() + "/" + k.soNguoiDuocBieuQuyet()
                    + " người đã bỏ phiếu";
            String ketQua = moTaKetQuaBieuQuyet(k);
            List<String> canhBao = new ArrayList<>();
            if (!k.datTyLeThamGia()) {
                canhBao.add(
                                muc.phienLaiDaDongId() != null
                                        ? "Phiên lịch sử không đủ tỷ lệ tham gia; xem kết quả lần biểu quyết lại."
                                        : "Không đủ tỷ lệ cử tri gửi phiếu; cần tổ chức phiên mới nếu muốn thông qua.");
            }
            if (k.tongSoPhieu() == 0) {
                canhBao.add(
                                "Chưa ghi nhận phiếu nào; không được suy diễn kết quả hoặc quyết định.");
            }
            // Chỉ chặn số liệu nguồn mâu thuẫn; không đủ tỷ lệ hoặc không có phiếu là diễn biến hợp lệ để ghi nhận.
            boolean batThuong = k.soNguoiDuocBieuQuyet() <= 0
                    || k.tongSoPhieu() < 0
                    || k.tongSoPhieu() > k.soNguoiDuocBieuQuyet()
                    || k
                            .luaChon()
                            .stream()
                            .anyMatch(l -> l.soPhieu() < 0 || l.soPhieu() > k.tongSoPhieu())
                    || (!"CHON_NHIEU".equals(muc.phuongThuc())
                            && k.luaChon().stream().mapToLong(l -> l.soPhieu()).sum() != k
                                    .tongSoPhieu());
            if (k.soNguoiDuocBieuQuyet() == 0) {
                canhBao.add(
                                "Không có người được quyền biểu quyết; cần kiểm tra điều kiện và phạm vi biểu quyết.");
            }
            if (k.tongSoPhieu() > k.soNguoiDuocBieuQuyet()) {
                canhBao.add("Số người bỏ phiếu vượt số người có quyền.");
            }
            if (!"CHON_NHIEU".equals(muc.phuongThuc())
                    && k.luaChon().stream().mapToLong(l -> l.soPhieu()).sum() != k.tongSoPhieu()) {
                canhBao.add("Tổng số phiếu theo phương án không khớp số phiếu đã ghi nhận.");
            }
            if (k.hoaPhieu()) {
                canhBao.add("Đồng phiếu; cần ghi nhận đúng quyết định của chủ trì.");
            }
            StringBuilder noiDung = new StringBuilder("Biểu quyết #")
                    .append(k.bieuQuyetId())
                    .append(": ")
                    .append(muc.tieuDe())
                    .append("\n")
                    .append(thamGia);
            if (List
                    .of("CONG_KHAI", "AN_DANH")
                    .contains(java.util.Objects.toString(k.cheDoBieuQuyet(), ""))) {
                noiDung
                        .append("\nHình thức bỏ phiếu: ")
                        .append(QuyTacCheDoBauChon.ten(k.cheDoBieuQuyet()));
            }
            k.luaChon()
                    .forEach(
                            l -> noiDung
                                    .append("\n- ")
                                    .append(l.noiDung())
                                    .append(": ")
                                    .append(l.soPhieu())
                                    .append(" phiếu"));
            noiDung.append("\n").append(ketQua);
            if (muc.phienGocId() != null) {
                noiDung.append("\nBiểu quyết lại từ phiên #").append(muc.phienGocId());
            }
            if (muc.phienLaiDaDongId() != null) {
                noiDung
                        .append("\nHiệu lực phiên: Lịch sử; đã biểu quyết lại tại #")
                        .append(muc.phienLaiDaDongId());
            } else if (muc.phienGocId() != null) {
                noiDung
                        .append("\nHiệu lực phiên: Lần cuối đã đóng; ")
                        .append(BieuQuyetLaiService
                                        .coTheBieuQuyetLai(k, k.ketQuaNghiQuyet() != null)
                                                ? "chưa có kết quả hợp lệ"
                                                : "kết quả đã xác định");
            }
            String ketQuaHienThi;
            if (muc.phienLaiDaDongId() != null) {
                ketQuaHienThi = "Lịch sử (đã biểu quyết lại #" + muc.phienLaiDaDongId() + "): " + ketQua;
            } else {
                ketQuaHienThi = ketQua;
            }
            danhSach.add(
                            new GoiY(
                                    "BQ-" + k.bieuQuyetId(),
                                    "BIEU_QUYET",
                                    muc.tieuDe(),
                                    thamGia,
                                    ketQuaHienThi,
                                    noiDung.toString(),
                                    canhBao,
                                    batThuong));
        }
    }

    private void themKetQuaBauChon(Integer cuocHopId, List<GoiY> danhSach) {
        for (BauChonModel.TongHopVong muc : bauChonService.layTongHopDaChot(cuocHopId)) {
            BauChonResponses.Vong v = muc.vong();
            BauChonResponses.ThongKeVong t = muc.thongKe();
            String thamGia = t.soDaBoPhieu() + "/" + t.soCuTri() + " cử tri đã bỏ phiếu";
            boolean daDung = "DA_HUY".equals(v.trangThai());
            String ketQua = moTaKetQuaVong(muc, daDung);
            List<String> canhBao = new ArrayList<>();
            if (muc.loiTongHop() != null) {
                canhBao.add("Không xác minh được chuỗi bầu: " + muc.loiTongHop());
            }
            if (!daDung && t.soDaBoPhieu() == 0) {
                canhBao.add(
                                "Chưa ghi nhận lượt chọn nào; không được suy diễn người trúng cử hoặc kết quả cuối.");
            }
            if (!daDung && t.soCuTri() == 0) {
                canhBao.add(
                                "Không có cử tri trong vòng bầu chọn; cần kiểm tra điều kiện và phạm vi bầu chọn.");
            }
            if (t.soDaBoPhieu() > t.soCuTri()) {
                canhBao.add("Số người bỏ phiếu vượt số cử tri.");
            }
            if (muc
                    .ungVien()
                    .stream()
                    .anyMatch(
                            u -> u.soLuotChon() == null
                                    || u.soLuotChon() < 0
                                    || u.soLuotChon() > t.soDaBoPhieu())) {
                canhBao.add("Có số lượt chọn ứng viên bất thường.");
            }
            String tieuDe = muc.tieuDe() + " — vòng " + v.soVong()
                    + (muc.phanDinh() ? " (phân định)" : "");
            StringBuilder noiDung = new StringBuilder("Bầu chọn #")
                    .append(v.vongBauId())
                    .append(": ")
                    .append(tieuDe)
                    .append("\n")
                    .append(thamGia);
            if (QuyTacCheDoBauChon.hopLeKhiTao(muc.cheDoBauChon())) {
                noiDung
                        .append("\nHình thức bỏ phiếu: ")
                        .append(QuyTacCheDoBauChon.ten(muc.cheDoBauChon()));
            }
            muc.ungVien()
                    .forEach(
                            u -> noiDung
                                    .append("\n- ")
                                    .append(u.hoTen())
                                    .append(": ")
                                    .append(u.soLuotChon())
                                    .append(" lượt chọn")
                                    .append(
                                            "DUOC_CHON".equals(u.ketQua())
                                                    ? " — được chọn"
                                                    : "DONG_PHIEU".equals(u.ketQua())
                                                            ? " — đồng phiếu"
                                                            : ""));
            noiDung.append("\n").append(ketQua);
            if (!muc.ketQuaHopNhat().isEmpty()) {
                noiDung
                        .append("\n")
                        .append(muc.ketQuaCuoi()
                                        ? "Kết quả chung cuộc: "
                                        : "Kết quả vòng sau phân định: ")
                        .append(muc
                                        .ketQuaHopNhat()
                                        .stream()
                                        .map(BauChonResponses.NguoiTrungVong::hoTen)
                                        .collect(java.util.stream.Collectors.joining("; ")));
            }
            if (daDung) {
                noiDung
                        .append("\nLý do dừng: ")
                        .append(java.util.Objects
                                        .toString(v.lyDoDung(), "")
                                        .strip()
                                        .replaceAll("\\s+", " "));
            }
            danhSach.add(
                            new GoiY(
                                    "BC-" + v.vongBauId(),
                                    "BAU_CHON",
                                    tieuDe,
                                    thamGia,
                                    ketQua,
                                    noiDung.toString(),
                                    canhBao,
                                    canhBao.stream().anyMatch(c -> !c.startsWith("Đồng phiếu"))));
        }
    }
}
