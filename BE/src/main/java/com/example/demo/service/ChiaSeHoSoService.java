package com.example.demo.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.CuocHopDangDienRaResponse;
import com.example.demo.dto.response.HoSoPhongHopResponses.HoSo;
import com.example.demo.dto.response.HoSoPhongHopResponses.VanBan;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ChiaSeHoSoService {
    private final ThanhVienCuocHopService phongHop;
    private final HoSoPhongHopService hoSo;
    private final CuocHopRepository cuocHop;
    private final ThanhVienCuocHopRepository thanhVien;
    private final ThongBaoService thongBao;

    @Transactional
    public int gui(Integer id, Integer nguoiGui) {
        HoSo duLieu = kiemTraGuiThongBao(id, nguoiGui);
        CuocHop hop = cuocHop.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        List<NguoiDung> ds = nguoiNhanNoiBo(id, nguoiGui);
        ds.removeIf(nguoi -> !phongHop.duocXemCaHai(hop, nguoi.getNguoiDungId()));
        if (ds.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không có thành viên đủ điều kiện nhận");
        }
        thongBao.gui(hop, nguoiGui, "HO_SO_SAU_HOP", "Hồ sơ cuộc họp " + hop.getTieuDe(),
                "Mở hồ sơ để xem Biên bản v" + duLieu.bienBan().hieuLuc().phienBan()
                        + " và Kết luận v" + duLieu.ketLuan().hieuLuc().phienBan() + ".",
                ds.toArray(new NguoiDung[0]));
        return ds.size();
    }

    HoSo kiemTraQuyen(Integer id, Integer nguoiGui) {
        CuocHopDangDienRaResponse phong = phongHop.layPhongHop(id, nguoiGui);
        if (!phong.laChuTri() && !phong.laThuKyToChuc() && !phongHop.quanLyHoSo(id, nguoiGui)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Chỉ chủ trì hoặc thư ký tổ chức được gửi thông báo hồ sơ");
        }
        if (!"DA_KET_THUC".equals(phong.trangThai())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cuộc họp chưa kết thúc");
        }
        return hoSo.xem(id, nguoiGui);
    }

    private HoSo kiemTraGuiThongBao(Integer id, Integer nguoiGui) {
        HoSo duLieu = kiemTraQuyen(id, nguoiGui);
        if (!hienHanh(duLieu.bienBan()) || !hienHanh(duLieu.ketLuan())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cần đủ biên bản và kết luận đã phát hành, còn hiệu lực");
        }
        return duLieu;
    }

    List<NguoiDung> nguoiNhanNoiBo(Integer id, Integer nguoiGui) {
        // Không nhận URL, tài khoản hay nội dung tùy ý từ trình duyệt.
        List<NguoiDung> ds = new ArrayList<>();
        for (ThanhVienCuocHop tv : thanhVien.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(id)) {
            if (!ThanhVienCuocHopService.coLoiMoiHopLe(tv)) {
                continue;
            }
            NguoiDung nguoi = tv.getNguoiDung();
            if (!Objects.equals(nguoiGui, nguoi.getNguoiDungId())
                    && NguoiDungHienTaiService.dangHoatDong(nguoi)) {
                ds.add(nguoi);
            }
        }
        return ds;
    }

    static boolean hienHanh(VanBan vb) {
        return vb != null && vb.coTheXem() && "DA_PHAT_HANH".equals(vb.trangThai())
                && vb.hieuLuc() != null && "HIEN_HANH".equals(vb.hieuLuc().trangThai());
    }
}
