import apiClient from './apiClient.js'

function duongDan(id) {
  return '/api/cuoc-hop/' + id + '/ho-so-phong-hop/phan-phoi'
}

export async function layTienDoPhanPhoi(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/tien-do-phan-phoi', {
    token, signal, thongBaoLoi: 'Không tải được tiến độ phân phối.',
  })
  return data
}

export async function layNguoiNhan(id, token, signal) {
  const { data } = await apiClient.get(duongDan(id), {
    token, signal, thongBaoLoi: 'Không tải được người nhận.',
  })
  return data
}

export async function capNhatPhanPhoi(id, token, mau, lenh) {
  const { data } = await apiClient.post(duongDan(id), {
    thongBao: false, email: false, tep: [], thuHoi: false, guiLai: false,
    banBienBan: mau.banBienBan, banKetLuan: mau.banKetLuan, ...lenh,
    kemLienKet: lenh.kemLienKet === true,
  }, { token, thongBaoLoi: 'Không thể cập nhật quyền hồ sơ.' })
  return data
}
