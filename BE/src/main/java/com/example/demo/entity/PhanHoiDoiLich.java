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
@Table(name = "phan_hoi_doi_lich")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PhanHoiDoiLich {
    @Column(name = "lich_hop_id", nullable = false)
    private Integer lichHopId;

    @Column(name = "nguoi_dung_id")
    private Integer nguoiDungId;

    @Column(name = "dong_y")
    private Boolean dongY;

    @Column(name = "thoi_gian_phan_hoi")
    private LocalDateTime thoiGianPhanHoi;

    @Column(name = "bat_buoc")
    private Boolean batBuoc;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "phan_hoi_id", nullable = false)
    private Long phanHoiId;

    @Column(name = "khach_moi_cuoc_hop_id")
    private Integer khachMoiCuocHopId;
}
