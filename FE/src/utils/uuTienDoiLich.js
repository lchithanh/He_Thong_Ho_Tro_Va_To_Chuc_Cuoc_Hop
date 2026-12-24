export function xepDoiLich(a, b) {
  const bac = (m) => (m.batBuoc !== false && m.conHan && m.dongY == null ? (m.laChuTri ? 0 : 1) : 2)
  return bac(a) - bac(b) || (a.hanPhanHoi || '').localeCompare(b.hanPhanHoi || '')
}
export function loaiThayDoi(m) {
  const phong = m.tenPhongCu !== m.tenPhongMoi
  const gio = m.batDauCu !== m.batDauMoi || m.ketThucCu !== m.ketThucMoi
  return phong && gio ? 'Đổi giờ và phòng' : phong ? 'Đổi phòng · Giữ nguyên giờ' : 'Đổi thời gian'
}

export function choChot(m, now = Date.now()) {
  return (
    m.duocChot === true &&
    Number.isInteger(m.tong) &&
    m.tong >= 0 &&
    m.dongY === m.tong &&
    m.tuChoi === 0 &&
    Date.parse(m.batDauMoi + '+07:00') > now
  )
}

export function conDungDeXuat(chon, moi) {
  return [
    'lichHopId',
    'cuocHopId',
    'batDauMoi',
    'ketThucMoi',
    'tenPhongMoi',
    'tong',
    'lyDo',
    'batDauCu',
    'ketThucCu',
    'tenPhongCu',
    'tieuDe',
  ].every((k) => chon[k] === moi[k])
}
