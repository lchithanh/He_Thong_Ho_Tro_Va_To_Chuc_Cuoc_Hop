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
@Table(name = "cu_tri_de_cu")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@IdClass(CuTriDeCu.Khoa.class)
public class CuTriDeCu {
    public record Khoa(Integer cuocBauId, Integer nguoiDungId) implements Serializable {
    }

    @Id
    @Column(name = "cuoc_bau_id", nullable = false)
    private Integer cuocBauId;

    @Id
    @Column(name = "nguoi_dung_id", nullable = false)
    private Integer nguoiDungId;
}
