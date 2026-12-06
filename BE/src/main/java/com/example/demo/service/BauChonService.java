package com.example.demo.service;

import java.util.HashSet;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BauChonService {
    private final JdbcClient jdbc;
    private final CuocHopRepository cuocHopRepository;
    private final ThanhVienCuocHopRepository thanhVienRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final CapNhatHoSoRealtime realtime;
    private final ThongBaoService thongBao;

    public record Nguoi(Integer nguoiDungId, String hoTen) {}
    public record UngVien(Integer ungVienId, String hoTen, Integer soLuotChon, String ketQua) {}
    public record CauHinhVong(int soNguoiDuocChon, int soLuaChonMoiPhieu, String kieuLuaChon) {
        public CauHinhVong(int soNguoiDuocChon, int soLuaChonMoiPhieu) {
            this(soNguoiDuocChon, soLuaChonMoiPhieu, "EXACT_N");
        }
        public CauHinhVong {
            if (kieuLuaChon == null) kieuLuaChon = "EXACT_N";
        }
    }
    public record CuocBau(Integer cuocBauId, String tieuDe, boolean choDeCu, String trangThaiDeCu,
            int gioiHanDeCu, String kieuDeCu, String lyDoHuyDeCu) {}
    public record DeCu(Integer ungVienId, Integer nguoiDungId, String hoTen, String donVi, String chucVu,
            String trangThai, String lyDo, int soNguoiDeCu, boolean doToiDeCu) {}
    public record CauHinhDeCu(boolean choDeCu, int gioiHanDeCu, String kieuDeCu, List<Integer> cuTriIds) {}
    public record NguoiDeCu(Integer nguoiDungId, String hoTen, String donVi, String chucVu) {}
    private record UngVienVong(Integer ungVienId, String hoTen) {}
    public record Vong(Integer vongBauId, Integer cuocBauId, Integer vongTruocId,
            int soVong, int soLuaChonMoiPhieu, int soNguoiDuocChon, String trangThai, String kieuLuaChon) {}
    public record ThongKeVong(int soCuTri, int soDaBoPhieu) {}
    public record ChiTietVong(Vong vong, List<UngVien> ungVien, boolean duocBoPhieu, boolean daBoPhieu, ThongKeVong thongKe) {}
    public record ChiTietCuocBau(CuocBau cuocBau, List<ChiTietVong> cacVong, List<DeCu> deCu, boolean duocDeCu, List<Integer> cuTriDeCuIds) {}
    public record DuLieu(boolean laChuTri, List<Nguoi> thanhVien, List<Nguoi> ungVienCoTheChon, List<ChiTietCuocBau> cuocBau) {}

    @Transactional(readOnly = true)
    public DuLieu xem(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop hop = cuocHopRepository.findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        var thanhVien = thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId);
        boolean laChuTri = ThaoTacCuocHop.laNguoiChuTri(hop, nguoiDungId);
        if (!laChuTri && thanhVien.stream().noneMatch(tv -> "CO_MAT".equals(tv.getTrangThaiThamDu())
                && nguoiDungId.equals(tv.getId().getNguoiDungId()))) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn cần có mặt tại cuộc họp để xem bầu chọn");
        }
        var cuocBau = jdbc.sql("""
                SELECT cuoc_bau_id, tieu_de, cho_de_cu, trang_thai_de_cu, gioi_han_de_cu, kieu_de_cu, ly_do_huy_de_cu FROM cuoc_bau WHERE cuoc_hop_id = ? AND bau_lai_yeu_cau_id IS NULL ORDER BY cuoc_bau_id DESC
                """).param(cuocHopId).query(CuocBau.class).list();
        return new DuLieu(laChuTri, laChuTri ? thanhVienCoMat(thanhVien) : List.of(),
                laChuTri || cuocBau.stream().anyMatch(cb -> duocDeCu(cb, nguoiDungId, cuocHopId)) ? danhSachUngVien() : List.of(),
                cuocBau.stream().map(cb -> new ChiTietCuocBau(cb, cacVong(cb.cuocBauId()).stream()
                        .map(vong -> new ChiTietVong(vong, ungVien(vong.vongBauId()),
                                coQuyenBoPhieu(vong.vongBauId(), nguoiDungId),
                                daBoPhieu(vong.vongBauId(), nguoiDungId), thongKeVong(vong.vongBauId())))
                        .toList(), deCu(cb.cuocBauId(), nguoiDungId, laChuTri), duocDeCu(cb, nguoiDungId, cuocHopId),
                        laChuTri ? jdbc.sql("SELECT nguoi_dung_id FROM cu_tri_de_cu WHERE cuoc_bau_id=?").param(cb.cuocBauId()).query(Integer.class).list() : List.of())).toList());
    }

    private CuocBau timCuocBau(int hopId, int bauId) {
        return jdbc.sql("""
                SELECT cuoc_bau_id, tieu_de, cho_de_cu, trang_thai_de_cu, gioi_han_de_cu, kieu_de_cu, ly_do_huy_de_cu
                FROM cuoc_bau WHERE cuoc_bau_id=? AND cuoc_hop_id=? AND bau_lai_yeu_cau_id IS NULL
                """).params(bauId, hopId).query(CuocBau.class).optional()
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc bầu"));
    }

    private boolean laCuTriDeCu(int bauId, int nguoiId) {
        return jdbc.sql("SELECT EXISTS(SELECT 1 FROM cu_tri_de_cu WHERE cuoc_bau_id=? AND nguoi_dung_id=?)")
                .params(bauId, nguoiId).query(Boolean.class).single();
    }

    private boolean duocDeCu(CuocBau cb, int nguoiId, int hopId) {
        return "DANG_DE_CU".equals(cb.trangThaiDeCu()) && laCuTriDeCu(cb.cuocBauId(), nguoiId)
                && danhSachCoMat(hopId).stream().anyMatch(n -> n.nguoiDungId().equals(nguoiId));
    }

    private List<DeCu> deCu(int bauId, int nguoiId, boolean chuTri) {
        return jdbc.sql("""
                SELECT u.ung_vien_id, u.nguoi_dung_id, u.ho_ten, u.don_vi, u.chuc_vu, u.trang_thai, u.ly_do,
                    (SELECT COUNT(*) FROM de_cu_ung_vien d WHERE d.ung_vien_id=u.ung_vien_id) AS so_nguoi_de_cu,
                    EXISTS(SELECT 1 FROM de_cu_ung_vien d WHERE d.ung_vien_id=u.ung_vien_id AND d.nguoi_de_cu_id=:nguoi) AS do_toi_de_cu
                FROM ung_vien_bau u WHERE u.cuoc_bau_id=:bau AND
                    (:chuTri OR u.trang_thai='DA_DUYET' OR EXISTS(SELECT 1 FROM de_cu_ung_vien d
                    WHERE d.ung_vien_id=u.ung_vien_id AND d.nguoi_de_cu_id=:nguoi))
                ORDER BY u.ung_vien_id
                """).param("bau", bauId).param("nguoi", nguoiId).param("chuTri", chuTri).query(DeCu.class).list();
    }

    private int taoUngVien(int bauId, Integer nguoiId, String ten, String donVi, String chucVu, String trangThai) {
        var key = new GeneratedKeyHolder();
        jdbc.sql("""
                INSERT INTO ung_vien_bau (cuoc_bau_id,nguoi_dung_id,ho_ten,don_vi,chuc_vu,trang_thai)
                VALUES (:bau,:nguoi,:ten,:dv,:cv,:tt)
                """).param("bau", bauId).param("nguoi", nguoiId, java.sql.Types.INTEGER)
                .param("ten", ten).param("dv", donVi).param("cv", chucVu).param("tt", trangThai).update(key, "ung_vien_id");
        return Objects.requireNonNull(key.getKey()).intValue();
    }

    private List<UngVienVong> ungVienDaDuyet(int bauId) {
        return jdbc.sql("SELECT ung_vien_id, CASE WHEN nguoi_dung_id IS NULL THEN CONCAT(ho_ten, ' · ', don_vi, IF(chuc_vu='','',CONCAT(' · ',chuc_vu))) ELSE ho_ten END AS ho_ten FROM ung_vien_bau WHERE cuoc_bau_id=? AND trang_thai='DA_DUYET' ORDER BY ung_vien_id")
                .param(bauId).query(UngVienVong.class).list();
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void guiDeCu(int hopId, int bauId, int nguoiId, NguoiDeCu request) {
        CuocHop hop = khoaHop(hopId, nguoiId, false);
        var cb = timCuocBau(hopId, bauId);
        if (!duocDeCu(cb, nguoiId, hopId)) throw loi(HttpStatus.FORBIDDEN, "Không có quyền đề cử hoặc đã đóng đề cử");
        if (request == null) throw loi(HttpStatus.BAD_REQUEST, "Thiếu ứng viên");
        int count = jdbc.sql("""
                SELECT COUNT(*) FROM de_cu_ung_vien d JOIN ung_vien_bau u ON u.ung_vien_id=d.ung_vien_id
                WHERE u.cuoc_bau_id=? AND d.nguoi_de_cu_id=?
                """).params(bauId, nguoiId).query(Integer.class).single();
        if (count >= cb.gioiHanDeCu()) throw loi(HttpStatus.CONFLICT, "Đã hết lượt đề cử");
        Integer id = request.nguoiDungId();
        String ten, dv = "", cv = "";
        java.util.Optional<Integer> cu;
        if (id != null) {
            if ("MANUAL".equals(cb.kieuDeCu())) throw loi(HttpStatus.BAD_REQUEST, "Chỉ cho nhập tự do");
            ten = chonUngVien(List.of(id)).getFirst().hoTen();
            cu = jdbc.sql("SELECT ung_vien_id FROM ung_vien_bau WHERE cuoc_bau_id=? AND nguoi_dung_id=?")
                    .params(bauId,id).query(Integer.class).optional();
        } else {
            if ("ACCOUNT".equals(cb.kieuDeCu())) throw loi(HttpStatus.BAD_REQUEST, "Chỉ cho chọn tài khoản");
            ten = sach(request.hoTen(), true); dv = sach(request.donVi(), true); cv = sach(request.chucVu(), false);
            if (ten.length()+dv.length()+cv.length()+6>255) throw loi(HttpStatus.BAD_REQUEST,"Thông tin ứng viên quá dài");
            cu = jdbc.sql("""
                    SELECT ung_vien_id FROM ung_vien_bau WHERE cuoc_bau_id=? AND nguoi_dung_id IS NULL
                    AND LOWER(ho_ten)=LOWER(?) AND LOWER(don_vi)=LOWER(?) AND LOWER(chuc_vu)=LOWER(?)
                    """).params(bauId,ten,dv,cv).query(Integer.class).optional();
        }
        int ungVienId = cu.isPresent() ? cu.get() : taoUngVien(bauId,id,ten,dv,cv,"CHO_DUYET");
        if (jdbc.sql("SELECT EXISTS(SELECT 1 FROM de_cu_ung_vien WHERE ung_vien_id=? AND nguoi_de_cu_id=?)")
                .params(ungVienId,nguoiId).query(Boolean.class).single()) throw loi(HttpStatus.CONFLICT, "Bạn đã đề cử người này");
        jdbc.sql("INSERT INTO de_cu_ung_vien (ung_vien_id,nguoi_de_cu_id) VALUES (?,?)").params(ungVienId,nguoiId).update();
        realtime.baoCuocHop(hop,nguoiId);
    }

    private String sach(String value, boolean required) {
        String s = value == null ? "" : value.strip().replaceAll("\\s+", " ");
        if ((required && s.isBlank()) || s.length()>255) throw loi(HttpStatus.BAD_REQUEST, "Kiểm tra họ tên, đơn vị và chức vụ");
        return s;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void duyetDeCu(int hopId, int bauId, int ungVienId, int nguoiId, boolean dongY, String lyDo) {
        CuocHop hop = khoaHop(hopId,nguoiId,true);
        if (!"DANG_DE_CU".equals(timCuocBau(hopId,bauId).trangThaiDeCu())) throw loi(HttpStatus.CONFLICT,"Đã đóng đề cử");
        if (!dongY && (lyDo == null || lyDo.isBlank() || lyDo.length()>500)) throw loi(HttpStatus.BAD_REQUEST,"Nhập lý do từ chối (tối đa 500 ký tự)");
        int rows = jdbc.sql("UPDATE ung_vien_bau SET trang_thai=:tt, ly_do=:lydo WHERE cuoc_bau_id=:bau AND ung_vien_id=:uv AND trang_thai='CHO_DUYET'")
                .param("tt",dongY?"DA_DUYET":"TU_CHOI").param("lydo",dongY?null:lyDo.strip(),java.sql.Types.VARCHAR)
                .param("bau",bauId).param("uv",ungVienId).update();
        if (rows!=1) throw loi(HttpStatus.CONFLICT,"Đề cử không còn chờ duyệt");
        realtime.baoCuocHop(hop,nguoiId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void chotDeCu(int hopId, int bauId, int nguoiId) {
        CuocHop hop = khoaHop(hopId,nguoiId,true);
        if (!"DANG_DE_CU".equals(timCuocBau(hopId,bauId).trangThaiDeCu())) throw loi(HttpStatus.CONFLICT,"Đã đóng đề cử");
        if (jdbc.sql("SELECT EXISTS(SELECT 1 FROM ung_vien_bau WHERE cuoc_bau_id=? AND trang_thai='CHO_DUYET')")
                .param(bauId).query(Boolean.class).single()) throw loi(HttpStatus.CONFLICT,"Còn đề cử chưa xử lý");
        var ungVien = ungVienDaDuyet(bauId);
        var cfg = jdbc.sql("SELECT so_nguoi_duoc_chon,so_lua_chon_moi_phieu,kieu_lua_chon FROM cau_hinh_vong_bau WHERE cuoc_bau_id=? ORDER BY so_vong")
                .param(bauId).query((rs,row)->new CauHinhVong(rs.getInt(1),rs.getInt(2),rs.getString(3))).list();
        kiemTraCauHinhVong(cfg,ungVien.size());
        taoVong(bauId,null,1,cfg.getFirst(),ungVien);
        jdbc.sql("UPDATE cuoc_bau SET trang_thai_de_cu='DA_CHOT' WHERE cuoc_bau_id=?").param(bauId).update();
        realtime.baoCuocHop(hop,nguoiId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void huyDeCu(int hopId, int bauId, int nguoiId, String lyDo) {
        CuocHop hop = khoaHop(hopId,nguoiId,true);
        if (!"DANG_DE_CU".equals(timCuocBau(hopId,bauId).trangThaiDeCu())) throw loi(HttpStatus.CONFLICT,"Đã đóng đề cử");
        if (lyDo == null || lyDo.isBlank() || lyDo.length()>500) throw loi(HttpStatus.BAD_REQUEST,"Nhập lý do hủy");
        jdbc.sql("UPDATE cuoc_bau SET trang_thai_de_cu='DA_HUY',ly_do_huy_de_cu=? WHERE cuoc_bau_id=?").params(lyDo.strip(),bauId).update();
        realtime.baoCuocHop(hop,nguoiId);
    }

    List<CuocBau> layDeCuDangMo(int hopId) {
        return jdbc.sql("""
                SELECT cuoc_bau_id,tieu_de,cho_de_cu,trang_thai_de_cu,gioi_han_de_cu,kieu_de_cu,ly_do_huy_de_cu
                FROM cuoc_bau WHERE cuoc_hop_id=? AND trang_thai_de_cu='DANG_DE_CU'
                """).param(hopId).query(CuocBau.class).list();
    }

    private ThongKeVong thongKeVong(Integer vongId) {
        return jdbc.sql("""
                SELECT (SELECT COUNT(*) FROM cu_tri_vong_bau WHERE vong_bau_id = :vong) AS so_cu_tri,
                    (SELECT COUNT(*) FROM phieu_bau WHERE vong_bau_id = :vong) AS so_da_bo_phieu
                """).param("vong", vongId).query(ThongKeVong.class).single();
    }

    public record LuotCanBau(Integer vongId, String tieuDe, Integer cuocHopId) {}

    @Transactional(readOnly = true)
    public List<LuotCanBau> layLuotCanBau(Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        return jdbc.sql("""
                SELECT v.vong_bau_id AS vong_id, b.tieu_de,
                    b.cuoc_hop_id
                FROM cu_tri_vong_bau c JOIN vong_bau v ON v.vong_bau_id = c.vong_bau_id
                JOIN cuoc_bau b ON b.cuoc_bau_id = v.cuoc_bau_id
                JOIN cuoc_hop ch ON ch.cuoc_hop_id = b.cuoc_hop_id
                WHERE c.nguoi_dung_id = :nguoi AND v.trang_thai = 'DANG_MO'
                    AND b.bau_lai_yeu_cau_id IS NULL AND ch.trang_thai = 'DANG_DIEN_RA'
                    AND NOT EXISTS (SELECT 1 FROM phieu_bau p WHERE p.vong_bau_id = v.vong_bau_id
                        AND p.nguoi_bo_phieu_id = :nguoi)
                    AND EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv WHERE tv.cuoc_hop_id = ch.cuoc_hop_id
                        AND tv.nguoi_dung_id = :nguoi AND tv.trang_thai_tham_du = 'CO_MAT'
                        AND tv.thoi_gian_roi_cuoc_hop IS NULL)
                ORDER BY v.vong_bau_id DESC
                """).param("nguoi", nguoiDungId).query(LuotCanBau.class).list();
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Integer tao(Integer cuocHopId, Integer nguoiDungId, String tieuDe, List<Integer> ungVienIds,
            List<CauHinhVong> cacVong, CauHinhDeCu cauHinhDeCu) {
        CuocHop hop = khoaHop(cuocHopId, nguoiDungId, true);
        if (tieuDe == null || tieuDe.isBlank() || tieuDe.strip().length() > 255) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập tiêu đề cuộc bầu chọn");
        }
        boolean moDeCu = cauHinhDeCu != null && cauHinhDeCu.choDeCu();
        var ungVien = moDeCu && (ungVienIds == null || ungVienIds.isEmpty()) ? List.<Nguoi>of() : chonUngVien(ungVienIds);
        if (moDeCu && (cauHinhDeCu.gioiHanDeCu() < 1 || cauHinhDeCu.gioiHanDeCu() > 20
                || cauHinhDeCu.kieuDeCu() == null || !List.of("BOTH", "ACCOUNT", "MANUAL").contains(cauHinhDeCu.kieuDeCu()))) {
            throw loi(HttpStatus.BAD_REQUEST, "Cấu hình đề cử không hợp lệ");
        }
        kiemTraCauHinhVong(cacVong, moDeCu ? Integer.MAX_VALUE : ungVien.size());
        var khoa = new GeneratedKeyHolder();
        jdbc.sql("INSERT INTO cuoc_bau (cuoc_hop_id, tieu_de, nguoi_tao_id, cho_de_cu, trang_thai_de_cu, gioi_han_de_cu, kieu_de_cu) VALUES (?, ?, ?, ?, ?, ?, ?)")
                .params(cuocHopId, tieuDe.strip(), nguoiDungId, moDeCu, moDeCu ? "DANG_DE_CU" : "DA_CHOT",
                        moDeCu ? cauHinhDeCu.gioiHanDeCu() : 1, moDeCu ? cauHinhDeCu.kieuDeCu() : "BOTH").update(khoa, "cuoc_bau_id");
        int cuocBauId = Objects.requireNonNull(khoa.getKey()).intValue();
        for (int i = 0; i < cacVong.size(); i++) {
            var cauHinh = cacVong.get(i);
            jdbc.sql("""
                    INSERT INTO cau_hinh_vong_bau (cuoc_bau_id, so_vong, so_nguoi_duoc_chon, so_lua_chon_moi_phieu, kieu_lua_chon)
                    VALUES (?, ?, ?, ?, ?)
                    """).params(cuocBauId, i + 1, cauHinh.soNguoiDuocChon(), "FREE".equals(cauHinh.kieuLuaChon()) ? Math.max(1,cauHinh.soLuaChonMoiPhieu()) : cauHinh.soLuaChonMoiPhieu(), cauHinh.kieuLuaChon()).update();
        }
        for (Nguoi n : ungVien) taoUngVien(cuocBauId, n.nguoiDungId(), n.hoTen(), "", "", "DA_DUYET");
        if (moDeCu) {
            for (Nguoi n : chonNguoiCoMat(cuocHopId, cauHinhDeCu.cuTriIds(), "cử tri đề cử")) {
                jdbc.sql("INSERT INTO cu_tri_de_cu VALUES (?, ?)").params(cuocBauId, n.nguoiDungId()).update();
            }
        } else taoVong(cuocBauId, null, 1, cacVong.getFirst(), ungVienDaDuyet(cuocBauId));
        realtime.baoCuocHop(hop, nguoiDungId);
        return cuocBauId;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void mo(Integer cuocHopId, Integer vongId, Integer nguoiDungId, List<Integer> cuTriIds) {
        CuocHop hop = khoaHop(cuocHopId, nguoiDungId, true);
        Vong vong = timVong(cuocHopId, vongId);
        if (!"NHAP".equals(vong.trangThai())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ mở vòng ở trạng thái nháp");
        }
        var cuTri = chonNguoiCoMat(cuocHopId, cuTriIds, "người bỏ phiếu");
        CuocBau cb = timCuocBau(cuocHopId, vong.cuocBauId());
        if (!"DA_CHOT".equals(cb.trangThaiDeCu())) throw loi(HttpStatus.CONFLICT, "Chưa chốt đề cử");
        if (cb.choDeCu() && cuTri.stream().anyMatch(n -> !laCuTriDeCu(cb.cuocBauId(), n.nguoiDungId()))) {
            throw loi(HttpStatus.BAD_REQUEST, "Chỉ chọn cử tri đã được chỉ định khi mở đề cử");
        }
        ganCuTri(vongId, cuTri.stream().map(Nguoi::nguoiDungId).toList());
        capNhatTrangThai(vongId, "DANG_MO");
        thongBao.guiTheoId(hop, nguoiDungId, "BAU_CHON_MO", "Đã mở lượt bầu chọn",
                hop.getTieuDe(), cuTri.stream().map(Nguoi::nguoiDungId).toList());
        realtime.baoCuocHop(hop, nguoiDungId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void boPhieu(Integer cuocHopId, Integer vongId, Integer nguoiDungId, List<Integer> luaChon) {
        khoaHop(cuocHopId, nguoiDungId, false);
        Vong vong = timVong(cuocHopId, vongId);
        if (!"DANG_MO".equals(vong.trangThai())) {
            throw loi(HttpStatus.CONFLICT, "Vòng bầu hiện không nhận phiếu");
        }
        if (!coQuyenBoPhieu(vongId, nguoiDungId) || danhSachCoMat(cuocHopId).stream()
                .noneMatch(nguoi -> nguoiDungId.equals(nguoi.nguoiDungId()))) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không có quyền bỏ phiếu ở vòng này");
        }
        if (daBoPhieu(vongId, nguoiDungId)) throw loi(HttpStatus.CONFLICT, "Bạn đã gửi phiếu");
        var hopLe = ungVien(vongId).stream().map(UngVien::ungVienId).toList();
        int canChon = "FREE".equals(vong.kieuLuaChon()) ? hopLe.size() : vong.soLuaChonMoiPhieu();
        if (luaChon == null || !QuyTacPhieuBau.hopLe(vong.kieuLuaChon(), canChon, luaChon.size()) || new HashSet<>(luaChon).size() != luaChon.size()
                || luaChon.stream().anyMatch(Objects::isNull) || !hopLe.containsAll(luaChon)) {
            throw loi(HttpStatus.BAD_REQUEST, "Số lựa chọn không hợp lệ hoặc ứng viên bị trùng");
        }
        luuPhieu(vongId, nguoiDungId, luaChon);
        realtime.baoCuocHop(cuocHopRepository.getReferenceById(cuocHopId), nguoiDungId);
    }

    void ganCuTri(int vongId, List<Integer> cuTriIds) {
        for (Integer id : cuTriIds) {
            jdbc.sql("INSERT INTO cu_tri_vong_bau (vong_bau_id, nguoi_dung_id) VALUES (?, ?)")
                    .params(vongId, id).update();
        }
    }

    void luuPhieu(int vongId, int nguoiDungId, List<Integer> luaChon) {
        jdbc.sql("INSERT INTO phieu_bau (vong_bau_id, nguoi_bo_phieu_id) VALUES (?, ?)")
                .params(vongId, nguoiDungId).update();
        for (Integer id : luaChon) {
            jdbc.sql("INSERT INTO lua_chon_phieu_bau_v2 (vong_bau_id, nguoi_bo_phieu_id, ung_vien_id) VALUES (?, ?, ?)")
                    .params(vongId, nguoiDungId, id).update();
        }
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void dong(Integer cuocHopId, Integer vongId, Integer nguoiDungId) {
        CuocHop hop = khoaHop(cuocHopId, nguoiDungId, true);
        Vong vong = timVong(cuocHopId, vongId);
        if (!"DANG_MO".equals(vong.trangThai())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ đóng vòng đang mở");
        }
        if (!jdbc.sql("SELECT EXISTS(SELECT 1 FROM phieu_bau WHERE vong_bau_id = ?)")
                .param(vongId).query(Boolean.class).single()) {
            capNhatTrangThai(vongId, "DA_HUY");
            realtime.baoCuocHop(hop, nguoiDungId);
            return;
        }
        var xepHang = jdbc.sql("""
                SELECT u.ung_vien_id, u.ho_ten, COUNT(l.ung_vien_id) AS so_luot_chon, u.ket_qua
                FROM ung_vien_vong_bau_v2 u LEFT JOIN lua_chon_phieu_bau_v2 l
                  ON l.vong_bau_id = u.vong_bau_id AND l.ung_vien_id = u.ung_vien_id
                WHERE u.vong_bau_id = ?
                GROUP BY u.ung_vien_id, u.ho_ten, u.ket_qua
                ORDER BY so_luot_chon DESC, u.ung_vien_id
                """).param(vongId).query(UngVien.class).list();
        int soSuat = vong.soNguoiDuocChon();
        int diemChot = xepHang.get(soSuat - 1).soLuotChon();
        long soHon = xepHang.stream().filter(u -> u.soLuotChon() > diemChot).count();
        var bangDiem = xepHang.stream().filter(u -> u.soLuotChon() == diemChot).toList();
        boolean canBauPhu = soHon + bangDiem.size() > soSuat;
        for (UngVien ungVien : xepHang) {
            String ketQua = ungVien.soLuotChon() > diemChot ? "DUOC_CHON"
                    : ungVien.soLuotChon() < diemChot ? "LOAI"
                    : canBauPhu ? "DONG_PHIEU" : "DUOC_CHON";
            jdbc.sql("""
                    UPDATE ung_vien_vong_bau_v2 SET so_luot_chon = ?, ket_qua = ?
                    WHERE vong_bau_id = ? AND ung_vien_id = ?
                    """).params(ungVien.soLuotChon(), ketQua, vongId, ungVien.ungVienId()).update();
        }
        if (canBauPhu) {
            capNhatTrangThai(vongId, "CHO_PHAN_DINH");
            int soSuatConLai = soSuat - (int) soHon;
            taoVong(vong.cuocBauId(), vongId, vong.soVong(), new CauHinhVong(soSuatConLai, soSuatConLai),
                    bangDiem.stream().map(u -> new UngVienVong(u.ungVienId(), u.hoTen())).toList());
        } else {
            capNhatTrangThai(vongId, "DA_CHOT");
            chotVongGoc(cuocHopId, vong);
        }
        realtime.baoCuocHop(hop, nguoiDungId);
    }

    record VongDangMo(Integer vongBauId, String tieuDe, Integer soVong) {}

    List<VongDangMo> layVongDangMo(Integer cuocHopId) {
        return jdbc.sql("""
                SELECT v.vong_bau_id, b.tieu_de, v.so_vong
                FROM vong_bau v JOIN cuoc_bau b ON b.cuoc_bau_id = v.cuoc_bau_id
                WHERE v.trang_thai = 'DANG_MO' AND b.cuoc_hop_id = :hop AND b.bau_lai_yeu_cau_id IS NULL
                ORDER BY v.vong_bau_id
                """).param("hop", cuocHopId).query(VongDangMo.class).list();
    }

    private void chotVongGoc(Integer cuocHopId, Vong vongDaChot) {
        Vong vong = vongDaChot;
        while (vong.vongTruocId() != null) {
            Vong truoc = timVong(cuocHopId, vong.vongTruocId());
            if (truoc.soVong() != vong.soVong()) break;

            jdbc.sql("""
                    UPDATE ung_vien_vong_bau_v2 goc JOIN ung_vien_vong_bau_v2 phu
                      ON phu.vong_bau_id = ? AND phu.ung_vien_id = goc.ung_vien_id
                    SET goc.ket_qua = phu.ket_qua WHERE goc.vong_bau_id = ?
                    """).params(vong.vongBauId(), truoc.vongBauId()).update();
            capNhatTrangThai(truoc.vongBauId(), "DA_CHOT");
            vong = truoc;
        }
        int soVongKe = vong.soVong() + 1;
        var cauHinh = jdbc.sql("""
                SELECT so_nguoi_duoc_chon, so_lua_chon_moi_phieu, kieu_lua_chon FROM cau_hinh_vong_bau
                WHERE cuoc_bau_id = ? AND so_vong = ?
                """).params(vong.cuocBauId(), soVongKe).query((rs, row) -> new CauHinhVong(rs.getInt("so_nguoi_duoc_chon"), rs.getInt("so_lua_chon_moi_phieu"), rs.getString("kieu_lua_chon"))).optional();
        if (cauHinh.isPresent()) {
            var duocChon = ungVien(vong.vongBauId()).stream()
                    .filter(u -> "DUOC_CHON".equals(u.ketQua()))
                    .map(u -> new UngVienVong(u.ungVienId(), u.hoTen())).toList();
            taoVong(vong.cuocBauId(), vong.vongBauId(), soVongKe, cauHinh.get(), duocChon);
        }
    }

    private void kiemTraCauHinhVong(List<CauHinhVong> cacVong, int soUngVien) {
        if (cacVong == null || cacVong.isEmpty()) {
            throw loi(HttpStatus.BAD_REQUEST, "Cấu hình ít nhất một vòng bầu");
        }
        int soCoTheChon = soUngVien;
        for (int i = 0; i < cacVong.size(); i++) {
            var vong = cacVong.get(i);
            if (vong == null || vong.soNguoiDuocChon() < 1 || vong.soNguoiDuocChon() > soCoTheChon
                    || (i > 0 && vong.soNguoiDuocChon() == soCoTheChon)
                    || !List.of("EXACT_N", "MAX_N", "FREE").contains(vong.kieuLuaChon())
                    || (!"FREE".equals(vong.kieuLuaChon()) && (vong.soLuaChonMoiPhieu() < 1 || vong.soLuaChonMoiPhieu() > soCoTheChon))) {
                throw loi(HttpStatus.BAD_REQUEST, "Kiểm tra số suất và số lựa chọn ở vòng " + (i + 1));
            }
            soCoTheChon = vong.soNguoiDuocChon();
        }
    }

    void taoVong(Integer cuocBauId, Integer vongTruocId, int soVong, CauHinhVong cauHinh, List<UngVienVong> ungVien) {
        var khoa = new GeneratedKeyHolder();
        jdbc.sql("""
                INSERT INTO vong_bau (cuoc_bau_id, vong_truoc_id, so_vong, so_lua_chon_moi_phieu, so_nguoi_duoc_chon, kieu_lua_chon)
                VALUES (:cuocBauId, :vongTruocId, :soVong, :soLuaChon, :soSuat, :kieu)
                """).param("cuocBauId", cuocBauId).param("vongTruocId", vongTruocId, java.sql.Types.INTEGER)
                .param("soVong", soVong).param("soSuat", cauHinh.soNguoiDuocChon())
                .param("soLuaChon", "FREE".equals(cauHinh.kieuLuaChon()) ? ungVien.size() : cauHinh.soLuaChonMoiPhieu()).param("kieu", cauHinh.kieuLuaChon()).update(khoa, "vong_bau_id");
        int vongId = Objects.requireNonNull(khoa.getKey()).intValue();
        for (UngVienVong nguoi : ungVien) {
            jdbc.sql("INSERT INTO ung_vien_vong_bau_v2 (vong_bau_id, ung_vien_id, ho_ten) VALUES (?, ?, ?)")
                    .params(vongId, nguoi.ungVienId(), nguoi.hoTen()).update();
        }
    }

    private List<Vong> cacVong(Integer cuocBauId) {
        return jdbc.sql("SELECT * FROM vong_bau WHERE cuoc_bau_id = ? ORDER BY vong_bau_id")
                .param(cuocBauId).query(Vong.class).list();
    }

    private Vong timVong(Integer cuocHopId, Integer vongId) {
        return jdbc.sql("""
                SELECT v.* FROM vong_bau v JOIN cuoc_bau b ON b.cuoc_bau_id = v.cuoc_bau_id
                WHERE v.vong_bau_id = ? AND b.cuoc_hop_id = ? AND b.bau_lai_yeu_cau_id IS NULL
                """).params(vongId, cuocHopId).query(Vong.class).optional()
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy vòng bầu"));
    }

    private List<UngVien> ungVien(Integer vongId) {
        return jdbc.sql("""
                SELECT ung_vien_id, ho_ten, so_luot_chon, ket_qua FROM ung_vien_vong_bau_v2
                WHERE vong_bau_id = ? ORDER BY so_luot_chon DESC, ho_ten, ung_vien_id
                """).param(vongId).query(UngVien.class).list();
    }

    private boolean coQuyenBoPhieu(Integer vongId, Integer nguoiDungId) {
        return jdbc.sql("SELECT EXISTS(SELECT 1 FROM cu_tri_vong_bau WHERE vong_bau_id = ? AND nguoi_dung_id = ?)")
                .params(vongId, nguoiDungId).query(Boolean.class).single();
    }

    private boolean daBoPhieu(Integer vongId, Integer nguoiDungId) {
        return jdbc.sql("SELECT EXISTS(SELECT 1 FROM phieu_bau WHERE vong_bau_id = ? AND nguoi_bo_phieu_id = ?)")
                .params(vongId, nguoiDungId).query(Boolean.class).single();
    }

    private void capNhatTrangThai(Integer vongId, String trangThai) {
        jdbc.sql("UPDATE vong_bau SET trang_thai = ? WHERE vong_bau_id = ?").params(trangThai, vongId).update();
    }

    private CuocHop khoaHop(Integer cuocHopId, Integer nguoiDungId, boolean canChuTri) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop hop = cuocHopRepository.findByIdForUpdate(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (canChuTri && !ThaoTacCuocHop.laNguoiChuTri(hop, nguoiDungId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ chủ trì được điều hành bầu chọn");
        }
        if (!ThaoTacCuocHop.dangDienRa(hop)) {
            throw loi(HttpStatus.CONFLICT, "Cần cuộc họp đang diễn ra");
        }
        return hop;
    }

    private List<Nguoi> chonNguoiCoMat(Integer cuocHopId, List<Integer> ids, String vaiTro) {
        if (ids == null || ids.isEmpty() || ids.stream().anyMatch(Objects::isNull)) {
            throw loi(HttpStatus.BAD_REQUEST, "Chọn ít nhất một " + vaiTro);
        }
        var idsDaChon = new HashSet<>(ids);
        if (idsDaChon.size() != ids.size()) {
            throw loi(HttpStatus.BAD_REQUEST, "Danh sách " + vaiTro + " có người bị chọn trùng");
        }
        var daChon = danhSachCoMat(cuocHopId).stream()
                .filter(nguoi -> idsDaChon.contains(nguoi.nguoiDungId())).toList();
        if (daChon.size() != idsDaChon.size()) {
            throw loi(HttpStatus.BAD_REQUEST, "Chỉ chọn " + vaiTro + " trong số thành viên đang có mặt");
        }
        return daChon;
    }

    private List<Nguoi> danhSachUngVien() {
        return jdbc.sql("SELECT nguoi_dung_id, ho_ten FROM nguoi_dung WHERE trang_thai = 'HOAT_DONG' ORDER BY ho_ten")
                .query(Nguoi.class).list();
    }

    private List<Nguoi> chonUngVien(List<Integer> ids) {
        if (ids == null || ids.isEmpty() || ids.stream().anyMatch(Objects::isNull)
                || new HashSet<>(ids).size() != ids.size()) {
            throw loi(HttpStatus.BAD_REQUEST, "Chọn danh sách ứng viên không trùng");
        }
        var daChon = danhSachUngVien().stream().filter(n -> ids.contains(n.nguoiDungId())).toList();
        if (daChon.size() != ids.size()) throw loi(HttpStatus.BAD_REQUEST, "Ứng viên phải là tài khoản hoạt động");
        return daChon;
    }

    private List<Nguoi> danhSachCoMat(Integer cuocHopId) {
        return thanhVienCoMat(thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId));
    }

    private List<Nguoi> thanhVienCoMat(List<ThanhVienCuocHop> thanhVien) {
        return thanhVien.stream().filter(this::coMat)
                .map(tv -> new Nguoi(tv.getId().getNguoiDungId(), tv.getNguoiDung().getHoTen())).toList();
    }

    private boolean coMat(ThanhVienCuocHop tv) {
        return "CO_MAT".equals(tv.getTrangThaiThamDu()) && tv.getThoiGianRoiCuocHop() == null
                && NguoiDungHienTaiService.dangHoatDong(tv.getNguoiDung());
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
