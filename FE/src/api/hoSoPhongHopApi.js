import apiClient from './apiClient.js'

export async function layHoSoPhongHop(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/ho-so-phong-hop`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được hồ sơ phòng họp.',
  })
  return data
}

export async function chiaSeTepPhongHop(cuocHopId, file, token, ghiChu) {
  const body = new FormData()
  body.set('file', file)
  if (ghiChu?.trim()) body.set('ghiChu', ghiChu.trim())
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/ho-so-phong-hop/chia-se`,
    body,
    {
      token,
      thongBaoLoi: 'Không tải lên được tài liệu.',
    },
  )
  return data
}
