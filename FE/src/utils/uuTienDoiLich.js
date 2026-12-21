export function xepDoiLich(a,b) {
  const bac = m => m.batBuoc !== false && m.conHan && m.dongY == null ? (m.laChuTri ? 0 : 1) : 2
  return bac(a)-bac(b) || (a.hanPhanHoi || '').localeCompare(b.hanPhanHoi || '')
}
export function loaiThayDoi(m) {
  const phong = m.tenPhongCu !== m.tenPhongMoi
  const gio = m.batDauCu !== m.batDauMoi || m.ketThucCu !== m.ketThucMoi
  return phong && gio ? 'Đổi giờ và phòng' : phong ? 'Đổi phòng · Giữ nguyên giờ' : 'Đổi thời gian'
}
