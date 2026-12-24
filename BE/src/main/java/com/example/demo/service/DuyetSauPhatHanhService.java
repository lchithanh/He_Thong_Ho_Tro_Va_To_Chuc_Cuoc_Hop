package com.example.demo.service;

import com.example.demo.dto.request.VanBanSauPhatHanhRequests.Lenh;
import com.example.demo.dto.request.VanBanSauPhatHanhRequests.YeuCau;
import com.example.demo.dto.response.VanBanSauPhatHanhResponses.Moc;
import com.example.demo.dto.response.VanBanSauPhatHanhResponses.KetQua;
import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses.TepTaiLieu;
import com.example.demo.entity.CuocHop;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Consumer;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;
import static org.springframework.http.HttpStatus.*;

@Service
@RequiredArgsConstructor
public class DuyetSauPhatHanhService {
    private static final ObjectMapper JSON = new ObjectMapper();
    private final CuocHopRepository meetings;
    private final BienBanCuocHopRepository minutes;
    private final KetLuanCuocHopRepository conclusions;
    private final VanBanSauPhatHanhService vanBan;
    private final NguoiDungHienTaiService users;
    private final PhanCongXuLyKeHoachService phanCong;
    private final ThongBaoService thongBao;
    private final CapNhatHoSoRealtime realtime;
    private final TepDieuChinhVanBanService files;

    private record HoSo(LichSuVanBanPhatHanh.HieuLuc hl, String json, Consumer<String> luu) {
        List<Moc> doc() {
            return json == null || json.isBlank()
                    ? List.of()
                    : List.of(JSON.readValue(json, Moc[].class));
        }
    }

    private HoSo mo(Integer id, String loai) {
        if ("bien-ban".equals(loai)) {
            var b = minutes
                    .findByCuocHop_CuocHopId(id)
                    .orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
            daPhatHanh(b.getTrangThai());
            return new HoSo(
                    LichSuVanBanPhatHanh
                            .xem(b.getTieuDe(), b.getNoiDungChinhThuc(), b.getLichSuSauPhatHanh()),
                    b.getXuLySauPhatHanh(),
                    b::setXuLySauPhatHanh);
        }
        if ("ket-luan".equals(loai)) {
            var k = conclusions
                    .findByCuocHop_CuocHopId(id)
                    .orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
            daPhatHanh(k.getTrangThai());
            return new HoSo(
                    LichSuVanBanPhatHanh
                            .xem(k.getTieuDe(), k.getNoiDung(), k.getLichSuSauPhatHanh()),
                    k.getXuLySauPhatHanh(),
                    k::setXuLySauPhatHanh);
        }
        throw new ResponseStatusException(BAD_REQUEST, "Loại văn bản không hợp lệ");
    }

    private static void daPhatHanh(String state) {
        if (!"DA_PHAT_HANH".equals(state))
            throw new ResponseStatusException(CONFLICT, "Văn bản chưa phát hành");
    }

    @Transactional(readOnly = true)
    public List<Moc> xem(Integer id, String loai, Integer user) {
        var q = vanBan.quyen(id, user);
        if (!q.dieuChinh() && !q.deNghi())
            throw new ResponseStatusException(FORBIDDEN);
        return mo(id, loai).doc();
    }

    @Transactional(readOnly = true)
    public TepTaiLieu tai(Integer id, String loai, Integer user, String ma) {
        var m = xem(id, loai, user)
                .stream()
                .filter(x -> x.maMoc().equals(ma) && x.tep() != null)
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
        return files.tai(id, loai, m.tep());
    }

    private static String batBuoc(String s, int max) {
        if (s == null || s.isBlank() || s.length() > max)
            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Thiếu nội dung hoặc vượt giới hạn " + max + " ký tự");
        return s.strip();
    }

