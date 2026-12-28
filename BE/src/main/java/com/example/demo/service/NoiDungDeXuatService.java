package com.example.demo.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.example.demo.dto.ThongTinBoSungDeXuatDto;
import com.example.demo.dto.request.TaoDeXuatCuocHopRequest;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.DeXuatCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThongTinBoSungDeXuat;

/** Đồng bộ nội dung đề xuất với danh sách thời gian và thành phần tham dự. */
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
            ThongTinBoSungDeXuatDto thongTin = request.getThongTinDeXuat();
            ThongTinBoSungDeXuat cu = deXuat.getThongTinBoSung();
            ThongTinBoSungDeXuat moi = thongTin.denHoSo(request.getLoaiHinh());
            List<Integer> idsCuBatBuoc = deXuat.idsThanhPhan("BAT_BUOC");
            List<Integer> idsCuNamThongTin = deXuat.idsThanhPhan("TUY_CHON");
            boolean cungBatBuoc = cu != null
                    && java.util.Objects
                            .equals(cu.getThanhPhanBatBuoc(), moi.getThanhPhanBatBuoc());
            boolean cungNamThongTin = cu != null
                    && java.util.Objects
                            .equals(cu.getThanhPhanTuyChon(), moi.getThanhPhanTuyChon());
            List<Integer> idsBatBuoc;
            if (thongTin.idsBatBuoc() == null && cungBatBuoc) {
                idsBatBuoc = idsCuBatBuoc;
            } else {
                idsBatBuoc = thongTin.idsBatBuoc();
            }
            List<Integer> idsNamThongTin;
            if (thongTin.idsNamThongTin() == null && cungNamThongTin) {
                idsNamThongTin = idsCuNamThongTin;
            } else {
                idsNamThongTin = thongTin.idsNamThongTin();
            }
            try {
                HashSet<Integer> daChon = new HashSet<Integer>();
                kiemTraDinhDanh(idsBatBuoc,
                        moi.getThanhPhanBatBuoc(),
                        daChon,
                        cungBatBuoc && java.util.Objects.equals(idsBatBuoc, idsCuBatBuoc));
                kiemTraDinhDanh(idsNamThongTin,
                        moi.getThanhPhanTuyChon(),
                        daChon,
                        cungNamThongTin
                                && java.util.Objects.equals(idsNamThongTin, idsCuNamThongTin));
                deXuat.setThongTinBoSung(moi);
                deXuat.ganDinhDanhThanhPhan("BAT_BUOC", idsBatBuoc);
                deXuat.ganDinhDanhThanhPhan("TUY_CHON", idsNamThongTin);
            } catch (IllegalArgumentException ex) {
                throw new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.BAD_REQUEST,
                        ex.getMessage());
            }
        }
    }

    private void kiemTraDinhDanh(
            List<Integer> ids, String text, Set<Integer> daChon, boolean giuBanChupCu) {
        if (ids == null) {
            return;
        }
        List<String> dong = text == null ? List.<String>of() : tachDongCoNoiDung(text);
        if (dong.size() != ids.size()) {
            throw new IllegalArgumentException("Danh sách thành phần không khớp");
        }
        for (int i = 0; i < ids.size(); i++) {
            Integer id = ids.get(i);
            if (id == null)
                continue; // Dòng chọn phòng ban, không phải định danh cá nhân.
            if (!daChon.add(id)) {
                throw new IllegalArgumentException("Một người không thể thuộc hai loại thành phần");
            }
            if (giuBanChupCu)
                continue; // Không thay đổi thành phần khi chỉ sửa thời gian/nội dung.
            NguoiDung nguoiDung = nguoiDungRepository
                    .findById(id)
                    .orElseThrow(
                            () -> new IllegalArgumentException(
                                    "Không tìm thấy thành viên đã chọn"));
            if (!dong.get(i).equals(QuyTacLoiMoiHop.banChupNguoiDung(nguoiDung))) {
                throw new IllegalArgumentException(
                        "Thông tin thành viên đã thay đổi. Vui lòng tải lại danh mục và chọn lại");
            }
        }
    }

    private List<String> tachDongCoNoiDung(String text) {
        List<String> ketQua = new ArrayList<>();
        for (String giaTri : text.split("\\R")) {
            if (giaTri.isBlank()) {
                continue;
            }
            String giaTriChuan = giaTri.strip();
            ketQua.add(giaTriChuan);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
