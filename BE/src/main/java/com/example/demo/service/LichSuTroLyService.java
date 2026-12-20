package com.example.demo.service;

import com.example.demo.dto.response.LichSuTroLyResponses.Lan;

import java.util.List;
import com.example.demo.repository.LichSuTroLyRepository;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class LichSuTroLyService {
    private final LichSuTroLyRepository truyVanLichSuTroLy;

    private static String loaiXuLy(String loai) {
        return switch (loai) {
            case "bien-ban" -> "DU_THAO_BIEN_BAN";
            case "ket-luan" -> "DU_THAO_KET_LUAN";
            default -> throw new IllegalArgumentException("Loại dự thảo không hợp lệ");
        };
    }

    void ghi(int hop, int nd, String loai, String ma, String noiDung) {
        truyVanLichSuTroLy.ghi(hop, nd, loaiXuLy(loai), ma, noiDung);
    }

    List<Lan> xem(int hop, int nd, String loai) {
        return truyVanLichSuTroLy.layLichSu(hop, nd, loaiXuLy(loai));
    }
}
