const CAC_TRUONG = [
  ['tieuDe', 'Tiêu đề'],
  ['mucTieu', 'Mục tiêu'],
  ['noiDungDuKien', 'Nội dung dự kiến'],
  ['loaiHinh', 'Hình thức'],
  ['phamViCuocHop', 'Phạm vi'],
  ['thoiGianBatDau', 'Giờ bắt đầu'],
  ['thoiGianKetThuc', 'Giờ kết thúc'],
  ['tenPhongHop', 'Phòng họp'],
  ['viTriPhongHop', 'Vị trí'],
  ['tenChuTri', 'Chủ trì'],
  ['tenThuKyCuocHop', 'Thư ký cuộc họp'],
  ['tyLeThamDuToiThieu', 'Tỷ lệ tham dự tối thiểu'],
]
const chuanHoa = (x) => (typeof x === 'string' ? x.trim() : (x ?? ''))

export function layThayDoiKeHoach(truoc, sau) {
  return CAC_TRUONG.filter(([khoa]) => chuanHoa(truoc[khoa]) !== chuanHoa(sau[khoa])).map(
    ([khoa, nhan]) => ({ khoa, nhan, truoc: truoc[khoa], sau: sau[khoa] }),
  )
}

export function layThayDoiTep(truoc, sau) {
  const idsTruoc = new Set(truoc.map((t) => t.taiLieuId))
  const idsSau = new Set(sau.map((t) => t.taiLieuId))
  return {
    them: sau.filter((t) => !idsTruoc.has(t.taiLieuId)),
    bo: truoc.filter((t) => !idsSau.has(t.taiLieuId)),
  }
}
