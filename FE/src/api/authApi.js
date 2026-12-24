import apiClient from './apiClient.js'

export async function dangNhap(taiKhoan, matKhau) {
  const { data } = await apiClient.post(
    '/api/auth/login',
    { taiKhoan, matKhau },
    { thongBaoLoi: 'Đăng nhập thất bại.', uuTienThongBao: true },
  )
  return data
}

export async function layThongTinNguoiDung(token, signal) {
  const { data } = await apiClient.get('/api/auth/me', {
    token,
    signal,
    thongBaoLoi: 'Không xác thực được phiên đăng nhập.',
    uuTienThongBao: true,
  })
  return data
}
