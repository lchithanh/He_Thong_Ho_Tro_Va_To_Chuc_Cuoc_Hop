package com.example.demo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "ai_phien_am_cuoc_hop")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AiPhienAmCuocHop {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "phien_am_id", nullable = false)
    private Integer phienAmId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ghi_am_id", nullable = false)
    private AiGhiAmCuocHop ghiAm;

    @Column(name = "nguoi_yeu_cau_id", nullable = false)
    private Integer nguoiYeuCauId;

    @Column(name = "model", nullable = false, length = 100)
    private String model;

    @Column(name = "noi_dung_goc", nullable = false, columnDefinition = "longtext")
    private String noiDungGoc;

    @Column(name = "noi_dung_hieu_chinh", columnDefinition = "longtext")
    private String noiDungHieuChinh;

    @Column(name = "phien_ban", nullable = false)
    private Integer phienBan;

    @Column(name = "nguoi_hieu_chinh_id")
    private Integer nguoiHieuChinhId;

    @Column(name = "ngay_hieu_chinh")
    private LocalDateTime ngayHieuChinh;

    @Column(name = "prompt_tokens")
    private Integer promptTokens;

    @Column(name = "output_tokens")
    private Integer outputTokens;

    @Column(name = "total_tokens")
    private Integer totalTokens;

    @Column(name = "ngay_tao", nullable = false, insertable = false, updatable = false)
    private LocalDateTime ngayTao;
}
