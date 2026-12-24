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
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "cuoc_bau")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CuocBau {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "cuoc_bau_id", nullable = false)
    private Integer cuocBauId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cuoc_hop_id", nullable = false)
    private CuocHop cuocHop;

    @Column(name = "tieu_de", nullable = false, length = 255)
    private String tieuDe;

    @Column(name = "nguoi_tao_id", nullable = false)
    private Integer nguoiTaoId;

    @Column(name = "cho_de_cu", nullable = false)
    private Boolean choDeCu;

    @Column(name = "trang_thai_de_cu", nullable = false, length = 20)
    private String trangThaiDeCu;

    @Column(name = "gioi_han_de_cu", nullable = false)
    private Integer gioiHanDeCu;

    @Column(name = "kieu_de_cu", nullable = false, length = 10)
    private String kieuDeCu;

    @Column(name = "ly_do_huy_de_cu", length = 500)
    private String lyDoHuyDeCu;

    @Column(name = "che_do_bau_chon", nullable = false, length = 20)
    private String cheDoBauChon;
}
