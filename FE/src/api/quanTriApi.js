import apiClient from './apiClient.js'

export async function goiApiQuanTri(url, token, tuyChon = {}) {
  const { data } = await apiClient.request({
    url: `/api/admin/${url}`,
    token,
    ...tuyChon,
    thongBaoLoi: (status) => `Không xử lý được yêu cầu (HTTP ${status}).`,
  })
  return data
}
