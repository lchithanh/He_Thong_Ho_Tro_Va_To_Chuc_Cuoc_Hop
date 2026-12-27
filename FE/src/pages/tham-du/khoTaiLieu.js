export function vanBanHienHanh(hs) {
  return [
    ['bien-ban', 'Biên bản', hs.bienBan],
    ['ket-luan', 'Kết luận', hs.ketLuan],
  ].filter(
    ([, , vb]) =>
      vb?.coTheXem && vb.trangThai === 'DA_PHAT_HANH' && vb.hieuLuc?.trangThai === 'HIEN_HANH',
  )
}

export function danhSachTep(hs, base, pdf) {
  const ds = []
  function them(tep, nhom) {
    const dinhDang = tep.ten?.split('.').pop().toLowerCase()
    if (['pdf', 'docx', 'doc', 'xlsx', 'xls'].includes(dinhDang)) {
      ds.push({ ...tep, nhom, dinhDang, choXem: ['pdf', 'docx', 'xlsx'].includes(dinhDang) })
    }
  }
  for (const t of hs.keHoach ?? []) them(t, 'Kế hoạch')
  for (const t of hs.chiaSe ?? []) them(t, 'Chia sẻ')
  for (const nq of hs.nghiQuyet ?? []) {
    if (nq.ngayCongBo && nq.trangThai !== 'NHAP' && nq.taiLieuId) {
      them(
        {
          ten: 'Nghi-quyet-' + nq.nghiQuyetId + '.pdf',
          duongDan: base + '/nghi-quyet/' + nq.nghiQuyetId + '/tep',
        },
        'Nghị quyết · ' + nq.tieuDe,
      )
    }
  }
  for (const [loai, ten, vb] of vanBanHienHanh(hs)) {
    for (const t of vb.taiLieu ?? []) them(t, ten + ' · Đính kèm bản gốc')
    const v = vb.hieuLuc.phienBan
    const muc = pdf[loai]
    const tep = muc?.tep?.find((t) => t.phienBan === v && muc.phienBan === v)
    if (tep)
      them(
        { ten: tep.tenTep, duongDan: base + '/van-ban/' + loai + '/tep-chinh-thuc/' + v },
        ten + ' · Chính thức · Bản ' + v,
      )
  }
  return ds
}
