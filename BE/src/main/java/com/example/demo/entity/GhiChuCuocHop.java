package com.example.demo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "ghi_chu_cuoc_hop")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class GhiChuCuocHop {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ghi_chu_id", nullable = false)
    private Integer ghiChuId;

    @Column(name = "cuoc_hop_id", nullable = false)
    private Integer cuocHopId;

    @Column(name = "chu_de", nullable = false, length = 255)
    private String chuDe;

    @Column(name = "nguoi_phat_bieu", length = 190)
    private String nguoiPhatBieu;

    @Column(name = "y_kien_chinh", nullable = false, columnDefinition = "text")
    private String yKienChinh;

    @Column(name = "noi_dung_chot", nullable = false, columnDefinition = "text")
    private String noiDungChot;

    @Column(name = "phien_ban", nullable = false)
    private Integer phienBan;

    @Column(name = "nguon_ai", columnDefinition = "json")
    private String nguonAi;
}
