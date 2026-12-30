const prefix = 'emeeting:nhap-van-ban:'

export function khoaNhap(loai, hop) {
  try {
    const id = JSON.parse(sessionStorage.getItem('phienDangNhap'))?.nguoiDungId
    return id && hop ? prefix + id + ':' + hop + ':' + loai : null
  } catch { return null }
}

export function xoaNhap(loai, hop) {
  try {
    const key = khoaNhap(loai, hop)
    if (key) sessionStorage.removeItem(key)
  } catch { /* Trình duyệt có thể tắt lưu trữ */ }
}

export function xoaNhapVanBanKhiThoat() {
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith(prefix) || key.startsWith('ho-so-sau-hop-')) sessionStorage.removeItem(key)
    }
  } catch { /* Không có phiên lưu trữ */ }
}
