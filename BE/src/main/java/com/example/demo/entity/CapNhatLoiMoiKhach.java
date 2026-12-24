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
@Table(name = "cap_nhat_loi_moi_khach")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CapNhatLoiMoiKhach {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "cap_nhat_id", nullable = false)
    private Long capNhatId;

    @Column(name = "khach_moi_cuoc_hop_id", nullable = false)
    private Integer khachMoiCuocHopId;

    @Column(name = "ma_truy_cap_sha256", nullable = false, columnDefinition = "char(64)")
    private String maTruyCapSha256;

    @Column(name = "noi_dung", nullable = false, length = 500)
    private String noiDung;

    @Column(name = "ngay_cap_nhat", nullable = false, insertable = false, updatable = false)
    private LocalDateTime ngayCapNhat;
}
