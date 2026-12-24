const NHOM_DIEU_HUONG = [
  { id: 'dieu-hanh', ten: 'Điều hành', ids: ['lich-hop'] },
  {
    id: 'xu-ly',
    ten: 'Xử lý hồ sơ',
    ids: [
      'de-xuat-cua-toi',
      'de-xuat',
      'ho-so-ra-soat',
      'ho-so-chuyen-cap',
      'ho-so-cho-duyet',
      'phan-hoi-ke-hoach',
    ],
  },
  {
    id: 'tham-du',
    ten: 'Tổ chức và tham dự',
    ids: ['cuoc-hop-duoc-giao', 'loi-moi', 'phan-hoi-doi-lich'],
  },
  {
    id: 'sau-hop',
    ten: 'Trong và sau họp',
    ids: [
      'bau-chon',
      'tao-bieu-quyet',
      'tham-gia-bieu-quyet',
      'van-ban-cho-phat-hanh',
      'ho-so-sau-hop',
      'van-ban-da-phat-hanh',
    ],
  },
  {
    id: 'quan-tri',
    ten: 'Quản trị hệ thống',
    ids: [
      'tai-khoan',
      'phong-ban',
      'phong-hop',
      'thiet-bi',
      'phan-cong-thu-ky',
      'doi-soat-kho-tep',
    ],
  },
]

export function taoNhomDieuHuong(dieuHuong) {
  const nhomMenu = NHOM_DIEU_HUONG.map(({ id, ten, ids }) => ({
    id,
    ten,
    muc: ids.map((idMuc) => dieuHuong.find((muc) => muc.id === idMuc)).filter(Boolean),
  })).filter(({ muc }) => muc.length > 0)
  const mucKhac = dieuHuong.filter(({ id }) => !NHOM_DIEU_HUONG.some(({ ids }) => ids.includes(id)))
  if (mucKhac.length > 0) nhomMenu.push({ id: 'khac', ten: 'Khác', muc: mucKhac })
  return nhomMenu
}
