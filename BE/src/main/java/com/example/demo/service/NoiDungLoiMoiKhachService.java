package com.example.demo.service;

import org.springframework.http.HttpStatus;
import com.example.demo.repository.NoiDungLoiMoiKhachRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.dto.request.NoiDungThuMoi;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.dto.response.KhachNgoaiCuocHopResponses.ThuMoiCongBo;
import com.example.demo.dto.response.KhachNgoaiCuocHopResponses.TepCongBo;
import lombok.RequiredArgsConstructor;

/** Persistence of invitation content and attachments within the guest invitation. */
@Service
@RequiredArgsConstructor
public class NoiDungLoiMoiKhachService {
    private final NoiDungLoiMoiKhachRepository truyVanNoiDungLoiMoiKhach;

    TepCongBo taiGiayMoi(KhachMoiCuocHop loiMoi) {
        return truyVanNoiDungLoiMoiKhach
                .taiGiayMoi(loiMoi.getKhachMoiCuocHopId())
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy tệp giấy mời"));
    }

    ThuMoiCongBo thuMoi(KhachMoiCuocHop loiMoi) {
        return truyVanNoiDungLoiMoiKhach.thuMoi(loiMoi.getKhachMoiCuocHopId()).orElse(null);
    }

    void luuNoiDungThuMoi(
            KhachMoiCuocHop loiMoi,
            String tieuDe,
            NoiDungThuMoi thuMoi,
            TepThuMoi tep) {
        truyVanNoiDungLoiMoiKhach
                .luuNoiDungThuMoi(
                        loiMoi.getKhachMoiCuocHopId(),
                        tieuDe,
                        thuMoi.noiDung() == null || thuMoi.noiDung().isBlank()
                                ? "Trân trọng kính mời bạn tham dự cuộc họp."
                                : thuMoi.noiDung().strip(),
                        tep == null ? null : tep.tenTep(),
                        tep == null ? null : tep.kieuTep(),
                        tep == null ? null : tep.noiDung());
    }

}
