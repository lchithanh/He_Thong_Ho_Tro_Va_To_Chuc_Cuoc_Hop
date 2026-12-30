import apiClient from './apiClient.js'

export function taoThamSoTrang({ trang = 0, coTrang = 10, tuKhoa = '', phamVi = '', trangThai = '', loc = '', khoangNgay = {} }) {
  const params = new URLSearchParams({ trang, coTrang, tuKhoa, phamVi, trangThai, loc })
  if (khoangNgay.tuNgay) params.set('tuNgay', khoangNgay.tuNgay)
  if (khoangNgay.denNgay) params.set('denNgay', khoangNgay.denNgay)
  return params.toString()
}

export async function layTrangHoSo(token, duongDan, signal) {
  const { data } = await apiClient.get(duongDan, {
    token, signal, thongBaoLoi: 'Không tải được hồ sơ. Hãy thử lại.',
  })
  return data
}
