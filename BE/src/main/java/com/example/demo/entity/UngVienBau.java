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
@Table(name = "ung_vien_bau")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UngVienBau {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ung_vien_id", nullable = false)
    private Integer ungVienId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cuoc_bau_id", nullable = false)
    private CuocBau cuocBau;

    @Column(name = "nguoi_dung_id")
    private Integer nguoiDungId;

    @Column(name = "ho_ten", nullable = false, length = 255)
    private String hoTen;

    @Column(name = "don_vi", nullable = false, length = 255)
    private String donVi;

    @Column(name = "chuc_vu", nullable = false, length = 255)
    private String chucVu;

    @Column(name = "trang_thai", nullable = false, length = 20)
    private String trangThai;

    @Column(name = "ly_do", length = 500)
    private String lyDo;
}
