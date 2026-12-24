package com.example.demo.dto.response;

import java.util.List;

public final class BauChonResponses {
    private BauChonResponses() {
    }

    public record Nguoi(Integer nguoiDungId, String hoTen) {
    }

    public record UngVien(Integer ungVienId, String hoTen, Integer soLuotChon, String ketQua) {
    }

    public record CuocBau(
            Integer cuocBauId,
            String tieuDe,
            boolean choDeCu,
            String trangThaiDeCu,
            int gioiHanDeCu,
            String kieuDeCu,
            String lyDoHuyDeCu,
            String cheDoBauChon) {
    }

    public record DeCu(
            Integer ungVienId,
            Integer nguoiDungId,
            String hoTen,
            String donVi,
            String chucVu,
            String trangThai,
            String lyDo,
            int soNguoiDeCu,
            boolean doToiDeCu) {
    }

    public record Vong(
            Integer vongBauId,
            Integer cuocBauId,
            Integer vongTruocId,
            int soVong,
            int soLuaChonMoiPhieu,
            int soNguoiDuocChon,
            String trangThai,
            String kieuLuaChon,
            String lyDoDung) {
    }

    public record ThongKeVong(int soCuTri, int soDaBoPhieu) {
    }

    public record PhieuCongKhai(Integer nguoiDungId, String hoTen, Integer ungVienId) {
    }

    public record ChiTietVong(
            Vong vong,
            List<UngVien> ungVien,
            boolean duocBoPhieu,
            boolean daBoPhieu,
            ThongKeVong thongKe,
            List<Integer> cuTriBauPhu,
            List<PhieuCongKhai> phieuCongKhai) {
        public ChiTietVong(
                Vong vong,
                List<UngVien> ungVien,
                boolean duocBoPhieu,
                boolean daBoPhieu,
                ThongKeVong thongKe) {
            this(vong, ungVien, duocBoPhieu, daBoPhieu, thongKe, List.of(), List.of());
        }
    }

    public record NguoiTrungVong(Integer ungVienId, String hoTen, Integer vongXacDinhId) {
    }

    public record KetQuaVong(
            int soVong,
            Integer vongGocId,
            String trangThai,
            List<NguoiTrungVong> nguoiDuocChon,
            List<Integer> luotIds,
            String loi) {
    }

    public record KetQuaCuocBau(
            List<KetQuaVong> cacVong,
            boolean daHoanTat,
            List<NguoiTrungVong> ketQuaCuoi,
            String loi) {
    }

    public record ChiTietCuocBau(
            CuocBau cuocBau,
            List<ChiTietVong> cacVong,
            List<DeCu> deCu,
            boolean duocDeCu,
            List<Integer> cuTriDeCuIds,
            KetQuaCuocBau ketQuaTongHop) {
    }

    public record DuLieu(
            boolean laChuTri,
            List<Nguoi> thanhVien,
            List<Nguoi> ungVienCoTheChon,
            List<ChiTietCuocBau> cuocBau) {
    }

    public record LuotCanBau(Integer vongId, String tieuDe, Integer cuocHopId) {
    }
}
