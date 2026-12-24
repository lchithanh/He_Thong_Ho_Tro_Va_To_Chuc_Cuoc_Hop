package com.example.demo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import java.io.Serializable;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "ung_vien_vong_bau")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@IdClass(UngVienVongBau.Khoa.class)
public class UngVienVongBau {
    public record Khoa(Integer vongBauId, Integer ungVienId) implements Serializable {
    }

    @Id
    @Column(name = "vong_bau_id", nullable = false)
    private Integer vongBauId;

    @Id
    @Column(name = "ung_vien_id", nullable = false)
    private Integer ungVienId;

    @Column(name = "ho_ten", nullable = false, length = 255)
    private String hoTen;

    @Column(name = "so_luot_chon")
    private Integer soLuotChon;

    @Column(name = "ket_qua", length = 20)
    private String ketQua;
}
