package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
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
    private final PhieuBauChonService phieuService;
    private final VongBauChonService vongService;
    private final DeCuBauChonService deCuService;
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
    record UngVienVong(Integer ungVienId, String hoTen) {}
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
                SELECT cuoc_bau_id, tieu_de, cho_de_cu, trang_thai_de_cu, gioi_han_de_cu, kieu_de_cu, ly_do_huy_de_cu FROM cuoc_bau WHERE cuoc_hop_id = ? ORDER BY cuoc_bau_id DESC
                """).param(cuocHopId).query(CuocBau.class).list();
        return new DuLieu(laChuTri, laChuTri ? thanhVienCoMat(thanhVien) : List.of(),
                laChuTri || cuocBau.stream().anyMatch(cb -> duocDeCu(cb, nguoiDungId, cuocHopId)) ? deCuService.danhSachUngVien() : List.of(),
                cuocBau.stream().map(cb -> new ChiTietCuocBau(cb, vongService.cacVong(cb.cuocBauId()).stream()
                        .map(vong -> new ChiTietVong(vong, vongService.ungVien(vong.vongBauId()),
                                phieuService.coQuyenBoPhieu(vong.vongBauId(), nguoiDungId),
                                phieuService.daBoPhieu(vong.vongBauId(), nguoiDungId), phieuService.thongKeVong(vong.vongBauId())))
                        .toList(), deCuService.deCu(cb.cuocBauId(), nguoiDungId, laChuTri), duocDeCu(cb, nguoiDungId, cuocHopId),
                        laChuTri ? jdbc.sql("SELECT nguoi_dung_id FROM cu_tri_de_cu WHERE cuoc_bau_id=?").param(cb.cuocBauId()).query(Integer.class).list() : List.of())).toList());
    }

    record TongHopVong(String tieuDe, Vong vong, List<UngVien> ungVien, ThongKeVong thongKe,
            boolean ketQuaCuoi, boolean phanDinh) {}

    // Chỉ dùng sau khi đã kiểm tra quyền soạn biên bản.
    List<TongHopVong> layTongHopDaChot(Integer cuocHopId) {
        var cacCuocBau = jdbc.sql("""
                SELECT cuoc_bau_id, tieu_de, cho_de_cu, trang_thai_de_cu, gioi_han_de_cu,
                       kieu_de_cu, ly_do_huy_de_cu FROM cuoc_bau WHERE cuoc_hop_id = ? ORDER BY cuoc_bau_id
                """).param(cuocHopId).query(CuocBau.class).list();
        return cacCuocBau.stream().flatMap(cb -> {
            var vongs = vongService.cacVong(cb.cuocBauId());
            int soVongCuoi = vongs.stream().mapToInt(Vong::soVong).max().orElse(0);
            boolean daChotHet = vongs.stream().allMatch(v -> "DA_CHOT".equals(v.trangThai()));
            return vongs.stream().filter(v -> "DA_CHOT".equals(v.trangThai())).map(v -> {
                boolean phanDinh = vongs.stream().anyMatch(goc -> Objects.equals(goc.vongBauId(), v.vongTruocId())
                        && goc.soVong() == v.soVong());
                return new TongHopVong(cb.tieuDe(), v, vongService.ungVien(v.vongBauId()),
                        phieuService.thongKeVong(v.vongBauId()),
                        daChotHet && v.soVong() == soVongCuoi && !phanDinh, phanDinh);
            });
        }).toList();
    }

    private CuocBau timCuocBau(int hopId, int bauId) {
        return jdbc.sql("""
                SELECT cuoc_bau_id, tieu_de, cho_de_cu, trang_thai_de_cu, gioi_han_de_cu, kieu_de_cu, ly_do_huy_de_cu
                FROM cuoc_bau WHERE cuoc_bau_id=? AND cuoc_hop_id=?
                """).params(bauId, hopId).query(CuocBau.class).optional()
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc bầu"));
    }

    private boolean duocDeCu(CuocBau cb, int nguoiId, int hopId) {
        return "DANG_DE_CU".equals(cb.trangThaiDeCu()) && deCuService.laCuTriDeCu(cb.cuocBauId(), nguoiId)
                && danhSachCoMat(hopId).stream().anyMatch(n -> n.nguoiDungId().equals(nguoiId));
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
            ten = deCuService.chonUngVien(List.of(id)).getFirst().hoTen();
            cu = jdbc.sql("SELECT ung_vien_id FROM ung_vien_bau WHERE cuoc_bau_id=? AND nguoi_dung_id=?")
                    .params(bauId,id).query(Integer.class).optional();
        } else {
            if ("ACCOUNT".equals(cb.kieuDeCu())) throw loi(HttpStatus.BAD_REQUEST, "Chỉ cho chọn tài khoản");
            ten = deCuService.sach(request.hoTen(), true); dv = deCuService.sach(request.donVi(), true); cv = deCuService.sach(request.chucVu(), false);
            if (ten.length()+dv.length()+cv.length()+6>255) throw loi(HttpStatus.BAD_REQUEST,"Thông tin ứng viên quá dài");
            cu = jdbc.sql("""
                    SELECT ung_vien_id FROM ung_vien_bau WHERE cuoc_bau_id=? AND nguoi_dung_id IS NULL
                    AND LOWER(ho_ten)=LOWER(?) AND LOWER(don_vi)=LOWER(?) AND LOWER(chuc_vu)=LOWER(?)
                    """).params(bauId,ten,dv,cv).query(Integer.class).optional();
        }
        int ungVienId = cu.isPresent() ? cu.get() : deCuService.taoUngVien(bauId,id,ten,dv,cv,"CHO_DUYET");
        if (jdbc.sql("SELECT EXISTS(SELECT 1 FROM de_cu_ung_vien WHERE ung_vien_id=? AND nguoi_de_cu_id=?)")
                .params(ungVienId,nguoiId).query(Boolean.class).single()) throw loi(HttpStatus.CONFLICT, "Bạn đã đề cử người này");
        jdbc.sql("INSERT INTO de_cu_ung_vien (ung_vien_id,nguoi_de_cu_id) VALUES (?,?)").params(ungVienId,nguoiId).update();
        realtime.baoCuocHop(hop,nguoiId);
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
        var ungVien = deCuService.ungVienDaDuyet(bauId);
        var cfg = jdbc.sql("SELECT so_nguoi_duoc_chon,so_lua_chon_moi_phieu,kieu_lua_chon FROM cau_hinh_vong_bau WHERE cuoc_bau_id=? ORDER BY so_vong")
                .param(bauId).query((rs,row)->new CauHinhVong(rs.getInt(1),rs.getInt(2),rs.getString(3))).list();
        vongService.kiemTraCauHinhVong(cfg,ungVien.size());
        vongService.taoVong(bauId,null,1,cfg.getFirst(),ungVien);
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
                    AND ch.trang_thai = 'DANG_DIEN_RA'
                    AND NOT EXISTS (SELECT 1 FROM phieu_bau p WHERE p.vong_bau_id = v.vong_bau_id
                        AND p.nguoi_bo_phieu_id = :nguoi)
                    AND EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv WHERE tv.cuoc_hop_id = ch.cuoc_hop_id
                        AND tv.nguoi_dung_id = :nguoi AND tv.trang_thai_tham_du = 'CO_MAT'
                        AND tv.thoi_gian_roi_cuoc_hop IS NULL)
                ORDER BY v.vong_bau_id DESC
                """).param("nguoi", nguoiDungId).query(LuotCanBau.class).list();
    }

    public record KetQuaVongBau(Integer cuocHopId, String tieuDeCuocHop, LocalDateTime thoiGianHop,
            Integer cuocBauId, String tieuDe, Integer vongBauId, int soVong, boolean phanDinh,
            int soNguoiDuocChon, String trangThai, int soCuTri, int soDaBoPhieu, List<UngVien> ungVien) {}

    private record DongKetQua(KetQuaVongBau vong, UngVien ungVien) {}

    @Transactional(readOnly = true)
    public List<KetQuaVongBau> layKetQuaCuaToi(Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        // Cùng điều kiện quyền xem với xem(): chủ trì hoặc thành viên đã được điểm danh có mặt.
        // Chỉ trả kết quả tổng hợp của vòng đã đóng, không trả danh tính hoặc lựa chọn của cử tri.
        var dong = jdbc.sql("""
                SELECT ch.cuoc_hop_id, ch.tieu_de AS tieu_de_cuoc_hop, ch.thoi_gian_bat_dau_thuc_te AS thoi_gian_hop,
                    b.cuoc_bau_id, b.tieu_de, v.vong_bau_id, v.so_vong,
                    CASE WHEN truoc.so_vong = v.so_vong THEN 1 ELSE 0 END AS phan_dinh,
                    v.so_nguoi_duoc_chon, v.trang_thai,
                    (SELECT COUNT(*) FROM cu_tri_vong_bau c WHERE c.vong_bau_id = v.vong_bau_id) AS so_cu_tri,
                    (SELECT COUNT(*) FROM phieu_bau p WHERE p.vong_bau_id = v.vong_bau_id) AS so_da_bo_phieu,
                    u.ung_vien_id, u.ho_ten, u.so_luot_chon, u.ket_qua
                FROM cuoc_bau b
                JOIN cuoc_hop ch ON ch.cuoc_hop_id = b.cuoc_hop_id
                JOIN vong_bau v ON v.cuoc_bau_id = b.cuoc_bau_id
                LEFT JOIN vong_bau truoc ON truoc.vong_bau_id = v.vong_truoc_id
                LEFT JOIN ung_vien_vong_bau u ON u.vong_bau_id = v.vong_bau_id
                WHERE v.trang_thai IN ('DA_CHOT', 'CHO_PHAN_DINH', 'DA_HUY')
                  AND (ch.nguoi_chu_tri_id = :nguoi OR EXISTS (
                    SELECT 1 FROM thanh_vien_cuoc_hop tv
                    WHERE tv.cuoc_hop_id = ch.cuoc_hop_id AND tv.nguoi_dung_id = :nguoi
                      AND tv.trang_thai_tham_du = 'CO_MAT'))
                ORDER BY ch.thoi_gian_bat_dau_thuc_te DESC, b.cuoc_bau_id DESC,
                    v.vong_bau_id, u.so_luot_chon DESC, u.ho_ten, u.ung_vien_id
                """).param("nguoi", nguoiDungId).query((rs, row) -> {
                    var vong = new KetQuaVongBau(rs.getInt("cuoc_hop_id"), rs.getString("tieu_de_cuoc_hop"),
                            rs.getObject("thoi_gian_hop", LocalDateTime.class), rs.getInt("cuoc_bau_id"),
                            rs.getString("tieu_de"), rs.getInt("vong_bau_id"), rs.getInt("so_vong"),
                            rs.getBoolean("phan_dinh"), rs.getInt("so_nguoi_duoc_chon"), rs.getString("trang_thai"),
                            rs.getInt("so_cu_tri"), rs.getInt("so_da_bo_phieu"), new ArrayList<>());
                    Integer ungVienId = rs.getObject("ung_vien_id", Integer.class);
                    return new DongKetQua(vong, ungVienId == null ? null : new UngVien(ungVienId,
                            rs.getString("ho_ten"), rs.getObject("so_luot_chon", Integer.class), rs.getString("ket_qua")));
                }).list();
        var theoVong = new LinkedHashMap<Integer, KetQuaVongBau>();
        for (var muc : dong) {
            var vong = theoVong.computeIfAbsent(muc.vong().vongBauId(), id -> muc.vong());
            if (muc.ungVien() != null && !"DA_HUY".equals(vong.trangThai())) vong.ungVien().add(muc.ungVien());
        }
        return List.copyOf(theoVong.values());
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Integer tao(Integer cuocHopId, Integer nguoiDungId, String tieuDe, List<Integer> ungVienIds,
            List<CauHinhVong> cacVong, CauHinhDeCu cauHinhDeCu) {
        CuocHop hop = khoaHop(cuocHopId, nguoiDungId, true);
        if (tieuDe == null || tieuDe.isBlank() || tieuDe.strip().length() > 255) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập tiêu đề cuộc bầu chọn");
        }
        boolean moDeCu = cauHinhDeCu != null && cauHinhDeCu.choDeCu();
        var ungVien = moDeCu && (ungVienIds == null || ungVienIds.isEmpty()) ? List.<Nguoi>of() : deCuService.chonUngVien(ungVienIds);
        if (moDeCu && (cauHinhDeCu.gioiHanDeCu() < 1 || cauHinhDeCu.gioiHanDeCu() > 20
                || cauHinhDeCu.kieuDeCu() == null || !List.of("BOTH", "ACCOUNT", "MANUAL").contains(cauHinhDeCu.kieuDeCu()))) {
            throw loi(HttpStatus.BAD_REQUEST, "Cấu hình đề cử không hợp lệ");
        }
        vongService.kiemTraCauHinhVong(cacVong, moDeCu ? Integer.MAX_VALUE : ungVien.size());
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
        for (Nguoi n : ungVien) deCuService.taoUngVien(cuocBauId, n.nguoiDungId(), n.hoTen(), "", "", "DA_DUYET");
        if (moDeCu) {
            for (Nguoi n : chonNguoiCoMat(cuocHopId, cauHinhDeCu.cuTriIds(), "cử tri đề cử")) {
                jdbc.sql("INSERT INTO cu_tri_de_cu VALUES (?, ?)").params(cuocBauId, n.nguoiDungId()).update();
            }
        } else vongService.taoVong(cuocBauId, null, 1, cacVong.getFirst(), deCuService.ungVienDaDuyet(cuocBauId));
        realtime.baoCuocHop(hop, nguoiDungId);
        return cuocBauId;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void mo(Integer cuocHopId, Integer vongId, Integer nguoiDungId, List<Integer> cuTriIds) {
        CuocHop hop = khoaHop(cuocHopId, nguoiDungId, true);
        Vong vong = vongService.timVong(cuocHopId, vongId);
        if (!"NHAP".equals(vong.trangThai())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ mở vòng ở trạng thái nháp");
        }
        var cuTri = chonNguoiCoMat(cuocHopId, cuTriIds, "người bỏ phiếu");
        CuocBau cb = timCuocBau(cuocHopId, vong.cuocBauId());
        if (!"DA_CHOT".equals(cb.trangThaiDeCu())) throw loi(HttpStatus.CONFLICT, "Chưa chốt đề cử");
        if (cb.choDeCu() && cuTri.stream().anyMatch(n -> !deCuService.laCuTriDeCu(cb.cuocBauId(), n.nguoiDungId()))) {
            throw loi(HttpStatus.BAD_REQUEST, "Chỉ chọn cử tri đã được chỉ định khi mở đề cử");
        }
        phieuService.ganCuTri(vongId, cuTri.stream().map(Nguoi::nguoiDungId).toList());
        vongService.capNhatTrangThai(vongId, "DANG_MO");
        thongBao.guiTheoId(hop, nguoiDungId, "BAU_CHON_MO", "Đã mở lượt bầu chọn",
                hop.getTieuDe(), cuTri.stream().map(Nguoi::nguoiDungId).toList());
        realtime.baoCuocHop(hop, nguoiDungId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void boPhieu(Integer cuocHopId, Integer vongId, Integer nguoiDungId, List<Integer> luaChon) {
        khoaHop(cuocHopId, nguoiDungId, false);
        Vong vong = vongService.timVong(cuocHopId, vongId);
        if (!"DANG_MO".equals(vong.trangThai())) {
            throw loi(HttpStatus.CONFLICT, "Vòng bầu hiện không nhận phiếu");
        }
        if (!phieuService.coQuyenBoPhieu(vongId, nguoiDungId) || danhSachCoMat(cuocHopId).stream()
                .noneMatch(nguoi -> nguoiDungId.equals(nguoi.nguoiDungId()))) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không có quyền bỏ phiếu ở vòng này");
        }
        if (phieuService.daBoPhieu(vongId, nguoiDungId)) throw loi(HttpStatus.CONFLICT, "Bạn đã gửi phiếu");
        var hopLe = vongService.ungVien(vongId).stream().map(UngVien::ungVienId).toList();
        int canChon = "FREE".equals(vong.kieuLuaChon()) ? hopLe.size() : vong.soLuaChonMoiPhieu();
        if (luaChon == null || !QuyTacPhieuBau.hopLe(vong.kieuLuaChon(), canChon, luaChon.size()) || new HashSet<>(luaChon).size() != luaChon.size()
                || luaChon.stream().anyMatch(Objects::isNull) || !hopLe.containsAll(luaChon)) {
            throw loi(HttpStatus.BAD_REQUEST, "Số lựa chọn không hợp lệ hoặc ứng viên bị trùng");
        }
        phieuService.luuPhieu(vongId, nguoiDungId, luaChon);
        realtime.baoCuocHop(cuocHopRepository.getReferenceById(cuocHopId), nguoiDungId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void dong(Integer cuocHopId, Integer vongId, Integer nguoiDungId) {
        CuocHop hop = khoaHop(cuocHopId, nguoiDungId, true);
        Vong vong = vongService.timVong(cuocHopId, vongId);
        if (!"DANG_MO".equals(vong.trangThai())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ đóng vòng đang mở");
        }
        if (!jdbc.sql("SELECT EXISTS(SELECT 1 FROM phieu_bau WHERE vong_bau_id = ?)")
                .param(vongId).query(Boolean.class).single()) {
            vongService.capNhatTrangThai(vongId, "DA_HUY");
            realtime.baoCuocHop(hop, nguoiDungId);
            return;
        }
        var xepHang = phieuService.xepHang(vongId);
        if (vong.soNguoiDuocChon() < 1 || vong.soNguoiDuocChon() > xepHang.size()) {
            throw loi(HttpStatus.CONFLICT, "Cấu hình số suất không phù hợp với danh sách ứng viên");
        }
        var ketQua = QuyTacKiemPhieuBau.tinh(xepHang, vong.soNguoiDuocChon());
        for (var ungVien : ketQua.ungVien()) {
            phieuService.ghiKetQua(vongId, ungVien, ungVien.ketQua());
        }
        if (ketQua.soSuatConLai() > 0) {
            vongService.capNhatTrangThai(vongId, "CHO_PHAN_DINH");
            int soSuatConLai = ketQua.soSuatConLai();
            vongService.taoVong(vong.cuocBauId(), vongId, vong.soVong(),
                    new CauHinhVong(soSuatConLai, soSuatConLai),
                    ketQua.ungVien().stream().filter(u -> "DONG_PHIEU".equals(u.ketQua()))
                            .map(u -> new UngVienVong(u.ungVienId(), u.hoTen())).toList());
        } else {
            vongService.capNhatTrangThai(vongId, "DA_CHOT");
            vongService.chotVongGoc(cuocHopId, vong);
        }
        realtime.baoCuocHop(hop, nguoiDungId);
    }

    record VongDangMo(Integer vongBauId, String tieuDe, Integer soVong) {}

    List<VongDangMo> layVongDangMo(Integer cuocHopId) {
        return jdbc.sql("""
                SELECT v.vong_bau_id, b.tieu_de, v.so_vong
                FROM vong_bau v JOIN cuoc_bau b ON b.cuoc_bau_id = v.cuoc_bau_id
                WHERE v.trang_thai = 'DANG_MO' AND b.cuoc_hop_id = :hop
                ORDER BY v.vong_bau_id
                """).param("hop", cuocHopId).query(VongDangMo.class).list();
    }

    List<VongDangMo> layVongChoPhanDinh(Integer cuocHopId) {
        return jdbc.sql("""
                SELECT v.vong_bau_id, b.tieu_de, v.so_vong
                FROM vong_bau v JOIN cuoc_bau b ON b.cuoc_bau_id = v.cuoc_bau_id
                WHERE v.trang_thai = 'CHO_PHAN_DINH' AND b.cuoc_hop_id = :hop
                ORDER BY v.vong_bau_id
                """).param("hop", cuocHopId).query(VongDangMo.class).list();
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
