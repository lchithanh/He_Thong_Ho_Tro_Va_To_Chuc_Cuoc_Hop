package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.dto.response.LichSuTroLyResponses.Lan;
import com.example.demo.repository.LichSuTroLyRepository;

import lombok.RequiredArgsConstructor;

/** Ghi và tra cứu các lần sử dụng trợ lý trong phạm vi hồ sơ cuộc họp. */
@Service
@RequiredArgsConstructor
public class LichSuTroLyService {
    private final LichSuTroLyRepository truyVanLichSuTroLy;

    /** Xác định nhóm lịch sử cần tra cứu theo loại yêu cầu của người dùng. */
    private static String loaiXuLy(String loai) {
        return switch (loai) {
        case "bien-ban" -> "DU_THAO_BIEN_BAN";
        case "ket-luan" -> "DU_THAO_KET_LUAN";
        default -> throw new IllegalArgumentException("Loại dự thảo không hợp lệ");
        };
    }

    void ghi(int cuocHopId, int nguoiDungId, String loai, String ma, String noiDung) {
        truyVanLichSuTroLy.ghi(cuocHopId, nguoiDungId, loaiXuLy(loai), ma, noiDung);
    }

    List<Lan> xem(int cuocHopId, int nguoiDungId, String loai) {
        return truyVanLichSuTroLy.layLichSu(cuocHopId, nguoiDungId, loaiXuLy(loai));
    }
}
