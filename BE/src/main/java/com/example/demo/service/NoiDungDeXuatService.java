package com.example.demo.service;

import com.example.demo.dto.request.TaoDeXuatCuocHopRequest;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.DeXuatCuocHop;
import org.springframework.stereotype.Service;

/** Updates the proposal snapshot and normalized time/participant collections. */
@Service
@lombok.RequiredArgsConstructor
public class NoiDungDeXuatService {
    private final com.example.demo.repository.NguoiDungRepository nguoiDungRepository;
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
            var thongTin = request.getThongTinDeXuat();
            deXuat.setThongTinBoSung(thongTin.denHoSo(request.getLoaiHinh()));
            try {
                var daChon = new java.util.HashSet<Integer>();
                kiemTraDinhDanh(thongTin.idsBatBuoc(), thongTin.thanhPhanBatBuoc(), daChon);
                kiemTraDinhDanh(thongTin.idsNamThongTin(), thongTin.thanhPhanTuyChon(), daChon);
                deXuat.ganDinhDanhThanhPhan("BAT_BUOC", thongTin.idsBatBuoc());
                deXuat.ganDinhDanhThanhPhan("TUY_CHON", thongTin.idsNamThongTin());
            } catch (IllegalArgumentException ex) {
                throw new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.BAD_REQUEST, ex.getMessage());
            }
        }
    }

    private void kiemTraDinhDanh(java.util.List<Integer> ids, String text, java.util.Set<Integer> daChon) {
        if (ids == null) return;
        var dong = text == null ? java.util.List.<String>of() : java.util.Arrays.stream(text.split("\\R"))
                .filter(s -> !s.isBlank()).map(String::strip).toList();
        if (dong.size() != ids.size()) throw new IllegalArgumentException("Danh sách thành phần không khớp");
        for (int i = 0; i < ids.size(); i++) {
            Integer id = ids.get(i);
            if (id == null) continue; // Dòng chọn phòng ban, không phải định danh cá nhân.
            if (!daChon.add(id)) throw new IllegalArgumentException("Một người không thể thuộc hai loại thành phần");
            var nd = nguoiDungRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy thành viên đã chọn"));
            if (!dong.get(i).equals(QuyTacLoiMoiHop.banChupNguoiDung(nd))) {
                throw new IllegalArgumentException("Thông tin thành viên đã thay đổi. Vui lòng tải lại danh mục và chọn lại");
            }
        }
    }
}
