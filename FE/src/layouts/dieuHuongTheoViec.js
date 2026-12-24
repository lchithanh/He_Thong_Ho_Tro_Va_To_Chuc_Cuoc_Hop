// Chỉ lọc mục điều hướng. API vẫn quyết định quyền đọc và xử lý từng hồ sơ.
export function menuCanBo(menu, hoSo, soMuc, nguoiDungId, dangChon) {
  return menu.filter(({ id }) => {
    if (id === dangChon || soMuc[id] > 0) return true
    switch (id) {
      case 'tao-bieu-quyet':
        return hoSo.some(
          (h) =>
            h.nguoiChuTriId != null &&
            Number(h.nguoiChuTriId) === Number(nguoiDungId) &&
            ['DA_DUYET', 'DANG_DIEN_RA'].includes(h.trangThai),
        )
      case 'cuoc-hop-duoc-giao':
        return hoSo.some((h) => h.yeuCauBanGiaoId != null)
      case 'de-xuat':
        return hoSo.some((h) => h.duocLapKeHoach)
      case 'ho-so-chuyen-cap':
      case 'ho-so-cho-duyet':
      case 'van-ban-cho-phat-hanh':
        return false
      default:
        return true
    }
  })
}

export function dichXuLy(loai) {
  switch (loai) {
    case 'BIEN_BAN_CHO_DUYET':
      return ['ho-so-cho-duyet', 'bien-ban-duyet']
    case 'KET_LUAN_CHO_DUYET':
      return ['ho-so-cho-duyet', 'ket-luan']
    case 'BIEN_BAN_DA_DUYET':
      return ['van-ban-cho-phat-hanh', 'bien-ban-phat-hanh']
    // Kết luận đã duyệt được báo cho người soạn, còn chủ trì mới có quyền phát hành.
    default:
      return null
  }
}

export function uuTienCuocHop(ds, id) {
  if (id == null || !ds) return ds
  const trung = (muc) => String(muc.cuocHopId) === String(id)
  return [...ds.filter(trung), ...ds.filter((muc) => !trung(muc))]
}
