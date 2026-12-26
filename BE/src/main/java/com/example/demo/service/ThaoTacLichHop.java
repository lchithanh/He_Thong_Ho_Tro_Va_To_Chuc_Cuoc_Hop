package com.example.demo.service;

import java.time.LocalDateTime;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.PhongHop;

/** Kiểm tra mốc thời gian và điều kiện chuyển trạng thái của từng lịch. */
final class ThaoTacLichHop {

    private ThaoTacLichHop() {
    }

    static boolean dangDeXuat(LichHop lichHop) {
        return "DE_XUAT".equals(lichHop.getTrangThai());
    }

    static LocalDateTime hanPhanHoiDoiLich(LichHop lich) {
        if (lich.getHanPhanHoiDoiLich() != null) {
            return lich.getHanPhanHoiDoiLich();
        }
        LocalDateTime batDau = lich.getThoiGianBatDau();
        LichHop lichCu = lich.getLichThayThe();
        if (lichCu != null && lichCu.getThoiGianBatDau().isBefore(batDau)) {
            return lichCu.getThoiGianBatDau();
        } else {
            return batDau;
        }
    }

    /** Chọn hạn mặc định trước giờ họp 15 phút. Nếu quá sát giờ, dùng nửa khoảng thời gian còn lại. */
    static LocalDateTime chonHanPhanHoiDoiLich(
            LocalDateTime hienTai,
            LocalDateTime batDauCu,
            LocalDateTime batDauMoi,
            LocalDateTime hanYeuCau) {
        // Nếu giờ cũ đã qua mà cuộc họp chưa mở, vẫn cho lập lịch thay thế.
        LocalDateTime gioSomNhat;
        if (batDauCu.isAfter(hienTai) && batDauCu.isBefore(batDauMoi)) {
            gioSomNhat = batDauCu;
        } else {
            gioSomNhat = batDauMoi;
        }
        LocalDateTime han = hanYeuCau == null ? gioSomNhat.minusMinutes(15) : hanYeuCau;
        if (hanYeuCau == null && !han.isAfter(hienTai)) {
            han = hienTai
                    .plus(java.time.Duration.between(hienTai, gioSomNhat).dividedBy(2))
                    .withNano(0);
        }
        // Hạn phản hồi phải nằm sau thời điểm hiện tại và trước giờ họp sớm nhất.
        if (!han.isAfter(hienTai) || !han.isBefore(gioSomNhat)) {
            throw new IllegalArgumentException(
                    "Hạn phản hồi phải sau hiện tại và trước giờ bắt đầu của lịch còn hiệu lực.");
        }
        return han;
    }

    static boolean daXacNhan(LichHop lichHop) {
        return "DA_XAC_NHAN".equals(lichHop.getTrangThai());
    }

    static boolean phongSanSang(CuocHop cuocHop, LichHop lich) {
        if (lich == null) {
            return false;
        }
        PhongHop phong = lich.getPhongHop();
        if (phong == null) {
            return cuocHop == null || !"TRUC_TIEP".equals(cuocHop.getLoaiHinh());
        }
        return "SAN_SANG".equals(phong.getTrangThai());
    }

    static boolean coTheGiuLichCu(CuocHop cuocHop, LichHop lich, LocalDateTime thoiDiemHienTai) {
        return lich != null
                && daXacNhan(lich)
                && lich.getThoiGianBatDau() != null
                && lich.getThoiGianBatDau().isAfter(thoiDiemHienTai)
                && phongSanSang(cuocHop, lich);
    }

    static boolean coTheXacNhan(LichHop lichHop) {
        return dangDeXuat(lichHop);
    }

    static void xacNhan(LichHop lichHop, NguoiDung nguoiXacNhan) {
        if (!coTheXacNhan(lichHop)) {
            throw new IllegalStateException("Chỉ được xác nhận lịch đang ở trạng thái đề xuất");
        }
        lichHop.setNguoiXacNhan(nguoiXacNhan);
        lichHop.setThoiGianXacNhan(LocalDateTime.now());
        lichHop.setTrangThai("DA_XAC_NHAN");
    }

