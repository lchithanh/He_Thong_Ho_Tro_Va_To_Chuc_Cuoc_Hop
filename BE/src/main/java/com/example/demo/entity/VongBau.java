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
@Table(name = "vong_bau")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class VongBau {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "vong_bau_id", nullable = false)
    private Integer vongBauId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cuoc_bau_id", nullable = false)
    private CuocBau cuocBau;

    @Column(name = "vong_truoc_id")
    private Integer vongTruocId;

    @Column(name = "so_vong", nullable = false)
    private Integer soVong;

    @Column(name = "so_lua_chon_moi_phieu", nullable = false)
    private Integer soLuaChonMoiPhieu;

    @Column(name = "so_nguoi_duoc_chon", nullable = false)
    private Integer soNguoiDuocChon;

    @Column(name = "trang_thai", nullable = false, length = 25)
    private String trangThai;

    @Column(name = "kieu_lua_chon", nullable = false, length = 16)
    private String kieuLuaChon;

    @Column(name = "ly_do_dung", length = 500)
    private String lyDoDung;
}
