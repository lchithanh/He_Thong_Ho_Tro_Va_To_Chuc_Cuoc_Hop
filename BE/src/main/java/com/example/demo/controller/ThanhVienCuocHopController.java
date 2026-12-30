package com.example.demo.controller;

import java.util.Map;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.example.demo.dto.request.DiemDanhThanhVienRequest;
import com.example.demo.dto.request.MoiThanhVienCuocHopRequest;
import com.example.demo.dto.request.NoiDungThuMoi;
import jakarta.validation.constraints.NotNull;
import com.example.demo.dto.request.PhanHoiLoiMoiRequest;
import com.example.demo.dto.response.CuocHopDangDienRaResponse;
import com.example.demo.dto.response.ThanhVienCuocHopResponse;
import com.example.demo.service.ThanhVienCuocHopService;
import com.example.demo.service.NguoiDungHienTaiService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import com.example.demo.dto.response.LoiMoiChoPhanHoiResponse;
import com.example.demo.dto.response.NguoiCoTheMoiResponse;

@RestController
@RequestMapping("/api/cuoc-hop")
@RequiredArgsConstructor
/** HTTP API mời, phản hồi, điểm danh và theo dõi thành viên cuộc họp. */
public class ThanhVienCuocHopController {

    private final ThanhVienCuocHopService thanhVienCuocHopService;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;

    @PostMapping("/{cuocHopId}/thanh-vien")
    public ResponseEntity<Void> moiThanhVien(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @Valid @RequestBody MoiThanhVienCuocHopRequest request,
            Authentication authentication) {

        Integer thuKyId = nguoiDungHienTaiService.layNguoiDungId(authentication);

        thanhVienCuocHopService
                .moiThanhVien(
                        cuocHopId,
                        request.nguoiDuocMoiId(),
                        thuKyId,
                        request.thuMoi(),
                        request.loaiThamDu());

        return ResponseEntity.noContent().build();
    }

    public record MoiDanhSachRequest(
            List<Integer> nguoiDuocMoiIds,
            @NotNull @Valid NoiDungThuMoi thuMoi,
            Map<Integer, String> loaiThamDuTheoNguoi) {
    }

    @PostMapping("/{cuocHopId}/thanh-vien/moi-nhieu")
    public ResponseEntity<Void> moiDanhSachThanhVien(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @Valid @RequestBody MoiDanhSachRequest request,
            Authentication auth) {
        thanhVienCuocHopService
                .moiDanhSachThanhVien(
                        cuocHopId,
                        request.nguoiDuocMoiIds(),
                        nguoiDungHienTaiService.layNguoiDungId(auth),
                        request.thuMoi(),
                        request.loaiThamDuTheoNguoi());
        return ResponseEntity.noContent().build();
    }

    public record MoiLaiRequest(
            @NotNull @Valid NoiDungThuMoi thuMoi,
            @jakarta.validation.constraints.Size(max = 25) String loaiThamDu,
            @NotNull @jakarta.validation.constraints.PositiveOrZero Integer phienBanLoiMoi) {
    }

    @PostMapping("/{cuocHopId}/thanh-vien/{nguoiDungId}/moi-lai")
    public ResponseEntity<Void> moiLai(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("nguoiDungId") Integer nguoiDungId,
            @Valid @RequestBody MoiLaiRequest request,
            Authentication auth) {
        thanhVienCuocHopService
                .moiLai(
                        cuocHopId,
                        nguoiDungId,
                        nguoiDungHienTaiService.layNguoiDungId(auth),
                        request.thuMoi(),
                        request.loaiThamDu(),
                        request.phienBanLoiMoi());
        return ResponseEntity.noContent().build();
    }

    public record PhanLoaiLoiMoiRequest(
            @NotNull String loaiThamDu,
            @NotNull @jakarta.validation.constraints.PositiveOrZero Integer phienBanLoiMoi) {
    }

