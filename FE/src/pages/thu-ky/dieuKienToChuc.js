// Frontend chỉ hiển thị và khóa thao tác; quyền bắt đầu do API xác nhận lại.
// Backend phân loại kiểm tra nào khóa cứng, kiểm tra nào cần xác nhận ngoại lệ.
export function laDieuKienBatBuoc(m) {
  return typeof m.batBuoc === 'boolean' ? m.batBuoc : m.ma !== 'TY_LE'
}

export function coTheBatDau(baoCao, lyDo = '') {
  if (!baoCao || !Array.isArray(baoCao.canXuLy) || baoCao.canXuLy.length) return false
  const ds = baoCao.dieuKien ?? []
  if (ds.some((m) => laDieuKienBatBuoc(m) && !m.dat)) return false
  const coCanhBao = Boolean(
    baoCao.canXacNhan?.length || ds.some((m) => !laDieuKienBatBuoc(m) && !m.dat) || !baoCao.datTyLe,
  )
  if (baoCao.duocBatDau && !coCanhBao) return true
  const noiDung = lyDo.trim()
  return Boolean(
    baoCao.duocNgoaiLe && coCanhBao && noiDung && noiDung.length <= (baoCao.gioiHanLyDo ?? 1000),
  )
}

export function tongHopTyLe(baoCao) {
  const coMat = baoCao.coMatTinhTyLe ?? baoCao.coMat ?? 0
  const tong = baoCao.tongTinhTyLe ?? baoCao.tongMoi ?? 0
  return { coMat, tong, hienThi: tong ? ((100 * coMat) / tong).toFixed(1) : '0.0' }
}
