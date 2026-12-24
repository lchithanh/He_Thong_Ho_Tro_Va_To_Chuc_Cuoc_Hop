export function dongHo(ms) {
  if (!Number.isFinite(ms)) return '—'
  const s = Math.max(0, Math.floor(ms / 1000))
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
}

export function mocThamDu(ds = []) {
  return ds
    .flatMap((tv) =>
      [
        [tv.thoiGianTuDiemDanh, 'Tự điểm danh'],
        [tv.thoiGianDiemDanh !== tv.thoiGianTuDiemDanh && tv.thoiGianDiemDanh, 'Điểm danh'],
        [tv.thoiGianRoiCuocHop, 'Rời họp'],
      ]
        .filter(([luc]) => luc && Number.isFinite(Date.parse(luc)))
        .map(([luc, ten]) => ({ luc, ten, hoTen: tv.hoTen })),
    )
    .sort((a, b) => Date.parse(b.luc) - Date.parse(a.luc))
}

export function tyLeHop(bc) {
  if (!Number.isInteger(bc?.coMat) || !Number.isInteger(bc?.tongMoi) || bc.tongMoi <= 0) return null
  return Math.floor((1000 * bc.coMat) / bc.tongMoi) / 10
}

/** Quorum uses only the eligible population from the server; total attendance is displayed separately. */
export function duLieuTyLeYeuCau(bc) {
  const tong = bc?.tongTinhTyLe
  const coMat = bc?.coMatTinhTyLe
  const nguong = bc?.tyLeToiThieu
  if (
    !Number.isInteger(tong) ||
    !Number.isInteger(coMat) ||
    tong < 0 ||
    coMat < 0 ||
    coMat > tong ||
    !Number.isFinite(nguong) ||
    nguong < 0 ||
    nguong > 100
  )
    return null
  return {
    tong,
    coMat,
    nguong,
    tyLe: tong > 0 ? Math.floor((1000 * coMat) / tong) / 10 : null,
    canThem: Math.max(0, Math.ceil((tong * nguong) / 100) - coMat),
  }
}

/** Thành phần theo báo cáo máy chủ; bản ghi lời mời cũ không được dùng làm mẫu số. */
export function danhSachDiemDanh(baoCao, danhSach = []) {
  if (!Array.isArray(baoCao?.danhSachThamDu)) return null
  const ds = Array.isArray(danhSach) ? danhSach : []
  const byId = new Map(ds.map((tv) => [tv.nguoiDungId, tv]))
  const dsNoiBo = baoCao.danhSachThamDu.filter((tv) => !tv.khachNgoai)
  const ids = new Set(dsNoiBo.map((tv) => tv.id))
  const hienHanh = dsNoiBo.map((muc) => {
    const tv = byId.get(muc.id) || {}
    const trangThai = muc.daCoMat
      ? 'CO_MAT'
      : tv.thoiGianRoiCuocHop
        ? 'DA_ROI'
        : muc.trangThaiMoi === 'TU_CHOI' || tv.trangThaiThamDu === 'VANG_MAT'
          ? 'VANG_MAT'
          : 'CHUA_DIEM_DANH'
    return {
      ...tv,
      nguoiDungId: muc.id,
      hoTen: muc.hoTen || tv.hoTen,
      vaiTroHienHanh: muc.vaiTro,
      loaiThamDu: muc.loaiThamDu,
      trangThaiMoi: muc.trangThaiMoi,
      trangThaiHienDien: trangThai,
      coTheDiemDanh: muc.coTheDiemDanh === true,
      hoatDong: muc.hoatDong === true,
      daCoMat: muc.daCoMat === true,
    }
  })
  return { hienHanh, ngoaiThanhPhan: ds.filter((tv) => !ids.has(tv.nguoiDungId)) }
}

export function tongHopDiemDanh(ds = []) {
  const dem = (trangThai) => ds.filter((tv) => tv.trangThaiHienDien === trangThai).length
  return {
    tong: ds.length,
    coMat: dem('CO_MAT'),
    vangMat: dem('VANG_MAT'),
    roiSom: dem('DA_ROI'),
    chuaThamGia: dem('CHUA_DIEM_DANH'),
    canDoiChieu: ds.filter(
      (tv) => tv.coTheDiemDanh && tv.thoiGianTuDiemDanh && !tv.thoiGianDoiChieuDiemDanh,
    ).length,
  }
}

export function mocDenMuon(duKien, thucTe) {
  const ds = [duKien, thucTe]
    .filter(Boolean)
    .map((v) => Date.parse(v))
    .filter(Number.isFinite)
  return ds.length ? Math.max(...ds) : null
}

export function daDenMuon(tv, moc) {
  const luc = Date.parse(tv?.thoiGianDiemDanh)
  return (
    (tv?.trangThaiHienDien === 'CO_MAT' || tv?.trangThaiHienDien === 'DA_ROI') &&
    moc != null &&
    Number.isFinite(luc) &&
    luc > moc
  )
}