    @PutMapping("/{cuocHopId}/thanh-vien/{nguoiDungId}/phan-loai")
    public ResponseEntity<Void> phanLoaiLoiMoi(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("nguoiDungId") Integer nguoiDungId,
            @Valid @RequestBody PhanLoaiLoiMoiRequest request,
            Authentication auth) {
        thanhVienCuocHopService
                .phanLoaiLoiMoiCu(
                        cuocHopId,
                        nguoiDungId,
                        nguoiDungHienTaiService.layNguoiDungId(auth),
                        request.loaiThamDu(),
                        request.phienBanLoiMoi());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{cuocHopId}/thanh-vien/{nguoiDungId}/gui-lai-email")
    public ResponseEntity<Void> guiLaiEmailLoiMoi(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("nguoiDungId") Integer nguoiDungId,
            @Valid @RequestBody NoiDungThuMoi thuMoi,
            Authentication authentication) {
        thanhVienCuocHopService
                .guiLaiEmailLoiMoi(
                        cuocHopId,
                        nguoiDungId,
                        nguoiDungHienTaiService.layNguoiDungId(authentication),
                        thuMoi);
        return ResponseEntity.accepted().build();
    }

    @DeleteMapping("/{cuocHopId}/thanh-vien/{nguoiDungId}/loi-moi")
    public ResponseEntity<Void> thuHoiLoiMoi(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("nguoiDungId") Integer nguoiDungId,
            Authentication authentication) {
        thanhVienCuocHopService
                .thuHoiLoiMoi(
                        cuocHopId,
                        nguoiDungId,
                        nguoiDungHienTaiService.layNguoiDungId(authentication));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{cuocHopId}/thanh-vien")
    public List<ThanhVienCuocHopResponse> layDanhSachThanhVien(
            @PathVariable("cuocHopId") Integer cuocHopId,
            Authentication authentication) {

        Integer thuKyId = nguoiDungHienTaiService.layNguoiDungId(authentication);
        return thanhVienCuocHopService.layDanhSachThanhVien(cuocHopId, thuKyId);
    }

    @GetMapping("/{cuocHopId}/thanh-vien/nguoi-co-the-moi")
    public List<NguoiCoTheMoiResponse> layNguoiCoTheMoi(
            @PathVariable("cuocHopId") Integer cuocHopId,
            Authentication authentication) {

        Integer thuKyId = nguoiDungHienTaiService.layNguoiDungId(authentication);
        return thanhVienCuocHopService.layNguoiCoTheMoi(cuocHopId, thuKyId);
    }

    @PutMapping("/{cuocHopId}/thanh-vien/phan-hoi")
    public ResponseEntity<Void> phanHoiLoiMoi(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @Valid @RequestBody PhanHoiLoiMoiRequest request,
            Authentication authentication) {

        Integer nguoiDungId = nguoiDungHienTaiService.layNguoiDungId(authentication);

        thanhVienCuocHopService
                .phanHoiLoiMoi(
                        cuocHopId,
                        nguoiDungId,
                        request.thamDu(),
                        request.lyDo(),
                        request.phienBanLoiMoi());

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/thanh-vien/loi-moi-cua-toi")
    public List<LoiMoiChoPhanHoiResponse> layLoiMoiCuaToi(
            Authentication authentication) {

        Integer nguoiDungId = nguoiDungHienTaiService.layNguoiDungId(authentication);
        return thanhVienCuocHopService.layLoiMoiChoPhanHoi(nguoiDungId);
    }

    @GetMapping("/thanh-vien/dang-dien-ra-cua-toi")
    public List<CuocHopDangDienRaResponse> layCuocHopDangDienRaCuaToi(
            Authentication authentication) {
        return thanhVienCuocHopService
                .layCuocHopDangDienRaCuaToi(
                        nguoiDungHienTaiService.layNguoiDungId(authentication));
    }

    @GetMapping("/{cuocHopId}/thanh-vien/phong-hop")
    public CuocHopDangDienRaResponse layPhongHop(
            @PathVariable("cuocHopId") Integer cuocHopId,
            Authentication authentication) {
        return thanhVienCuocHopService
                .layPhongHop(
                        cuocHopId,
                        nguoiDungHienTaiService.layNguoiDungId(authentication));
    }

    @PutMapping("/{cuocHopId}/thanh-vien/tham-gia")
    public ThamGiaCuocHopResponse thamGiaCuocHop(
            @PathVariable("cuocHopId") Integer cuocHopId,
            Authentication authentication) {
        return new ThamGiaCuocHopResponse(
                thanhVienCuocHopService
                        .thamGiaCuocHop(
                                cuocHopId,
                                nguoiDungHienTaiService.layNguoiDungId(authentication)));
    }

    public record ThamGiaCuocHopResponse(LocalDateTime thoiGianDiemDanh) {
    }

    @PutMapping("/{cuocHopId}/thanh-vien/xac-nhan-tu-diem-danh")
    public int xacNhanTuDiemDanh(@PathVariable Integer cuocHopId, @RequestBody List<Integer> danhSach,
                                Authentication authentication) {
        Integer thuKyId = nguoiDungHienTaiService.layNguoiDungId(authentication);
        return thanhVienCuocHopService.xacNhanTuDiemDanh(cuocHopId, thuKyId, danhSach);
    }

    @PutMapping("/{cuocHopId}/thanh-vien/{nguoiDungId}/diem-danh")
    public ResponseEntity<Void> diemDanhThanhVien(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("nguoiDungId") Integer nguoiDungId,
            @Valid @RequestBody DiemDanhThanhVienRequest request,
            Authentication authentication) {

        Integer thuKyId = nguoiDungHienTaiService.layNguoiDungId(authentication);

        thanhVienCuocHopService
                .diemDanhThanhVien(
                        cuocHopId,
                        nguoiDungId,
                        thuKyId,
                        request.coMat());

        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{cuocHopId}/thanh-vien/{nguoiDungId}/roi-som")
    public ResponseEntity<Void> ghiNhanRoiSom(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("nguoiDungId") Integer nguoiDungId,
            Authentication authentication) {

        Integer thuKyId = nguoiDungHienTaiService.layNguoiDungId(authentication);
        thanhVienCuocHopService.ghiNhanRoiSom(cuocHopId, nguoiDungId, thuKyId);

        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{cuocHopId}/thanh-vien/{nguoiDungId}/quay-lai")
    public ResponseEntity<Void> ghiNhanQuayLai(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("nguoiDungId") Integer nguoiDungId,
            Authentication authentication) {
        thanhVienCuocHopService
                .ghiNhanQuayLai(
                        cuocHopId,
                        nguoiDungId,
                        nguoiDungHienTaiService.layNguoiDungId(authentication));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{cuocHopId}/thanh-vien/nhat-ky-tham-du")
    public List<com.example.demo.dto.response.NhatKyThamDuResponses.Moc> layNhatKyThamDu(
            @PathVariable("cuocHopId") Integer cuocHopId,
            Authentication authentication) {
        return thanhVienCuocHopService
                .layNhatKyThamDu(
                        cuocHopId,
                        nguoiDungHienTaiService.layNguoiDungId(authentication));
    }

    // Dùng lại hàm layNguoiDungId(Authentication) từ LichHopController.
}
