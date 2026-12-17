// Frontend chỉ hiển thị và khóa thao tác; quyền bắt đầu do API xác nhận lại.
export function coTheBatDau(baoCao, lyDo = '') {
  if (!baoCao || !Array.isArray(baoCao.canXuLy) || baoCao.canXuLy.length) return false
  if (Array.isArray(baoCao.dieuKien) && baoCao.dieuKien.some(m => m.ma !== 'TY_LE' && !m.dat)) return false
  if (baoCao.duocBatDau && baoCao.datTyLe) return true
  const noiDung = lyDo.trim()
  return Boolean(baoCao.duocNgoaiLe && !baoCao.datTyLe && noiDung && noiDung.length <= 1000)
}

export function tongHopTyLe(baoCao) {
  const coMat = baoCao.coMatTinhTyLe ?? baoCao.coMat ?? 0
  const tong = baoCao.tongTinhTyLe ?? baoCao.tongMoi ?? 0
  return { coMat, tong, hienThi: tong ? (100 * coMat / tong).toFixed(1) : '0.0' }
}
