import { khopTuKhoa } from '../../utils/timKiem.js'
import { VAN_BAN, phienBan } from './phanPhoi.js'

export const trangThaiEmail = {
  KHONG_GUI: 'Không gửi email',
  DANG_GUI: 'Đang gửi',
  DA_GUI: 'Đã gửi email',
  LOI: 'Gửi email lỗi',
}

export function tenBan(mau, loai) {
  return VAN_BAN[loai] + ' v' + phienBan(mau, loai)
}

export function duocCap(nguoi, loai) {
  return !nguoi.khach || nguoi.tep.includes(loai)
}

export function locNguoi(mau, tim, loc) {
  const ds = Object.keys(VAN_BAN).filter((ma) => phienBan(mau, ma) > 0)
  return mau.danhSach.filter((n) => {
    if (!khopTuKhoa([n.ten, n.ma], tim)) return false
    switch (loc) {
      case 'thieu': return ds.some((ma) => duocCap(n, ma) && !n.daCap.includes(ma))
      case 'loi': return n.daCap.some((ma) => mau.theoDoi[ma].daCap[n.ma]?.email === 'LOI')
      case 'khach': return n.khach
      case 'noi-bo': return !n.khach
      case 'bien-ban':
      case 'ket-luan': return n.daCap.includes(loc)
      default: return true
    }
  })
}

// Một lệnh chỉ thu hồi đúng các quyền đang được đánh dấu ở một cột.
export function lenhThuHoi(mau, hien, chon) {
  const lenh = []
  for (const ma of Object.keys(VAN_BAN)) {
    if (!phienBan(mau, ma)) continue
    const nguoiNhan = []
    for (const n of hien) {
      if (n.daCap.includes(ma) && chon[ma]?.includes(n.ma)) nguoiNhan.push(n.ma)
    }
    if (nguoiNhan.length) lenh.push({ thuHoi: true, vanBan: [ma], nguoiNhan })
  }
  return lenh
}

// Gửi lại email cho đúng một người, không tự gửi kèm ZIP.
export function lenhGuiLai(mau, nguoi, loai) {
  return {
    guiLai: true, email: true,
    kemLienKet: !!mau.lienKet && !!mau.congKhach,
    nguoiNhan: [nguoi.ma],
    vanBan: [loai],
  }
}

export function hoiGuiLai(mau, nguoi, loai, lenh) {
  const kem = lenh.kemLienKet ? ' (kèm liên kết)?' : ' (chỉ thông báo)?'
  return 'Gửi lại email ' + tenBan(mau, loai) + ' cho ' + nguoi.ten + kem
}
