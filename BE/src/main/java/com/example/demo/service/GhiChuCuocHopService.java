package com.example.demo.service;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import com.example.demo.dto.request.GhiChuCuocHopRequests.LuuGhiChu;
import com.example.demo.dto.response.GhiChuCuocHopResponses.DuLieuBanNhap;
import com.example.demo.dto.response.GhiChuCuocHopResponses.GhiChu;
import com.example.demo.dto.response.GhiChuCuocHopResponses.NguonAi;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.GhiChuCuocHopRepository;
import com.example.demo.repository.KetQuaXuLyAIRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Lưu ý kiến và nội dung đã chốt để thư ký sử dụng khi lập biên bản. */
@Service
@RequiredArgsConstructor
public class GhiChuCuocHopService {
    private final GhiChuCuocHopRepository ghiChuRepository;
    private final KetQuaXuLyAIRepository ketQuaAiRepository;
    private final CuocHopRepository cuocHopRepository;
    private final QuyenBienBanService quyenBienBanService;
    private final BienBanCuocHopRepository bienBanRepository;
    private final ThanhVienCuocHopRepository thanhVienRepository;
    private final CapNhatHoSoRealtime realtime;
    private final com.example.demo.repository.KhachMoiCuocHopRepository khachMoiRepository;

    private static final ObjectMapper JSON = new ObjectMapper();

    @Transactional(readOnly = true)
    public List<GhiChu> xem(Integer cuocHopId, Integer nguoiDungId) {
        CuocHop cuocHop = cuocHopRepository.findById(cuocHopId).orElseThrow(this::khongTimThayCuocHop);
        quyenBienBanService.kiemTraQuyenSoan(cuocHop, nguoiDungId);
        if (!"DA_KET_THUC".equals(cuocHop.getTrangThai())) {
            kiemTraQuyenGhiChu(cuocHop, nguoiDungId);
        }
        return danhSach(cuocHopId);
    }

