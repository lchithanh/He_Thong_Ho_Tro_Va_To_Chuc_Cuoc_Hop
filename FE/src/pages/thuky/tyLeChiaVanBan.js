export const TY_LE_MIN = 25
export const TY_LE_MAX = 75

export function gioiHanTyLe(giaTri, macDinh = 60) {
  return Number.isFinite(giaTri)
    ? Math.max(TY_LE_MIN, Math.min(TY_LE_MAX, Math.round(giaTri)))
    : macDinh
}

// Tọa độ tâm tay kéo; hai cột chia phần diện tích còn lại sau thanh chia.
export function tyLeTuConTro(x, trai, rong, rongThanh, macDinh) {
  const rongHaiCot = rong - rongThanh
  if (rongHaiCot <= 0) return macDinh
  return gioiHanTyLe(((x - trai - rongThanh / 2) / rongHaiCot) * 100, macDinh)
}

export function tyLeTuPhim(phim, hienTai, macDinh, nhanh = false) {
  const buoc = nhanh ? 10 : 5
  if (phim === 'ArrowLeft') return gioiHanTyLe(hienTai - buoc)
  if (phim === 'ArrowRight') return gioiHanTyLe(hienTai + buoc)
  if (phim === 'Home') return TY_LE_MIN
  if (phim === 'End') return TY_LE_MAX
  if (phim === 'Enter') return macDinh
  return null
}
