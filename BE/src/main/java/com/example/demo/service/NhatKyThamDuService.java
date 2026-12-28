package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.stereotype.Service;
import tools.jackson.databind.json.JsonMapper;

import com.example.demo.dto.response.NhatKyThamDuResponses.Moc;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.NhatKyHeThong;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.NhatKyHeThongRepository;

import lombok.RequiredArgsConstructor;

/** Nhật ký điểm danh nội bộ, lưu cùng giao dịch nghiệp vụ trong bảng nhật ký hệ thống hiện có. */
@Service
@RequiredArgsConstructor
public class NhatKyThamDuService {
    private static final String DOI_TUONG = "THAM_DU_CUOC_HOP";
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private final NhatKyHeThongRepository repository;

    void ghi(
            Integer cuocHopId,
            Integer nguoiDungId,
            Integer actorId,
            NguoiDung actor,
            ThanhVienCuocHop thanhVien,
            String hanhDong,
            LocalDateTime thoiDiemHienTai,
            LocalDateTime roiLucTruoc) {
        NguoiDung nguoiDung = thanhVien.getNguoiDung();
        Moc moc = new Moc(
                nguoiDungId,
                nguoiDung == null ? null : nguoiDung.getHoTen(),
                hanhDong,
                thoiDiemHienTai.toString(),
                actorId,
                roiLucTruoc == null ? null : roiLucTruoc.toString());
        NhatKyHeThong row = new NhatKyHeThong();
        row.setNguoiDung(actor);
        row.setDoiTuong(DOI_TUONG);
        row.setDoiTuongId(cuocHopId);
        row.setHanhDong(hanhDong);
        row.setChiTiet(JSON.writeValueAsString(moc));
        repository.save(row);
    }

    List<Moc> lay(Integer cuocHopId) {
        List<Moc> ketQua = new ArrayList<>();
        for (NhatKyHeThong nhatKyHeThong :
                repository.findByDoiTuongAndDoiTuongIdOrderByNhatKyIdDesc(DOI_TUONG, cuocHopId)) {
            Moc moc = JSON.readValue(nhatKyHeThong.getChiTiet(), Moc.class);
            ketQua.add(moc);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
