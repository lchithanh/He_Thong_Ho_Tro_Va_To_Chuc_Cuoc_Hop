package com.example.demo.model;

import com.example.demo.dto.response.BauChonResponses.NguoiTrungVong;
import com.example.demo.dto.response.BauChonResponses.ThongKeVong;
import com.example.demo.dto.response.BauChonResponses.UngVien;
import com.example.demo.dto.response.BauChonResponses.Vong;
import java.util.List;

public final class BauChonModel {
    private BauChonModel() {
    }

    public record UngVienVong(Integer ungVienId, String hoTen) {
    }

    public record TongHopVong(
            String tieuDe,
            Vong vong,
            List<UngVien> ungVien,
            ThongKeVong thongKe,
            boolean ketQuaCuoi,
            boolean phanDinh,
            String cheDoBauChon,
            List<NguoiTrungVong> ketQuaHopNhat,
            String loiTongHop) {
        public TongHopVong(
                String tieuDe,
                Vong vong,
                List<UngVien> ungVien,
                ThongKeVong thongKe,
                boolean ketQuaCuoi,
                boolean phanDinh,
                String cheDoBauChon) {
            this(tieuDe, vong, ungVien, thongKe, ketQuaCuoi, phanDinh, cheDoBauChon, List.of(),
                    null);
        }

        public TongHopVong(
                String tieuDe,
                Vong vong,
                List<UngVien> ungVien,
                ThongKeVong thongKe,
                boolean ketQuaCuoi,
                boolean phanDinh) {
            this(tieuDe, vong, ungVien, thongKe, ketQuaCuoi, phanDinh, "LICH_SU");
        }
    }
}
