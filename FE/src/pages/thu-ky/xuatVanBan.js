import apiClient from '../../api/apiClient.js'

// Trình duyệt chỉ gửi nội dung đang xem hoặc đang soạn để máy chủ tạo bản sao.
export async function taoBanSao(mau, kieu, token) {
  if (kieu !== 'docx' && kieu !== 'pdf') throw new Error('Định dạng xuất không được hỗ trợ.')
  const thongTin = []
  for (const [nhan, giaTri] of mau.thongTin || []) {
    if (giaTri != null && giaTri !== '') thongTin.push([String(nhan), String(giaTri)])
  }
  const ngay = mau.ngayPhatHanh ? new Date(mau.ngayPhatHanh) : null
  const ngayPhatHanh = ngay && !Number.isNaN(ngay.getTime()) ? 'ngày ' + ngay.getDate() + ' tháng ' + (ngay.getMonth() + 1) + ' năm ' + ngay.getFullYear() : ''
  const { data } = await apiClient.post('/api/xuat-van-ban/' + kieu,
    { ...mau, thongTin, ngayPhatHanh }, {
      token, responseType: 'blob', dongBo: false,
      thongBaoLoi: 'Không thể tạo bản sao văn bản.',
    })
  return data
}
