export const LOAI_Y_KIEN = 'yKienChinh'
export const LOAI_CHOT = 'noiDungChot'

// Ghi chú vẫn dùng đúng bốn trường và phiên bản hiện có của API.
export function taoNhapGhiChu(muc = null, nguoiGhiTiep = '') {
  return {
    nguoiPhatBieu: muc ? muc.nguoiPhatBieu ?? '' : nguoiGhiTiep,
    chuDe: muc?.chuDe ?? '',
    yKienChinh: muc?.yKienChinh ?? '',
    noiDungChot: muc?.noiDungChot ?? '',
  }
}

export function coNoiDungGhiChu(nhap) {
  return Boolean(nhap.yKienChinh.trim() || nhap.noiDungChot.trim())
}

export function loaiGhiChuBanDau(nhap) {
  return !nhap.yKienChinh.trim() && nhap.noiDungChot.trim() ? LOAI_CHOT : LOAI_Y_KIEN
}

export function taoDuLieuGhiChu(nhap, muc) {
  return { ...nhap, phienBan: muc?.phienBan }
}

// Chỉ gợi ý những người còn trong danh sách hợp lệ, không tự gán người phát biểu.
export function nguoiPhatBieuGanDay(danhSach, thanhVien, gioiHan = 3) {
  const tenHopLe = new Set(thanhVien.map(muc => muc.hoTen))
  return [...new Set([...danhSach].reverse().map(muc => muc.nguoiPhatBieu)
    .filter(ten => ten && tenHopLe.has(ten)))].slice(0, gioiHan)
}
