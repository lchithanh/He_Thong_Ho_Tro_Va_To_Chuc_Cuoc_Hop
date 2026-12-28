export function dongHo(ms) {
  if (!Number.isFinite(ms)) return '—'
  const s = Math.max(0, Math.floor(ms / 1000))
  const gio = Math.floor(s / 3600)
  const phut = Math.floor(s / 60) % 60
  const giay = s % 60
  const haiSo = (so) => String(so).padStart(2, '0')
  return haiSo(gio) + ':' + haiSo(phut) + ':' + haiSo(giay)
}

export function mocThamDu(ds = []) {
  const lichSu = []
  function themMoc(luc, ten, hoTen) {
    if (luc && Number.isFinite(Date.parse(luc))) lichSu.push({ luc, ten, hoTen })
  }
  for (const tv of ds) {
    themMoc(tv.thoiGianTuDiemDanh, 'Tự điểm danh', tv.hoTen)
    if (tv.thoiGianDiemDanh !== tv.thoiGianTuDiemDanh) {
      themMoc(tv.thoiGianDiemDanh, 'Điểm danh', tv.hoTen)
    }
    themMoc(tv.thoiGianRoiCuocHop, 'Rời họp', tv.hoTen)
  }
  return lichSu.sort((a, b) => Date.parse(b.luc) - Date.parse(a.luc))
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
function trangThaiHienDien(muc, thanhVien) {
  if (muc.daCoMat) return 'CO_MAT'
  if (thanhVien.thoiGianRoiCuocHop) return 'DA_ROI'
  if (muc.trangThaiMoi === 'TU_CHOI' || thanhVien.trangThaiThamDu === 'VANG_MAT') return 'VANG_MAT'
  return 'CHUA_DIEM_DANH'
}

export function danhSachDiemDanh(baoCao, danhSach = []) {
  if (!Array.isArray(baoCao?.danhSachThamDu)) return null
  const ds = Array.isArray(danhSach) ? danhSach : []
  const theoId = new Map()
  for (const thanhVien of ds) theoId.set(thanhVien.nguoiDungId, thanhVien)

  const hienHanh = []
  const ids = new Set()
  for (const muc of baoCao.danhSachThamDu) {
    if (muc.khachNgoai) continue
    ids.add(muc.id)
    const tv = theoId.get(muc.id) || {}
    hienHanh.push({
      ...tv,
      nguoiDungId: muc.id,
      hoTen: muc.hoTen || tv.hoTen,
      vaiTroHienHanh: muc.vaiTro,
      loaiThamDu: muc.loaiThamDu,
      trangThaiMoi: muc.trangThaiMoi,
      trangThaiHienDien: trangThaiHienDien(muc, tv),
      coTheDiemDanh: muc.coTheDiemDanh === true,
      hoatDong: muc.hoatDong === true,
      daCoMat: muc.daCoMat === true,
    })
  }
  const ngoaiThanhPhan = []
  for (const tv of ds) {
    if (!ids.has(tv.nguoiDungId)) ngoaiThanhPhan.push(tv)
  }
  return { hienHanh, ngoaiThanhPhan }
}

export function tongHopDiemDanh(ds = []) {
  const dem = { tong: ds.length, coMat: 0, vangMat: 0, roiSom: 0, chuaThamGia: 0, canDoiChieu: 0 }
  for (const tv of ds) {
    switch (tv.trangThaiHienDien) {
      case 'CO_MAT':
        dem.coMat++
        break
      case 'VANG_MAT':
        dem.vangMat++
        break
      case 'DA_ROI':
        dem.roiSom++
        break
      case 'CHUA_DIEM_DANH':
        dem.chuaThamGia++
        break
    }
    if (tv.coTheDiemDanh && tv.thoiGianTuDiemDanh && !tv.thoiGianDoiChieuDiemDanh) dem.canDoiChieu++
  }
  return dem
}

export function mocDenMuon(duKien, thucTe) {
  let moc = null
  for (const giaTri of [duKien, thucTe]) {
    if (!giaTri) continue
    const luc = Date.parse(giaTri)
    if (Number.isFinite(luc) && (moc === null || luc > moc)) moc = luc
  }
  return moc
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
