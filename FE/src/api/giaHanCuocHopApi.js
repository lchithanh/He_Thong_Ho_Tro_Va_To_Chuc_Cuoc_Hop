import apiClient from './apiClient.js'

export async function layGiaHanCuocHop(id, token, signal) {
  return (
    await apiClient.get(`/api/cuoc-hop/${id}/gia-han`, {
      token,
      signal,
      thongBaoLoi: 'Không tải được thời gian họp.',
    })
  ).data
}

export async function giaHanCuocHop(id, data, token) {
  return (
    await apiClient.post(`/api/cuoc-hop/${id}/gia-han`, data, {
      token,
      thongBaoLoi: 'Không gia hạn được cuộc họp.',
    })
  ).data
}
