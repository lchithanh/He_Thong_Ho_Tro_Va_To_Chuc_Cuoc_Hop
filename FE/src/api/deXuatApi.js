import apiClient from './apiClient.js'
// Lấy danh sách đề xuất mà người dùng hiện tại có thể truy cập.
export async function layDanhSachDeXuat(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/de-xuat', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách đề xuất.',
    uuTienThongBao: true,
  })
  return data
}

export async function layTomTatDeXuatMenu(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/de-xuat/menu', {
    token, signal, hienThiTai: false, thongBaoLoi: 'Không tải được số việc đề xuất.',
  })
  return data
}

export async function layChiTietDeXuat(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/de-xuat`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được chi tiết đề xuất.',
    uuTienThongBao: true,
  })
  return data
}

export async function tiepNhanDeXuat(cuocHopId, token) {
  const { data } = await apiClient.post(`/api/cuoc-hop/${cuocHopId}/tiep-nhan`, undefined, {
    token,
    thongBaoLoi: 'Không tiếp nhận được đề xuất.',
    uuTienThongBao: true,
  })
  return data
}

export async function layDanhMucDeXuat(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/de-xuat/danh-muc', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh mục lập đề xuất.',
  })
  return data
}

export async function layPhongBanChuTriCoTheChon(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/de-xuat/phong-ban-chu-tri', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách phòng ban chủ trì.',
  })
  return data
}

export async function layThuKyCoTheDeXuat(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/de-xuat/thu-ky-co-the-chon', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách thư ký cuộc họp.',
  })
  return data
}

export async function taoDeXuatCuocHop(duLieu, token, tep = []) {
  let tuyChon = { token, method: 'POST', data: duLieu }

  if (tep.length) {
    const body = new FormData()
    body.append('duLieu', new Blob([JSON.stringify(duLieu)], { type: 'application/json' }))
    for (const file of tep) body.append('tep', file)
    tuyChon = { token, method: 'POST', data: body }
  }

  const { data } = await apiClient.request({
    url: '/api/cuoc-hop/de-xuat',
    ...tuyChon,
    thongBaoLoi: 'Không tạo được đề xuất.',
  })
  return data
}

export async function guiDeXuatCuocHop(cuocHopId, token, lyDoGuiMuon = null) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/gui-de-xuat`,
    { lyDoGuiMuon },
    {
      token,
      thongBaoLoi: 'Không gửi được đề xuất.',
    },
  )
  return data
}

export async function capNhatBanNhapDeXuat(cuocHopId, duLieu, token) {
  const { data } = await apiClient.put(`/api/cuoc-hop/${cuocHopId}/de-xuat`, duLieu, {
    token,
    thongBaoLoi: 'Không lưu được bản nháp đề xuất.',
  })
  return data
}

export async function xoaBanNhapDeXuat(cuocHopId, token) {
  const { data } = await apiClient.delete(`/api/cuoc-hop/${cuocHopId}/de-xuat`, {
    token,
    thongBaoLoi: 'Không xóa được bản nháp đề xuất.',
  })
  return data
}