    /** Dùng phiên bản của ghi chú khi sửa để phát hiện cập nhật đồng thời. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public List<GhiChu> luu(
            Integer cuocHopId,
            Integer ghiChuId,
            Integer nguoiDungId,
            LuuGhiChu request) {
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(this::khongTimThayCuocHop);
        kiemTraQuyenGhiChu(cuocHop, nguoiDungId);
        // Khi sửa ghi chú, cần phiên bản mà người dùng đã đọc để phát hiện thay đổi đồng thời.
        if (ghiChuId != null && (request.phienBan() == null || request.phienBan() < 1)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thiếu phiên bản ghi chú cần sửa");
        }
        String chuDe = chuanHoa(request.chuDe(), 255, "Chủ đề");
        String nguoiPhatBieu = chuanHoa(request.nguoiPhatBieu(), 190, "Người phát biểu");
        String yKienChinh = chuanHoa(request.yKienChinh(), 4000, "Ý kiến chính");
        String noiDungChot = chuanHoa(request.noiDungChot(), 4000, "Nội dung chủ trì chốt");
        if (yKienChinh.isEmpty() && noiDungChot.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nhập nội dung ghi chú hoặc nội dung chủ trì chốt");
        }

        // Nguồn chỉ được thêm khi tạo; sửa ghi chú giữ dấu vết ban đầu.
        int soDong = ghiChuId == null
                ? ghiChuRepository.them(cuocHopId, chuDe, nguoiPhatBieu, yKienChinh, noiDungChot,
                        JSON.writeValueAsString(kiemTraNguon(cuocHopId, request.nguonAi())))
                : ghiChuRepository.sua(cuocHopId, ghiChuId, chuDe, nguoiPhatBieu, yKienChinh,
                        noiDungChot, request.phienBan());
        kiemTraDaCapNhat(soDong);
        realtime.baoNguoiPhuTrach(cuocHop, nguoiDungId);
        return danhSach(cuocHopId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public List<GhiChu> xoa(
            Integer cuocHopId,
            Integer ghiChuId,
            int phienBan,
            Integer nguoiDungId) {
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(this::khongTimThayCuocHop);
        kiemTraQuyenGhiChu(cuocHop, nguoiDungId);
        int soDong = ghiChuRepository.xoa(cuocHopId, ghiChuId, phienBan);
        kiemTraDaCapNhat(soDong);
        realtime.baoNguoiPhuTrach(cuocHop, nguoiDungId);
        return danhSach(cuocHopId);
    }

    @Transactional(readOnly = true)
    public DuLieuBanNhap taoDuLieuBanNhap(Integer cuocHopId, Integer nguoiDungId) {
        return taoDuLieuBanNhap(cuocHopId, nguoiDungId, true);
    }

    @Transactional(readOnly = true)
    public DuLieuBanNhap taoDuLieuBanNhap(
            Integer cuocHopId,
            Integer nguoiDungId,
            boolean batBuocGhiChu) {
        CuocHop cuocHop = cuocHopRepository.findById(cuocHopId).orElseThrow(this::khongTimThayCuocHop);
        quyenBienBanService.kiemTraQuyenSoan(cuocHop, nguoiDungId);
        if (!"DA_KET_THUC".equals(cuocHop.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ được lấy ghi chú cho biên bản sau khi cuộc họp kết thúc");
        }
        bienBanRepository.findByCuocHop_CuocHopId(cuocHopId).ifPresent(bienBan -> {
            if (!List.of("NHAP", "BI_TRA_LAI").contains(bienBan.getTrangThai())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Biên bản hiện không thể chỉnh sửa");
            }
        });

        List<GhiChu> cacGhiChu = danhSach(cuocHopId);
        if (cacGhiChu.isEmpty() && batBuocGhiChu) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cuộc họp chưa có ghi chú đã lưu");
        }
        StringBuilder ghiChu = tongHopNoiDungGhiChu(cacGhiChu);
        StringBuilder noiDung = new StringBuilder("THÔNG TIN CUỘC HỌP");
        themThongTinCuocHop(cuocHop, noiDung);
        themDanhSachThamDu(cuocHopId, noiDung);
        return new DuLieuBanNhap(ghiChu.toString(), noiDung.toString());
    }

    private StringBuilder tongHopNoiDungGhiChu(List<GhiChu> cacGhiChu) {
        StringBuilder ghiChu = new StringBuilder("GHI CHÚ CUỘC HỌP");
        if (cacGhiChu.isEmpty()) {
            ghiChu.append("\nChưa có ghi chú đã lưu.");
        }
        for (PhanGhiChu phan : PhanGhiChu.phanChia(cacGhiChu)) {
            ghiChu.append("\n\n").append(phan.tieuDe());
            for (GhiChu muc : phan.cacMuc()) {
                ghiChu.append("\n[GC-").append(muc.ghiChuId()).append("]");
                themDong(ghiChu, "Người phát biểu", muc.nguoiPhatBieu());
                themDong(ghiChu, "Ý kiến chính", muc.yKienChinh());
                themDong(ghiChu, "Nội dung chủ trì chốt", muc.noiDungChot());
            }
        }
        return ghiChu;
    }

    private void themThongTinCuocHop(CuocHop cuocHop, StringBuilder noiDung) {
        themDong(noiDung, "Tên cuộc họp", cuocHop.getTieuDe());
        themDong(noiDung, "Mã cuộc họp", cuocHop.getMaCuocHop());
        DateTimeFormatter dinhDangGio = java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
        if (cuocHop.getThoiGianBatDauThucTe() != null) {
            themDong(noiDung, "Bắt đầu thực tế", cuocHop.getThoiGianBatDauThucTe().format(dinhDangGio));
        }
        if (cuocHop.getThoiGianKetThucThucTe() != null) {
            themDong(noiDung,
                    "Kết thúc thực tế",
                    cuocHop.getThoiGianKetThucThucTe().format(dinhDangGio));
        }
        if (cuocHop.getNguoiChuTri() != null) {
            themDong(noiDung, "Chủ trì", cuocHop.getNguoiChuTri().getHoTen());
        }
        if (cuocHop.getThuKyCuocHop() != null) {
            themDong(noiDung, "Thư ký", cuocHop.getThuKyCuocHop().getHoTen());
        }
    }

    private void themDanhSachThamDu(
            Integer cuocHopId,
            StringBuilder noiDung) {

        List<ThanhVienCuocHop> thanhVien =
                locThanhVien(cuocHopId);

        List<KhachMoiCuocHop> khachMoi =
                locKhachMoi(cuocHopId);

        List<String> coMat = new ArrayList<>();
        List<String> vangMat = new ArrayList<>();
        List<String> chuaDiemDanh = new ArrayList<>();

        // 1. Tổng hợp thành viên nội bộ.
        for (ThanhVienCuocHop tv : thanhVien) {

            String hoTen = tv.getNguoiDung().getHoTen();
            if ("TU_CHOI".equals(tv.getTrangThaiMoi())) {
                vangMat.add(hoTen + " (Vắng có báo trước)");
                continue;
            }
            String trangThai = tv.getTrangThaiThamDu();

            if ("CO_MAT".equals(trangThai)) {

                if (tv.getThoiGianRoiCuocHop() != null) {

                    hoTen += " (đã rời cuộc họp)";
                }

                coMat.add(hoTen);

            } else if ("VANG_MAT".equals(trangThai)) {

                vangMat.add(hoTen);

            } else {

                chuaDiemDanh.add(hoTen);
            }
        }

        List<String> khachCoMat = new ArrayList<>();
        for (KhachMoiCuocHop khach : khachMoi) {

            if (khach.getKhachMoi() == null) {
                continue;
            }

            String hoTen = khach.getKhachMoi().getHoTen();

            String donVi = khach
                    .getKhachMoi()
                    .getDonViCongTac();

            if (donVi != null && !donVi.isBlank()) {

                hoTen += " – " + donVi;
            }

            hoTen += " (Khách mời)";

            if ("TU_CHOI".equals(khach.getTrangThaiMoi())) {
                vangMat.add(hoTen + " (Vắng có báo trước)");
                continue;
            }
            String trangThai = khach.getTrangThaiThamDu();

            if ("CO_MAT".equals(trangThai)) {

                khachCoMat.add(hoTen);

            } else if ("VANG_MAT".equals(trangThai)) {

                vangMat.add(hoTen);

            } else {

                chuaDiemDanh.add(hoTen);
            }
        }

        int thamDu = coMat.size() + khachCoMat.size();
        int tongSo = thamDu + vangMat.size() + chuaDiemDanh.size();
        noiDung.append(String.format("\n\n3. Thành viên có mặt (%02d)\n", coMat.size()));
        themDanhSachHoTen(noiDung, coMat);
        noiDung.append(String.format("\n4. Khách mời có mặt (%02d)\n", khachCoMat.size()));
        themDanhSachHoTen(noiDung, khachCoMat);
        noiDung.append(String.format("\nTổng số tham dự: %02d/%02d\n", thamDu, tongSo));
        noiDung.append(String.format("\n5. Danh sách người vắng mặt (%02d)\n", vangMat.size()));
        themDanhSachHoTen(noiDung, vangMat);

        // 6. Chỉ hiển thị nếu còn người chưa điểm danh.
        if (!chuaDiemDanh.isEmpty()) {

            noiDung.append(String.format(
                    "\n6. Danh sách chưa điểm danh (%02d)\n",
                    chuaDiemDanh.size()
            ));

            themDanhSachHoTen(noiDung, chuaDiemDanh);
        }
    }
    
    private void themDanhSachHoTen(
	        StringBuilder noiDung,
	        List<String> danhSach) {
	
	    if (danhSach.isEmpty()) {
	
	        noiDung.append("   Không có.\n");
	
	        return;
	    }
	
	    int soThuTu = 1;
	
	    for (String hoTen : danhSach) {
	
	        noiDung.append("   ")
	                .append(soThuTu)
	                .append(". ")
	                .append(hoTen)
	                .append("\n");
	
	        soThuTu++;
	    }
	}

	/**
     * Tổng hợp danh sách điểm danh thành viên nội bộ
     * và khách mời để sử dụng khi soạn biên bản AI.
     */
    @Transactional(readOnly = true)
    public DuLieuBienBan layDuLieuBienBan(
            Integer cuocHopId,
            Integer nguoiDungId) {

        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(this::khongTimThayCuocHop);

        // Kiểm tra quyền soạn biên bản.
        quyenBienBanService.kiemTraQuyenSoan(
                cuocHop,
                nguoiDungId
        );

        StringBuilder noiDung = new StringBuilder();

        themDanhSachThamDu(cuocHopId, noiDung);

        var phong = cuocHop.getDanhSachLichHop().stream()
                .filter(lich -> "DA_XAC_NHAN".equals(lich.getTrangThai()))
                .max(Comparator.comparing(LichHop::getLichHopId))
                .map(LichHop::getPhongHop).orElse(null);
        String diaDiem = phong == null ? null : kemChiTiet(phong.getTenPhongHop(), phong.getViTri());
        return new DuLieuBienBan(diaDiem, nguoiDamNhiem(cuocHop.getNguoiChuTri()),
                nguoiDamNhiem(cuocHop.getThuKyCuocHop()), noiDung.toString().strip());
    }

