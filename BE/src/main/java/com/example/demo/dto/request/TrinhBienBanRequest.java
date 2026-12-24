package com.example.demo.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class TrinhBienBanRequest {

    private String ghiChuTrinh;
    private Boolean kiemTraBanGoc;
    private String tieuDeGoc;
    private String noiDungGoc;
}
