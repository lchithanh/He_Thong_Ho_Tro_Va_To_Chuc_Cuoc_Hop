package com.example.demo.service;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NghiSuCuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.NghiSuCuocHopRepository;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class NghiSuCuocHopService {
    private final CuocHopRepository cuocHopRepository;
    private final NghiSuCuocHopRepository nghiSuRepository;
    private final NguoiDungHienTaiService nguoiDungHienTai;
    private final PhanCongXuLyKeHoachService phanCong;
    private final ThanhVienCuocHopService thanhVien;
    private final ChiTietLoiMoiCuocHopService loiMoi;
    private final CapNhatHoSoRealtime realtime;

    public record NoiDung(String tieuDe, String noiDung, Integer thoiLuongPhut, Long phienBan) {}
    public record ChuyenTrangThai(String trangThai, String ghiNhan, Long phienBan) {}
    public record Muc(Integer nghiSuId, int thuTu, String tieuDe, String noiDung, Integer thoiLuongPhut,
            String trangThai, String ghiNhan, LocalDateTime batDau, LocalDateTime ketThuc,
            LocalDateTime ngayCapNhat, long phienBan) {}
    public record DanhSach(boolean coTheSua, boolean dangHop, List<Muc> muc) {}

    @Transactional(readOnly = true)
    public DanhSach xem(Integer id, Integer actor) {
        nguoiDungHienTai.layTaiKhoanHoatDong(actor);
        CuocHop hop = cuocHopRepository.findById(id).orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        boolean quanLy = laNguoiDieuHanh(hop, actor);
        if (ThaoTacCuocHop.daDuocPheDuyet(hop)) {
            if (!quanLy) loiMoi.kiemTraQuyenXem(id, actor);
        } else {
            thanhVien.layPhongHop(id, actor);
        }
        return new DanhSach(quanLy && coTheSua(hop), ThaoTacCuocHop.dangDienRa(hop),
                nghiSuRepository.findByCuocHopIdOrderByThuTuAsc(id).stream().map(this::dto).toList());
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Muc tao(Integer id, Integer actor, NoiDung request) {
        CuocHop hop = khoaVaKiemTra(id, actor);
        var ds = nghiSuRepository.findByCuocHopIdOrderByThuTuAsc(id);
        if (ds.size() >= 100) throw loi(HttpStatus.BAD_REQUEST, "Mỗi cuộc họp tối đa 100 nội dung chương trình");
        var muc = new NghiSuCuocHop();
        muc.setCuocHopId(id);
        muc.setThuTu(ds.stream().mapToInt(NghiSuCuocHop::getThuTu).max().orElse(0) + 1);
        muc.setTrangThai(QuyTacNghiSu.CHUA);
        muc.setTaoBoi(actor);
        muc.setNgayTao(LocalDateTime.now());
        ganNoiDung(muc, request);
        return luu(hop, muc, actor);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Muc sua(Integer id, Integer mucId, Integer actor, NoiDung request) {
        var hop = khoaVaKiemTra(id, actor);
        var muc = timMuc(id, mucId, request == null ? null : request.phienBan());
        if (!QuyTacNghiSu.CHUA.equals(muc.getTrangThai()))
            throw loi(HttpStatus.CONFLICT, "Chỉ sửa tiêu đề/nội dung dự kiến khi chưa thực hiện");
        ganNoiDung(muc, request);
        return luu(hop, muc, actor);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Muc chuyen(Integer id, Integer mucId, Integer actor, ChuyenTrangThai request) {
        var hop = khoaVaKiemTra(id, actor);
        var muc = timMuc(id, mucId, request == null ? null : request.phienBan());
        String den = request.trangThai();
        boolean dangHop = ThaoTacCuocHop.dangDienRa(hop);
        boolean coMucDang = nghiSuRepository.existsByCuocHopIdAndTrangThai(id, QuyTacNghiSu.DANG);
        if (!QuyTacNghiSu.chuyenHopLe(muc.getTrangThai(), den, dangHop, coMucDang))
            throw loi(HttpStatus.CONFLICT, "Thao tác không phù hợp. Chỉ thảo luận một nội dung tại một thời điểm.");
        if (QuyTacNghiSu.canGhiNhan(den)) muc.setGhiNhan(vanBan(request.ghiNhan(), 4000, true));
        if (QuyTacNghiSu.DANG.equals(den) && muc.getBatDau() == null) muc.setBatDau(LocalDateTime.now());
        if (QuyTacNghiSu.XONG.equals(den) || QuyTacNghiSu.BO.equals(den)) muc.setKetThuc(LocalDateTime.now());
        muc.setTrangThai(den);
        return luu(hop, muc, actor);
    }

    private CuocHop khoaVaKiemTra(Integer id, Integer actor) {
        nguoiDungHienTai.layTaiKhoanHoatDong(actor);
        var hop = cuocHopRepository.findByIdForUpdate(id).orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!laNguoiDieuHanh(hop, actor)) throw loi(HttpStatus.FORBIDDEN, "Chỉ chủ trì hoặc thư ký tổ chức được điều chỉnh chương trình");
        if (!coTheSua(hop)) throw loi(HttpStatus.CONFLICT, "Chỉ điều chỉnh chương trình sau khi duyệt và trước khi kết thúc cuộc họp");
        return hop;
    }

    private boolean laNguoiDieuHanh(CuocHop hop, Integer actor) {
        return ThaoTacCuocHop.laNguoiChuTri(hop, actor) || phanCong.laThuKyToChuc(hop, actor);
    }

    private boolean coTheSua(CuocHop hop) {
        return ThaoTacCuocHop.daDuocPheDuyet(hop) || ThaoTacCuocHop.dangDienRa(hop);
    }

    private NghiSuCuocHop timMuc(Integer id, Integer mucId, Long phienBan) {
        var muc = nghiSuRepository.findByNghiSuIdAndCuocHopId(mucId, id)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy nội dung trong cuộc họp này"));
        if (phienBan == null || phienBan.longValue() != muc.getPhienBan())
            throw loi(HttpStatus.CONFLICT, "Nội dung đã được cập nhật ở nơi khác. Vui lòng tải lại.");
        return muc;
    }

    private void ganNoiDung(NghiSuCuocHop muc, NoiDung request) {
        if (request == null) throw loi(HttpStatus.BAD_REQUEST, "Thiếu nội dung chương trình");
        muc.setTieuDe(vanBan(request.tieuDe(), 255, true));
        muc.setNoiDung(vanBan(request.noiDung(), 4000, false));
        Integer phut = request.thoiLuongPhut();
        if (phut != null && (phut < 1 || phut > 1440)) throw loi(HttpStatus.BAD_REQUEST, "Thời lượng từ 1 đến 1440 phút");
        muc.setThoiLuongPhut(phut);
    }

    private String vanBan(String giaTri, int toiDa, boolean batBuoc) {
        String text = giaTri == null ? "" : giaTri.strip();
        if ((batBuoc && text.isEmpty()) || text.length() > toiDa)
            throw loi(HttpStatus.BAD_REQUEST, "Cần nội dung hợp lệ, tối đa " + toiDa + " ký tự.");
        return text.isEmpty() ? null : text;
    }

    private Muc luu(CuocHop hop, NghiSuCuocHop muc, Integer actor) {
        muc.setCapNhatBoi(actor);
        muc.setNgayCapNhat(LocalDateTime.now());
        var daLuu = nghiSuRepository.saveAndFlush(muc);
        realtime.baoCuocHop(hop, actor);
        return dto(daLuu);
    }

    private Muc dto(NghiSuCuocHop m) {
        return new Muc(m.getNghiSuId(), m.getThuTu(), m.getTieuDe(), m.getNoiDung(), m.getThoiLuongPhut(),
                m.getTrangThai(), m.getGhiNhan(), m.getBatDau(), m.getKetThuc(), m.getNgayCapNhat(), m.getPhienBan());
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
