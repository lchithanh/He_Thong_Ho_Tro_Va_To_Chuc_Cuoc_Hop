// Phiếu tự do và phiếu tối đa N cho phép chọn ít hơn giới hạn.
export function kiemTraPhieuHopLe(soDaChon, gioiHan, kieuLuaChon) {
  if (soDaChon <= 0 || !Number.isFinite(soDaChon)) return false
  if (!(soDaChon <= gioiHan)) return false
  if (kieuLuaChon === 'FREE' || kieuLuaChon === 'MAX_N') return true
  return soDaChon === gioiHan
}

export function locUngVienTheoNguon(duLieu, nguon) {
  const thanhVien = duLieu.thanhVien ?? []
  const ungVien = duLieu.ungVienCoTheChon ?? thanhVien
  if (nguon === 'all') return ungVien

  const idTrongHop = new Set(thanhVien.map((nguoi) => nguoi.nguoiDungId))
  return ungVien.filter((nguoi) => {
    const trongHop = idTrongHop.has(nguoi.nguoiDungId)
    return nguon === 'inside' ? trongHop : !trongHop
  })
}

export function taoCauHinhVong(cacVong, soUngVien) {
  return cacVong.map((vong, viTri) => {
    let soLuaChonMoiPhieu = vong.soLuaChonMoiPhieu
    if (vong.kieuLuaChon === 'FREE') {
      // Từ vòng hai, chỉ những người được chọn ở vòng trước đi tiếp.
      soLuaChonMoiPhieu = viTri === 0 ? Math.max(1, soUngVien) : cacVong[viTri - 1].soNguoiDuocChon
    }
    return { ...vong, soLuaChonMoiPhieu }
  })
}

export function khopVong({ cuocBau, cacVong }, boLoc) {
  if (!boLoc) return true
  // Vẫn cần hiển thị vòng đang chờ phân định dù đã có vòng khác.
  if (boLoc === 'CHO_PHAN_DINH' && cacVong.some(({ vong }) => vong.trangThai === boLoc)) return true
  const { trangThaiDeCu } = cuocBau
  const trangThai = ['DANG_DE_CU', 'DA_HUY'].includes(trangThaiDeCu)
    ? trangThaiDeCu
    : cacVong.at(-1)?.vong.trangThai
  if (boLoc === 'da-chot') return ['DA_CHOT', 'DA_HUY'].includes(trangThai)
  return trangThai === boLoc
}
