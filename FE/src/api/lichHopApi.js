import apiClient from './apiClient.js'

export async function trinhLaiLichSauHuy(cuocHopId, lichHopId, token, ghiChuTrinh) {
  const { data } = await apiClient.post(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/trinh-lai-lich`,
    { lichHopId, ghiChuTrinh },
    {
      token,
      thongBaoLoi: 'Không trình duyệt lại được lịch.',
    },
  )
  return data
}

export async function layDanhSachLichHop(token, signal) {
  const { data } = await apiClient.get('/api/lich-hop', {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function layLichTheoCuocHop(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/lich-hop/cuoc-hop/${cuocHopId}`, {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}
// Tạo lịch họp mới từ dữ liệu đã được chuẩn bị.
export async function taoLichHop(duLieu, token) {
  const { data } = await apiClient.post('/api/lich-hop', duLieu, {
    token,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function capNhatLichHop(lichHopId, duLieu, token) {
  const { data } = await apiClient.put(`/api/lich-hop/${lichHopId}`, duLieu, {
    token,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function xacNhanLichHop(lichHopId, token) {
  const { data } = await apiClient.put(`/api/lich-hop/${lichHopId}/xac-nhan`, undefined, {
    token,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function huyLichHop(lichHopId, lyDoHuy, token) {
  const query = new URLSearchParams({ lyDoHuy })
  const { data } = await apiClient.put(`/api/lich-hop/${lichHopId}/huy?${query}`, undefined, {
    token,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function layPhongHopDeXuat(cuocHopId, token, khoangGio, signal) {
  const truyVan = khoangGio ? '?' + new URLSearchParams(khoangGio) : ''
  const { data } = await apiClient.get(`/api/lich-hop/cuoc-hop/${cuocHopId}/phong-hop${truyVan}`, {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function layChiTietLichCalendar(lichHopId, token, signal) {
  const { data } = await apiClient.get(`/api/lich-hop/${lichHopId}/chi-tiet-calendar`, {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function xuLyLichKhongDuyet(lichHopId, thaoTac, lyDoTuChoi, token) {
  const { data } = await apiClient.put(
    `/api/lich-hop/${lichHopId}/${thaoTac}`,
    { lyDoTuChoi },
    {
      token,
      thongBaoLoi: 'Không xử lý được lịch họp.',
    },
  )
  return data
}

export async function layLichBanPhong(cuocHopId, token, ngay, signal) {
  const query = new URLSearchParams({ ngay })
  const { data } = await apiClient.get(
    `/api/lich-hop/cuoc-hop/${cuocHopId}/lich-ban-phong?${query}`,
    {
      token,
      signal,
      thongBaoLoi: 'Không tải được lịch sử dụng phòng.',
    },
  )
  return data
}