    public record DuLieuBienBan(String diaDiem, String chuTri, String thuKy, String diemDanh) {}

    private static String nguoiDamNhiem(NguoiDung nguoi) {
        return nguoi == null ? null : kemChiTiet(nguoi.getHoTen(), nguoi.getChucVu());
    }

    private static String kemChiTiet(String ten, String chiTiet) {
        if (ten == null || ten.isBlank()) return null;
        return chiTiet == null || chiTiet.isBlank() ? ten : ten + " – " + chiTiet;
    }

    private List<GhiChu> danhSach(Integer cuocHopId) {
        List<GhiChu> ketQua = new ArrayList<>();
        for (GhiChuCuocHopRepository.DongGhiChu dongGhiChu : ghiChuRepository.danhSach(cuocHopId)) {
            ketQua.add(new GhiChu(
                    dongGhiChu.id(),
                    dongGhiChu.chuDe(),
                    dongGhiChu.nguoiPhatBieu(),
                    dongGhiChu.yKienChinh(),
                    dongGhiChu.noiDungChot(),
                    dongGhiChu.phienBan(),
                    docNguon(dongGhiChu.nguonAi())));
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<NguonAi> docNguon(String raw) {
        if (raw == null) {
            return List.of();
        }
        return List.of(JSON.readValue(raw, NguonAi[].class));
    }

    private List<NguonAi> kiemTraNguon(Integer cuocHopId, List<NguonAi> sources) {
        if (sources == null || sources.isEmpty()) {
            return List.of();
        }
        if (sources.size() > 20) {
            throw nguonSai();
        }
        for (NguonAi n : sources) {
            if (n == null
                    || n.phienAmId() == null
                    || n.phienBan() == null
                    || n.phienBan() < 1
                    || n.loai() == null) {
                throw nguonSai();
            }
            if (n.ketQuaAiId() == null) {
                if (!List.of("BAN_GOC", "PHIEN_AM").contains(n.loai())) {
                    throw nguonSai();
                }
                int count = ghiChuRepository
                        .demPhienAm(cuocHopId,
                                n.phienAmId(),
                                n.phienBan(),
                                "BAN_GOC".equals(n.loai()) && n.phienBan() == 1 ? 1 : 0);
                if (count != 1 || ("BAN_GOC".equals(n.loai()) && n.phienBan() != 1)) {
                    throw nguonSai();
                }
            } else {
                if (!List
                        .of("TOM_TAT", "THAO_LUAN", "KET_LUAN_DU_KIEN", "NHIEM_VU")
                        .contains(n.loai())) {
                    throw nguonSai();
                }
                String raw = ketQuaAiRepository
                        .layDuLieuAi(cuocHopId, n.ketQuaAiId())
                        .orElseThrow(this::nguonSai);
                JsonNode json = JSON.readTree(raw);
                if (json.path("phienAmId").asInt() != n.phienAmId()
                        || json.path("phienBan").asInt() != n.phienBan()) {
                    throw nguonSai();
                }
            }
        }
        return loaiNguonTrung(sources);
    }

    private ResponseStatusException nguonSai() {
        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Nguồn AI không hợp lệ hoặc phiên âm đã thay đổi. Hãy chọn lại nguồn.");
    }

    private void kiemTraQuyenGhiChu(CuocHop cuocHop, Integer nguoiDungId) {
        quyenBienBanService.kiemTraQuyenSoan(cuocHop, nguoiDungId);
        if (!"DANG_DIEN_RA".equals(cuocHop.getTrangThai()) || !ThaoTacCuocHop.dangDienRa(cuocHop)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ ghi chú khi cuộc họp đang diễn ra");
        }
    }

    private void kiemTraDaCapNhat(int soDong) {
        if (soDong == 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ghi chú đã thay đổi hoặc không còn tồn tại. Hãy tải lại danh sách");
        }
    }

    private String chuanHoa(String giaTri, int gioiHan, String tenTruong) {
        String noiDung = Objects.toString(giaTri, "").strip();
        if (noiDung.length() > gioiHan) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    tenTruong + " tối đa " + gioiHan + " ký tự");
        }
        return noiDung;
    }

