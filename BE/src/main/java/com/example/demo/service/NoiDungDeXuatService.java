package com.example.demo.service;

import com.example.demo.dto.request.TaoDeXuatCuocHopRequest;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.DeXuatCuocHop;
import org.springframework.stereotype.Service;

/** Updates the proposal snapshot and normalized time/participant collections. */
@Service
public class NoiDungDeXuatService {
    void luuNoiDungDeXuat(CuocHop cuocHop, TaoDeXuatCuocHopRequest request) {
        DeXuatCuocHop deXuat = cuocHop.getDeXuat();
        if (deXuat == null) {
            deXuat = new DeXuatCuocHop();
            cuocHop.setDeXuat(deXuat);
        }
        deXuat.capNhatTuHoSo(cuocHop);
        if (request.getThoiLuongDuKienPhut() != null) {
            deXuat.setThoiLuongDuKienPhut(request.getThoiLuongDuKienPhut());
        }
        if (request.getThongTinDeXuat() != null) {
            deXuat.setThongTinBoSung(request.getThongTinDeXuat().denHoSo(request.getLoaiHinh()));
        }
    }

}