    static void danhDauDaBiThayThe(LichHop lichHop) {

        if (!daXacNhan(lichHop)) {
            throw new IllegalStateException(
                    "Chỉ được thay thế lịch đã xác nhận");
        }

        lichHop.setTrangThai("THAY_THE");
    }

    static void capNhatLich(
            LichHop lichHop,
            PhongHop phongHopMoi,
            LocalDateTime thoiGianBatDauMoi,
            LocalDateTime thoiGianKetThucMoi,
            String lyDoThayDoiMoi) {

        if (!coTheCapNhat(lichHop)) {
            throw new IllegalStateException(
                    "Chỉ được cập nhật lịch đang ở trạng thái đề xuất");
        }

        lichHop.setPhongHop(phongHopMoi);
        lichHop.setThoiGianBatDau(thoiGianBatDauMoi);
        lichHop.setThoiGianKetThuc(thoiGianKetThucMoi);
        lichHop.setLyDoThayDoi(lyDoThayDoiMoi);
    }

    static boolean daTuChoi(LichHop lichHop) {
        return "TU_CHOI".equals(lichHop.getTrangThai());
    }

    static boolean daHuy(LichHop lichHop) {
        return "DA_HUY".equals(lichHop.getTrangThai());
    }

    static boolean daBiThayThe(LichHop lichHop) {
        return "THAY_THE".equals(lichHop.getTrangThai());
    }

    static boolean coTheCapNhat(LichHop lichHop) {
        return dangDeXuat(lichHop);
    }

    static boolean coTheTuChoi(LichHop lichHop) {
        return dangDeXuat(lichHop);
    }

    static boolean coTheHuy(LichHop lichHop) {
        return dangDeXuat(lichHop) || daXacNhan(lichHop);
    }

    static void tuChoi(LichHop lichHop, NguoiDung nguoiXacNhan, String lyDoTuChoi) {
        if (!coTheTuChoi(lichHop)) {
            throw new IllegalStateException("Chỉ được từ chối lịch đang ở trạng thái đề xuất");
        }
        lichHop.setNguoiXacNhan(nguoiXacNhan);
        lichHop.setThoiGianXacNhan(LocalDateTime.now());
        lichHop.setTrangThai("TU_CHOI");
        lichHop.setLyDoThayDoi(lyDoTuChoi);
    }

    static void ganVoiLichBiThayThe(LichHop lichHop, LichHop lichCu) {
        if (!dangDeXuat(lichHop)) {
            throw new IllegalStateException("Lịch mới phải đang ở trạng thái đề xuất");
        }
        lichHop.setLichThayThe(lichCu);
    }

    static void huyLich(LichHop lichHop, String lyDoHuy) {
        if (!coTheHuy(lichHop)) {
            throw new IllegalStateException("Chỉ được hủy lịch đang đề xuất hoặc đã xác nhận");
        }
        lichHop.setTrangThai("DA_HUY");
        lichHop.setLyDoThayDoi(lyDoHuy);
    }

    static void dongLichThuocKeHoachBiTuChoi(LichHop lich) {
        if (dangDeXuat(lich)) {
            lich.setTrangThai("TU_CHOI");
        }
    }

    static void boLichBiTuChoi(LichHop lich, String lyDo) {
        if (!daTuChoi(lich) && !dangDeXuat(lich)) {
            throw new IllegalStateException("Chỉ bỏ lịch đề xuất đã bị từ chối");
        }
        lich.setTrangThai("DA_HUY");
        lich.setLyDoThayDoi(lyDo);
    }

    static LichHop taoDeXuat(
            CuocHop cuocHop,
            PhongHop phongHop,
            NguoiDung nguoiDeXuat,
            LocalDateTime batDau,
            LocalDateTime ketThuc,
            String lyDo) {
        LichHop lich = new LichHop();
        lich.setTrangThai("DE_XUAT");
        lich.setCuocHop(cuocHop);
        lich.setPhongHop(phongHop);
        lich.setNguoiDeXuat(nguoiDeXuat);
        lich.setThoiGianBatDau(batDau);
        lich.setThoiGianKetThuc(ketThuc);
        lich.setLyDoThayDoi(lyDo);
        return lich;
    }
}
