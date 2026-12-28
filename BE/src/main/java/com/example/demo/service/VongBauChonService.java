package com.example.demo.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.BauChonRequests.CauHinhVong;
import com.example.demo.dto.response.BauChonResponses.KetQuaCuocBau;
import com.example.demo.dto.response.BauChonResponses.UngVien;
import com.example.demo.dto.response.BauChonResponses.Vong;
import com.example.demo.dto.response.BauChonResponses;
import com.example.demo.model.BauChonModel.UngVienVong;
import com.example.demo.repository.VongBauChonRepository;
import com.example.demo.repository.VongBauRepository;

import lombok.RequiredArgsConstructor;

/** Tạo vòng bầu, kiểm tra cấu hình và liên kết các lượt phân định với vòng gốc. */
@Service
@RequiredArgsConstructor
public class VongBauChonService {
    private final VongBauChonRepository truyVanVongBauChon;
    private final VongBauRepository vongBauRepository;

    void chotVongGoc(Integer cuocHopId, Vong vongDaChot) {
        // Tính người qua vòng từ từng lượt; không ghi đè ket_qua của bất kỳ ứng viên nào.
        List<QuyTacTongHopBauChon.Luot> luotTam = new ArrayList<>();
        for (Vong vongHienTai : cacVong(vongDaChot.cuocBauId())) {
            if (!(vongHienTai.soVong() == vongDaChot.soVong())) {
                continue;
            }
            luotTam.add(new QuyTacTongHopBauChon.Luot(vongHienTai, ungVien(vongHienTai.vongBauId())));
        }
        List<QuyTacTongHopBauChon.Luot> luot = Collections.unmodifiableList(luotTam);
        BauChonResponses.KetQuaVong kq = QuyTacTongHopBauChon.tongHopVong(luot);
        if (!"DA_CHOT".equals(kq.trangThai())) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chưa thể chốt vòng: " + Objects.toString(kq.loi(), kq.trangThai()));
        }
        for (QuyTacTongHopBauChon.Luot l : luot) {
            if ("CHO_PHAN_DINH".equals(l.vong().trangThai())) {
                capNhatTrangThai(l.vong().vongBauId(), "DA_CHOT");
            }
        }
        int soVongKe = kq.soVong() + 1;
        Optional<CauHinhVong> cauHinh = vongBauRepository.layCauHinh(vongDaChot.cuocBauId(), soVongKe);
        if (cauHinh.isPresent()) {
            List<UngVienVong> duocChonTam = new ArrayList<>();
            for (BauChonResponses.NguoiTrungVong nguoiTrungVong : kq.nguoiDuocChon()) {
                duocChonTam.add(new UngVienVong(nguoiTrungVong.ungVienId(), nguoiTrungVong.hoTen()));
            }
            List<UngVienVong> duocChon = Collections.unmodifiableList(duocChonTam);
            kiemTraCauHinhVong(List.of(cauHinh.get()), duocChon.size());
            taoVong(vongDaChot.cuocBauId(), kq.vongGocId(), soVongKe, cauHinh.get(), duocChon);
        }
    }

    KetQuaCuocBau tongHopCuocBau(Integer cuocBauId, List<Vong> danhSachVong) {
        int soVong = vongBauRepository.demSoVong(cuocBauId);
        return QuyTacTongHopBauChon.tongHop(layLuotTheoVong(danhSachVong), soVong);
    }

    void kiemTraCauHinhVong(List<CauHinhVong> cacVong, int soUngVien) {
        if (cacVong == null || cacVong.isEmpty()) {
            throw loi(HttpStatus.BAD_REQUEST, "Cấu hình ít nhất một vòng bầu");
        }
        int soCoTheChon = soUngVien;
        for (int i = 0; i < cacVong.size(); i++) {
            CauHinhVong vong = cacVong.get(i);
            if (vong == null
                    || vong.soNguoiDuocChon() < 1
                    || vong.soNguoiDuocChon() > soCoTheChon
                    || (i > 0 && vong.soNguoiDuocChon() == soCoTheChon)
                    || !List.of("EXACT_N", "MAX_N", "FREE").contains(vong.kieuLuaChon())
                    || (!"FREE".equals(vong.kieuLuaChon())
                            && (vong.soLuaChonMoiPhieu() < 1
                                    || vong.soLuaChonMoiPhieu() > soCoTheChon))) {
                throw loi(
                        HttpStatus.BAD_REQUEST,
                        "Kiểm tra số suất và số lựa chọn ở vòng " + (i + 1));
            }
            soCoTheChon = vong.soNguoiDuocChon();
        }
    }

    void taoVong(
            Integer cuocBauId,
            Integer vongTruocId,
            int soVong,
            CauHinhVong cauHinh,
            List<UngVienVong> ungVien) {
        GeneratedKeyHolder khoa = new GeneratedKeyHolder();
        truyVanVongBauChon
                .taoVong(cuocBauId,
                        vongTruocId,
                        soVong,
                        cauHinh.soNguoiDuocChon(),
                        "FREE".equals(cauHinh.kieuLuaChon())
                                ? ungVien.size()
                                : cauHinh.soLuaChonMoiPhieu(),
                        cauHinh.kieuLuaChon(),
                        khoa);
        int vongId = Objects.requireNonNull(khoa.getKey()).intValue();
        for (UngVienVong nguoi : ungVien) {
            truyVanVongBauChon.themUngVien(vongId, nguoi.ungVienId(), nguoi.hoTen());
        }
    }

    List<Vong> cacVong(Integer cuocBauId) {
        return vongBauRepository.layCacVong(cuocBauId);
    }

    Vong timVong(Integer cuocHopId, Integer vongId) {
        return vongBauRepository
                .timVong(vongId, cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy vòng bầu"));
    }

    List<UngVien> ungVien(Integer vongId) {
        return vongBauRepository.ungVien(vongId);
    }

    void capNhatTrangThai(Integer vongId, String trangThai) {
        vongBauRepository.capNhatTrangThai(trangThai, vongId);
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }

    private List<QuyTacTongHopBauChon.Luot> layLuotTheoVong(List<Vong> danhSachVong) {
        List<QuyTacTongHopBauChon.Luot> ketQua = new ArrayList<>();
        for (Vong vong : danhSachVong) {
            QuyTacTongHopBauChon.Luot luot =
                    new QuyTacTongHopBauChon.Luot(vong, ungVien(vong.vongBauId()));
            ketQua.add(luot);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
