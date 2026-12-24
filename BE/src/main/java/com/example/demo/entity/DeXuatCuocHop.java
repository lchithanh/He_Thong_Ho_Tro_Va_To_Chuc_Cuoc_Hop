package com.example.demo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.MapKeyColumn;
import jakarta.persistence.Embeddable;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.HashMap;
import java.util.List;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.stream.Collectors;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "de_xuat_cuoc_hop")
@Getter
@NoArgsConstructor
public class DeXuatCuocHop {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "de_xuat_id")
    private Integer deXuatId;

    @Setter
    @Column(name = "ly_do_gui_muon", length = 1000)
    private String lyDoGuiMuon;

    @Column(name = "tieu_de", nullable = false, length = 255)
    private String tieuDe;

    @Column(name = "muc_tieu", columnDefinition = "TEXT")
    private String mucTieu;

    @Column(name = "noi_dung_du_kien", columnDefinition = "LONGTEXT")
    private String noiDungDuKien;

    @Setter
    @Column(name = "thoi_luong_du_kien_phut")
    private Integer thoiLuongDuKienPhut;

    @Embedded
    private ThongTinBoSungDeXuat thongTinBoSung;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "thoi_gian_de_xuat", joinColumns = @JoinColumn(name = "de_xuat_id"))
    @MapKeyColumn(name = "thu_tu", columnDefinition = "tinyint unsigned")
    @Column(name = "bat_dau", nullable = false)
    private Map<Integer, LocalDateTime> thoiGianDeXuat = new HashMap<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "thanh_phan_de_xuat", joinColumns = @JoinColumn(name = "de_xuat_id"))
    private List<ThanhPhan> thanhPhanDeXuat = new ArrayList<>();

    @Embeddable
    @NoArgsConstructor
    public static class ThanhPhan {
        @Column(name = "loai", nullable = false)
        private String loai;
        @Column(name = "thu_tu", nullable = false)
        private Integer thuTu;
        @Column(name = "noi_dung_chup", nullable = false, columnDefinition = "TEXT")
        private String noiDung;
        @Column(name = "nguoi_dung_id")
        private Integer nguoiDungId;

        ThanhPhan(String loai, int thuTu, String noiDung) {
            this.loai = loai;
            this.thuTu = thuTu;
            this.noiDung = noiDung;
        }
    }

    public ThongTinBoSungDeXuat getThongTinBoSung() {
        var t = thongTinBoSung;
        if (t == null && thoiGianDeXuat.isEmpty() && thanhPhanDeXuat.isEmpty())
            return null;
        if (t == null)
            t = new ThongTinBoSungDeXuat();
        return new ThongTinBoSungDeXuat(
                t.getKetQuaKyVong(),
                thoiGianDeXuat.get(1),
                thoiGianDeXuat.get(2),
                thoiGianDeXuat.get(3),
                t.getDiaDiemDeXuat(),
                t.getNenTangTrucTuyen(),
                t.getLienKetTrucTuyen(),
                t.getHuongDanTrucTuyen(),
                thanhPhan("BAT_BUOC"),
                thanhPhan("TUY_CHON"),
                t.getYeuCauChuanBi(),
                t.getLienKetTaiLieu());
    }

    public void setThongTinBoSung(ThongTinBoSungDeXuat t) {
        thongTinBoSung = t;
        thoiGianDeXuat.clear();
        thanhPhanDeXuat.clear();
        if (t == null)
            return;
        LocalDateTime[] moc = { t.getBatDauDeXuat1(), t.getBatDauDeXuat2(), t.getBatDauDeXuat3() };
        for (int i = 0; i < moc.length; i++)
            if (moc[i] != null)
                thoiGianDeXuat.put(i + 1, moc[i]);
        themThanhPhan("BAT_BUOC", t.getThanhPhanBatBuoc());
        themThanhPhan("TUY_CHON", t.getThanhPhanTuyChon());
    }

    private void themThanhPhan(String loai, String text) {
        if (text == null)
            return;
        int thuTu = 1;
        for (String dong : text.split("\\R")) {
            if (!dong.isBlank())
                thanhPhanDeXuat.add(new ThanhPhan(loai, thuTu++, dong.strip()));
        }
    }

    /** Ordered identity snapshot; null entries represent department or legacy text rows. */
    public List<Integer> idsThanhPhan(String loai) {
        return thanhPhanDeXuat
                .stream()
                .filter(p -> loai.equals(p.loai))
                .sorted(Comparator.comparingInt(p -> p.thuTu))
                .map(p -> p.nguoiDungId)
                .toList();
    }

    /** Gắn định danh của thành phần cá nhân; các dòng phòng ban vẫn chỉ là mô tả. */
    public void ganDinhDanhThanhPhan(String loai, List<Integer> ids) {
        if (ids == null)
            return;
        var cacDong = thanhPhanDeXuat
                .stream()
                .filter(p -> loai.equals(p.loai))
                .sorted(Comparator.comparingInt(p -> p.thuTu))
                .toList();
        if (cacDong.size() != ids.size())
            throw new IllegalArgumentException("Danh sách định danh không khớp thành phần đề xuất");
        for (int i = 0; i < ids.size(); i++)
            cacDong.get(i).nguoiDungId = ids.get(i);
    }

    /** Ưu tiên ID; hồ sơ cũ chỉ đối chiếu toàn bộ chuỗi họ tên · đơn vị · chức vụ. */
    public String loaiThamDuDeXuat(Integer nguoiDungId, String banChup) {
        if (nguoiDungId == null)
            return null;
        var theoId = thanhPhanDeXuat
                .stream()
                .filter(p -> nguoiDungId.equals(p.nguoiDungId))
                .toList();
        var khop = theoId.isEmpty()
                ? thanhPhanDeXuat
                        .stream()
                        .filter(
                                p -> p.nguoiDungId == null
                                        && banChup != null
                                        && banChup.equals(p.noiDung))
                        .toList()
                : theoId;
        if (khop.isEmpty())
            return null;
        if (khop.stream().anyMatch(p -> "BAT_BUOC".equals(p.loai)))
            return "BAT_BUOC";
        return khop.stream().anyMatch(p -> "TUY_CHON".equals(p.loai)) ? "NAM_THONG_TIN" : null;
    }

    private String thanhPhan(String loai) {
        String text = thanhPhanDeXuat
                .stream()
                .filter(p -> loai.equals(p.loai))
                .sorted(Comparator.comparingInt(p -> p.thuTu))
                .map(p -> p.noiDung)
                .collect(Collectors.joining("\n"));
        return text.isEmpty() ? null : text;
    }

    @Column(name = "loai_hinh", nullable = false, length = 20)
    private String loaiHinh;

    @Column(name = "pham_vi_cuoc_hop", nullable = false, length = 30)
    private String phamViCuocHop;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "phong_ban_chu_tri_id")
    private PhongBan phongBanChuTri;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "nguoi_tao_id", nullable = false)
    private NguoiDung nguoiTao;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "nguoi_de_xuat_id", nullable = false)
    private NguoiDung nguoiDeXuat;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "nguoi_chu_tri_de_nghi_id")
    private NguoiDung nguoiChuTriDeNghi;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "thu_ky_de_nghi_id")
    private NguoiDung thuKyDeNghi;

    @Column(name = "co_khach_moi_ben_ngoai", nullable = false)
    private boolean coKhachMoiBenNgoai;

    @Column(name = "trang_thai", nullable = false, length = 30)
    private String trangThai;

    @Column(name = "buoc_xu_ly_hien_tai", nullable = false, length = 35)
    private String buocXuLyHienTai;

    public void capNhatTuHoSo(CuocHop cuocHop) {
        tieuDe = cuocHop.getTieuDe();
        mucTieu = cuocHop.getMucTieu();
        noiDungDuKien = cuocHop.getNoiDungDuKien();
        loaiHinh = cuocHop.getLoaiHinh();
        phamViCuocHop = cuocHop.getPhamViCuocHop();
        phongBanChuTri = cuocHop.getPhongBanChuTri();
        nguoiTao = cuocHop.getNguoiTao();
        nguoiDeXuat = cuocHop.getNguoiDeXuat();
        nguoiChuTriDeNghi = cuocHop.getNguoiChuTri();
        thuKyDeNghi = cuocHop.getThuKyCuocHop();
        coKhachMoiBenNgoai = Boolean.TRUE.equals(cuocHop.getCoKhachMoiBenNgoai());
        ghiNhanBuocXuLy(cuocHop);
    }

    public void ghiNhanBuocXuLy(CuocHop cuocHop) {
        trangThai = cuocHop.getTrangThai();
        buocXuLyHienTai = cuocHop.getBuocXuLyHienTai();
    }
}