    private void themDong(StringBuilder noiDung, String nhan, String giaTri) {
        if (giaTri != null && !giaTri.isBlank()) {
            noiDung.append('\n').append(nhan).append(" — ").append(giaTri);
        }
    }

    private ResponseStatusException khongTimThayCuocHop() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp");
    }

    private List<ThanhVienCuocHop> locThanhVien(Integer cuocHopId) {
        List<ThanhVienCuocHop> ketQua = new ArrayList<>();
        for (ThanhVienCuocHop thanhVien :
                thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId)) {
        	if ("DA_HUY".equals(thanhVien.getTrangThaiMoi())) {
        	    continue;
        	}
            ketQua.add(thanhVien);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private long demThanhVienCoMat(List<ThanhVienCuocHop> thanhVien) {
        long soLuong = 0;
        for (ThanhVienCuocHop mucThanhVien : thanhVien) {
            if (!"CO_MAT".equals(mucThanhVien.getTrangThaiThamDu())) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }

    private long demThanhVienDaRoi(List<ThanhVienCuocHop> thanhVien) {
        long soLuong = 0;
        for (ThanhVienCuocHop mucThanhVien : thanhVien) {
            if (!"CO_MAT".equals(mucThanhVien.getTrangThaiThamDu())
                    || mucThanhVien.getThoiGianRoiCuocHop() == null) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }

    private long demThanhVienVang(List<ThanhVienCuocHop> thanhVien) {
        long soLuong = 0;
        for (ThanhVienCuocHop mucThanhVien : thanhVien) {
            if (!"VANG_MAT".equals(mucThanhVien.getTrangThaiThamDu())) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }

    private List<KhachMoiCuocHop> locKhachMoi(Integer cuocHopId) {
        List<KhachMoiCuocHop> ketQua = new ArrayList<>();
        for (KhachMoiCuocHop khach :
                khachMoiRepository.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(
                        cuocHopId)) {
        	if ("DA_HUY".equals(khach.getTrangThaiMoi())) {
        	    continue;
        	}
            ketQua.add(khach);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private long demKhachCoMat(List<KhachMoiCuocHop> khach) {
        long soLuong = 0;
        for (KhachMoiCuocHop mucKhach : khach) {
            if (!"CO_MAT".equals(mucKhach.getTrangThaiThamDu())) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }

    private long demKhachVang(List<KhachMoiCuocHop> khach) {
        long soLuong = 0;
        for (KhachMoiCuocHop mucKhach : khach) {
            if (!"VANG_MAT".equals(mucKhach.getTrangThaiThamDu())) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }

    private List<NguonAi> loaiNguonTrung(List<NguonAi> sources) {
        Set<NguonAi> daGap = new HashSet<>();
        List<NguonAi> ketQua = new ArrayList<>();
        for (NguonAi nguonAi : sources) {
            if (!daGap.add(nguonAi)) {
                continue;
            }
            ketQua.add(nguonAi);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
