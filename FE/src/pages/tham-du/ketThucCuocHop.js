export function coTheXacNhanKetThuc({ baoCao, daDoiChieu, dangXuLy, loi, ghiChuChuaLuu }) {
  return (
    baoCao?.duocKetThuc === true &&
    Array.isArray(baoCao.phienCanDong) &&
    baoCao.phienCanDong.length === 0 &&
    daDoiChieu === true &&
    !dangXuLy &&
    !loi &&
    !ghiChuChuaLuu
  )
}

export function thongKePhienKetThuc(phien = []) {
  return {
    bieuQuyet: phien.filter((p) => p.loai === 'bieu-quyet').length,
    deCu: phien.filter((p) => p.loai === 'de-cu').length,
    bauChon: phien.filter((p) => p.loai === 'bau-chon').length,
  }
}
