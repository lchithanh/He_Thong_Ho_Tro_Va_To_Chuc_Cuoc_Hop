package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity
@Table(name = "nghi_su_cuoc_hop")
@Getter
@Setter
public class NghiSuCuocHop {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "nghi_su_id")
    private Integer nghiSuId;
    @Column(name = "cuoc_hop_id", nullable = false)
    private Integer cuocHopId;
    @Column(name = "thu_tu", nullable = false)
    private int thuTu;
    @Column(name = "tieu_de", nullable = false, length = 255)
    private String tieuDe;
    @Column(name = "noi_dung", columnDefinition = "TEXT")
    private String noiDung;
    @Column(name = "thoi_luong_phut")
    private Integer thoiLuongPhut;
    @Column(name = "trang_thai", nullable = false, length = 30)
    private String trangThai;
    @Column(name = "ghi_nhan", columnDefinition = "TEXT")
    private String ghiNhan;
    @Column(name = "bat_dau")
    private LocalDateTime batDau;
    @Column(name = "ket_thuc")
    private LocalDateTime ketThuc;
    @Column(name = "tao_boi", nullable = false)
    private Integer taoBoi;
    @Column(name = "cap_nhat_boi", nullable = false)
    private Integer capNhatBoi;
    @Column(name = "ngay_tao", nullable = false)
    private LocalDateTime ngayTao;
    @Column(name = "ngay_cap_nhat", nullable = false)
    private LocalDateTime ngayCapNhat;
    @Version
    @Column(name = "phien_ban", nullable = false)
    private long phienBan;
}
