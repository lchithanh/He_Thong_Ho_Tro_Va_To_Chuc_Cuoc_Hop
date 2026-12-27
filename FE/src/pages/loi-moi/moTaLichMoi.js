import { DINH_DANG_GIO } from './hienThiLoiMoi.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

function moTaLich(loiMoi) {
  const { thoiGianBatDau, thoiGianKetThuc } = loiMoi
  if (!thoiGianBatDau) return 'Chưa có lịch xác nhận'
  if (!thoiGianKetThuc) return dinhDangNgayGio(thoiGianBatDau)
  const cungNgay = thoiGianBatDau.slice(0, 10) === thoiGianKetThuc.slice(0, 10)
  const ketThuc = cungNgay
    ? DINH_DANG_GIO.format(new Date(thoiGianKetThuc))
    : dinhDangNgayGio(thoiGianKetThuc)
  return `${dinhDangNgayGio(thoiGianBatDau)} – ${ketThuc}`
}

export { moTaLich }
