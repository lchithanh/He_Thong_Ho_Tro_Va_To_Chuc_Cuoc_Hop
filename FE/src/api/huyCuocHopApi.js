import apiClient from './apiClient.js'

export async function huyCuocHop(cuocHopId, lyDo, token) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/huy`,
    { lyDo },
    { token, thongBaoLoi: 'Không hủy được cuộc họp.' },
  )
  return data
}

export async function layDeNghiHuyCuocHop(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/de-nghi-huy`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được đề nghị hủy cuộc họp.',
  })
  return data
}

export async function guiDeNghiHuyCuocHop(cuocHopId, lichHopId, lyDo, token) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/de-nghi-huy`,
    { lichHopId, lyDo },
    {
      token,
      thongBaoLoi: 'Không gửi được đề nghị hủy.',
    },
  )
  return data
}

export async function xuLyDeNghiHuyCuocHop(cuocHopId, deNghiId, thaoTac, lyDo, token) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/de-nghi-huy/xu-ly`,
    { deNghiId, thaoTac, lyDo },
    {
      token,
      thongBaoLoi: 'Không xử lý được đề nghị hủy.',
    },
  )
  return data
}

export async function layDeNghiHuyChoToi(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/de-nghi-huy/cho-toi', {
    token,
    signal,
    thongBaoLoi: 'Không tải được đề nghị hủy cần xử lý.',
  })
  return data
}
