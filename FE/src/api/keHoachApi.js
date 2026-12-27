import apiClient from './apiClient.js'

export async function layLichSuKeHoach(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/ke-hoach/lich-su`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được lịch sử trình duyệt kế hoạch.',
  })
  return data
}
// Cập nhật bản kế hoạch của cuộc họp.
export async function capNhatKeHoach(cuocHopId, duLieu, token) {
  const { data } = await apiClient.put(`/api/cuoc-hop/${cuocHopId}/ke-hoach`, duLieu, {
    token,
    thongBaoLoi: 'Không cập nhật được kế hoạch.',
  })
  return data
}

export async function layChuanBiTrinhKeHoach(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/quy-trinh-ke-hoach/${cuocHopId}/chuan-bi-trinh`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được thông tin lần trình trước.',
  })
  return data
}

export async function layDoiChieuLanTrinh(cuocHopId, yeuCauId, token, signal) {
  const { data } = await apiClient.get(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/doi-chieu`,
    {
      token,
      signal,
      thongBaoLoi: 'Không tải được đối chiếu lần trình.',
    },
  )
  return data
}

export async function layTrangThaiMoLaiKeHoach(cuocHopId, yeuCauId, token, signal) {
  const { data } = await apiClient.get(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/mo-lai`,
    {
      token,
      signal,
      thongBaoLoi: 'Không tải được tình trạng đề nghị mở lại.',
    },
  )
  return data
}

export async function layDeNghiMoLaiChoToi(token, signal) {
  const { data } = await apiClient.get('/api/quy-trinh-ke-hoach/mo-lai/cho-toi', {
    token,
    signal,
    thongBaoLoi: 'Không tải được đề nghị mở lại chờ xử lý.',
  })
  return data
}

export async function deNghiMoLaiKeHoach(cuocHopId, yeuCauId, yKien, token) {
  const { data } = await apiClient.post(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/de-nghi-mo-lai`,
    { yKien },
    {
      token,
      thongBaoLoi: 'Không gửi được đề nghị mở lại.',
    },
  )
  return data
}

export async function xuLyMoLaiKeHoach(cuocHopId, yeuCauId, duLieu, token) {
  const { data } = await apiClient.post(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/xu-ly-mo-lai`,
    duLieu,
    {
      token,
      thongBaoLoi: 'Không xử lý được đề nghị mở lại.',
    },
  )
  return data
}
// Trình kế hoạch vào quy trình phê duyệt.
export async function trinhKeHoach(cuocHopId, duLieu, token) {
  const { data } = await apiClient.post(`/api/quy-trinh-ke-hoach/${cuocHopId}/trinh`, duLieu, {
    token,
    thongBaoLoi: 'Không trình duyệt được kế hoạch.',
  })
  return data
}

export async function guiKeHoachLenCapTren(cuocHopId, yeuCauId, duLieu, token) {
  const { data } = await apiClient.post(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/gui-cap-tren`,
    duLieu,
    {
      token,
      thongBaoLoi: 'Không chuyển được hồ sơ lên cấp trên.',
    },
  )
  return data
}

export async function layKeHoachChoToiDuyet(token, signal) {
  const { data } = await apiClient.get('/api/quy-trinh-ke-hoach/cua-toi/cho-duyet', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách kế hoạch chờ duyệt.',
    uuTienThongBao: true,
  })
  return data
}

export async function layChiTietKeHoachHienTai(cuocHopId, token, signal) {
  const response = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/ke-hoach/lan-trinh-hien-tai`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được lần trình kế hoạch.',
    validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
  })
  if (response.status === 404) return null
  return response.data
}

export async function layChiTietKeHoachChoDuyet(yeuCauId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/ke-hoach/cho-duyet/${yeuCauId}`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được chi tiết kế hoạch.',
    uuTienThongBao: true,
  })
  return data
}

export async function xuLyYeuCauKeHoach(cuocHopId, yeuCauId, thaoTac, yKien, token) {
  const { data } = await apiClient.post(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/${thaoTac}`,
    { yKien },
    {
      token,
      thongBaoLoi: 'Không xử lý được kế hoạch.',
    },
  )
  return data
}

export async function layKeHoachToiDaDuyet(token, signal) {
  const { data } = await apiClient.get('/api/quy-trinh-ke-hoach/cua-toi/da-duyet', {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function layLuaChonKeHoach(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/ke-hoach/lua-chon`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách người dùng cho kế hoạch.',
  })
  return data
}

export async function layHoSoBanGiao(yeuCauId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/ke-hoach/da-duyet/${yeuCauId}`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được hồ sơ bàn giao.',
  })
  return data
}
