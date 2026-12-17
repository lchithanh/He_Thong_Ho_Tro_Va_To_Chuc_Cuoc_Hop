export function dongHo(ms) {
  if (!Number.isFinite(ms)) return '—'
  const s = Math.max(0, Math.floor(ms / 1000))
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map(v => String(v).padStart(2, '0')).join(':')
}

export function mocThamDu(ds = []) {
  return ds.flatMap(tv => [
    [tv.thoiGianTuDiemDanh, 'Tự điểm danh'],
    [tv.thoiGianDiemDanh !== tv.thoiGianTuDiemDanh && tv.thoiGianDiemDanh, 'Điểm danh'],
    [tv.thoiGianRoiCuocHop, 'Rời họp'],
  ].filter(([luc]) => luc && Number.isFinite(Date.parse(luc)))
    .map(([luc, ten]) => ({luc, ten, hoTen: tv.hoTen})))
    .sort((a,b) => Date.parse(b.luc) - Date.parse(a.luc))
}

export function tyLeHop(bc) {
  if (!Number.isInteger(bc?.coMat) || !Number.isInteger(bc?.tongMoi) || bc.tongMoi <= 0) return null
  return Math.floor(1000 * bc.coMat / bc.tongMoi) / 10
}

/** Quorum uses only the eligible population from the server; total attendance is displayed separately. */
export function duLieuTyLeYeuCau(bc) {
  const tong = bc?.tongTinhTyLe
  const coMat = bc?.coMatTinhTyLe
  const nguong = bc?.tyLeToiThieu
  if (!Number.isInteger(tong) || !Number.isInteger(coMat) || tong < 0 || coMat < 0 || coMat > tong
      || !Number.isFinite(nguong) || nguong < 0 || nguong > 100) return null
  return {
    tong, coMat, nguong,
    tyLe: tong > 0 ? Math.floor(1000 * coMat / tong) / 10 : null,
    canThem: Math.max(0, Math.ceil(tong * nguong / 100) - coMat),
  }
}