    @Transactional
    public KetQua gui(Integer id, String loai, Integer user, Lenh l, MultipartFile tep) {
        var hop = meetings
                .findByIdForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
        var nguoi = users.layTaiKhoanHoatDong(user);
        boolean chuTri = ThaoTacCuocHop.laNguoiChuTri(hop, user);
        if (!chuTri && !phanCong.laThuKyDuocBanGiaoHoSo(hop, user))
            throw new ResponseStatusException(FORBIDDEN);
        var hs = mo(id, loai);
        var ds = new ArrayList<>(hs.doc());
        var cu = ds.isEmpty() ? null : ds.getLast();
        if (!Objects.equals(l.phienBan(), hs.hl().phienBan())
                || !Objects.equals(l.maMoc(), cu == null ? null : cu.maMoc()))
            throw new ResponseStatusException(
                    CONFLICT,
                    "Hồ sơ đã thay đổi. Hãy tải lại trước khi xử lý.");
        String state;
        try {
            state = QuyTrinhSauPhatHanh
                    .chuyen(cu == null ? null : cu.trangThai(), chuTri, l.hanhDong());
        } catch (IllegalStateException ex) {
            throw new ResponseStatusException(CONFLICT, ex.getMessage());
        }
        boolean moi = cu == null || QuyTrinhSauPhatHanh.daXong(cu.trangThai());
        String tacVu = moi ? batBuoc(l.thaoTac(), 30) : cu.thaoTac();
        if (!Set.of("THU_HOI", "DINH_CHINH", "THAY_THE").contains(tacVu))
            throw new ResponseStatusException(BAD_REQUEST, "Thao tác không hợp lệ");
        if (!moi && (cu.phienBan() != hs.hl().phienBan() || !tacVu.equals(l.thaoTac())))
            throw new ResponseStatusException(
                    CONFLICT,
                    "Yêu cầu khác phiên bản hoặc loại điều chỉnh");
        if ("DA_THU_HOI".equals(hs.hl().trangThai()) && !"THAY_THE".equals(tacVu))
            throw new ResponseStatusException(CONFLICT, "Văn bản đã thu hồi chỉ được thay thế");
        boolean trinh = "TRINH".equals(l.hanhDong());
        if (tep != null && !trinh)
            throw new ResponseStatusException(BAD_REQUEST, "Chỉ thư ký trình tệp");
        var lyDo = moi || trinh ? batBuoc(l.lyDo(), 1000) : cu.lyDo();
        String ten = moi ? null : cu.tieuDe();
        String body = moi ? null : cu.noiDung();
        var meta = moi ? null : cu.tep();
        if (trinh) {
            if (!"THU_HOI".equals(tacVu)) {
                ten = batBuoc(l.tieuDe(), 255);
                body = batBuoc(l.noiDung(), 200000);
            }
            meta = tep == null ? null : files.luu(hop, nguoi, loai, tep);
        }
        String yKien = Set.of("TRA_LAI", "TU_CHOI", "HUY").contains(l.hanhDong())
                ? batBuoc(l.lyDo(), 1000)
                : null;
        LichSuVanBanPhatHanh.HieuLuc ketQua = null;
        if ("DA_DUYET".equals(state)) {
            if (user.equals(cu.nguoiId()) || !phanCong.laThuKyDuocBanGiaoHoSo(hop, cu.nguoiId()))
                throw new ResponseStatusException(CONFLICT, "Cần thư ký phụ trách trình lại");
            if (meta != null)
                files.tai(id, loai, meta);
            ketQua = vanBan
                    .apDung(
                            id,
                            loai,
                            user,
                            new YeuCau(tacVu, lyDo, ten, body, l.phienBan()),
                            null,
                            meta);
        } else {
            bao(hop, user, chuTri, loai, state, yKien == null ? lyDo : yKien);
            realtime.baoCuocHop(hop, user);
        }
        var moc = new Moc(
                UUID.randomUUID().toString(),
                state,
                l.phienBan(),
                tacVu,
                lyDo,
                ten,
                body,
                yKien,
                user,
                nguoi.getHoTen(),
                LocalDateTime.now().toString(),
                meta);
        ds.add(moc);
        hs.luu().accept(JSON.writeValueAsString(ds));
        return new KetQua(moc, ketQua);
    }

    private void bao(
            CuocHop hop,
            Integer user,
            boolean chuTri,
            String loai,
            String state,
            String reason) {
        var nhan = hop.getNguoiChuTri();
        if (chuTri) {
            var lan = phanCong.layLanTrinhMoiNhat(hop.getCuocHopId());
            nhan = lan != null && lan.getThuKyBanGiao() != null
                    ? lan.getThuKyBanGiao()
                    : phanCong.layThuKyBanDau(hop.getCuocHopId());
            if (nhan == null || !phanCong.laThuKyDuocBanGiaoHoSo(hop, nhan.getNguoiDungId()))
                throw new ResponseStatusException(CONFLICT, "Chưa có thư ký phụ trách hồ sơ");
        }
        if (nhan == null || user.equals(nhan.getNguoiDungId()))
            throw new ResponseStatusException(CONFLICT, "Thiếu người nhận phù hợp");
        users.layTaiKhoanHoatDong(nhan.getNguoiDungId());
        String title = switch (state) {
        case "CHO_TIEP_NHAN" -> "Chủ trì yêu cầu xử lý";
        case "DANG_XU_LY" -> "Thư ký đã tiếp nhận";
        case "CHO_DUYET" -> "Thư ký trình duyệt";
        case "CAN_SUA" -> "Chủ trì yêu cầu sửa lại";
        case "HUY" -> "Đã hủy yêu cầu";
        default -> "Chủ trì từ chối";
        };
        boolean bb = "bien-ban".equals(loai);
        thongBao
                .gui(
                        hop,
                        user,
                        bb ? "BIEN_BAN_DE_NGHI_DIEU_CHINH" : "KET_LUAN_DE_NGHI_DIEU_CHINH",
                        title + (bb ? " biên bản" : " kết luận"),
                        reason,
                        nhan);
    }
}
