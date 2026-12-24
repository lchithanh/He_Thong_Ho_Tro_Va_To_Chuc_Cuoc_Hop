package com.example.demo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "lich_su_gui_thong_bao")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LichSuGuiThongBao {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @Column(name = "su_kien", nullable = false)
    private String suKien;

    @Column(name = "lich_hop_id")
    private Integer lichHopId;

    @Column(name = "cuoc_hop_id")
    private Integer cuocHopId;

    @Column(name = "loai", nullable = false, length = 40)
    private String loai;

    @Column(name = "nguoi_nhan_id", nullable = false)
    private Integer nguoiNhanId;

    @Column(name = "trang_thai", nullable = false, length = 10)
    private String trangThai;

    @Column(name = "lan_gui", nullable = false)
    private Integer lanGui;

    @Column(name = "cap_nhat")
    private LocalDateTime capNhat;

    @Column(name = "moc_hop")
    private LocalDateTime mocHop;

    @Column(name = "moc_ngay")
    private Integer mocNgay;
}
