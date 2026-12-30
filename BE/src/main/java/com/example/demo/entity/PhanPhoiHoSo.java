package com.example.demo.entity;

import java.time.LocalDateTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

/** Quyền của một người nhận đối với một phiên bản văn bản. */
@Entity
@Table(name = "phan_phoi_ho_so", uniqueConstraints = {
        @UniqueConstraint(name = "uk_pp_noi_bo", columnNames = {
                "cuoc_hop_id", "loai_van_ban", "phien_ban", "nguoi_dung_id"}),
        @UniqueConstraint(name = "uk_pp_khach", columnNames = {
                "cuoc_hop_id", "loai_van_ban", "phien_ban", "khach_moi_cuoc_hop_id"})
})
@Getter
@Setter
@NoArgsConstructor
public class PhanPhoiHoSo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "phan_phoi_id")
    private Long phanPhoiId;

    @Column(name = "cuoc_hop_id", nullable = false)
    private Integer cuocHopId;

    @Column(name = "nguoi_dung_id")
    private Integer nguoiDungId;

    @Column(name = "khach_moi_cuoc_hop_id")
    private Integer khachMoiCuocHopId;

    @Column(name = "loai_van_ban", nullable = false, length = 20)
    private String loaiVanBan;

    @Column(name = "phien_ban", nullable = false)
    private Integer phienBan;

    @Column(name = "trang_thai", nullable = false, length = 20)
    private String trangThai;

    @Column(name = "ngay_cap")
    private LocalDateTime ngayCap;

    @Column(name = "ngay_thu_hoi")
    private LocalDateTime ngayThuHoi;

    @Column(name = "trang_thai_email", nullable = false, length = 20)
    private String trangThaiEmail;

    @Column(name = "dot_gui_email", length = 36)
    private String dotGuiEmail;

    public String maNguoiNhan() {
        if (nguoiDungId != null) return "tv-" + nguoiDungId;
        return "kh-" + khachMoiCuocHopId;
    }
}
