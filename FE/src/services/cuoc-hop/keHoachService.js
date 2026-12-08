import { docPhanHoiJson, goiApi } from '../core/apiClient.js'

export async function layLichSuKeHoach(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/ke-hoach/lich-su`, {
    token,
    signal,
  })

  return docPhanHoiJson(response, 'Không tải được lịch sử trình duyệt kế hoạch.')
}

export async function capNhatKeHoach(cuocHopId, duLieu, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/ke-hoach`, {
    method: 'PUT',
    token,
    duLieu,
  })

  return docPhanHoiJson(response, 'Không cập nhật được kế hoạch.')
}

export async function layLuaChonKeHoach(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/ke-hoach/lua-chon`, {
    token,
    signal,
  })

  return docPhanHoiJson(response, 'Không tải được danh sách người dùng cho kế hoạch.')
}

export async function layChiTietKeHoachHienTai(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/ke-hoach/lan-trinh-hien-tai`, { token, signal })
  if (response.status === 404) return null
  return docPhanHoiJson(response, 'Không tải được lần trình kế hoạch.')
}
