import apiClient from './apiClient.js'

export async function layTaiLieuDeXuat(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/tai-lieu-de-xuat`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách tài liệu đề xuất.',
  })
  return data
}

export async function taiXuongTaiLieuDeXuat(cuocHopId, taiLieu, token) {
  const response = await apiClient.get(
    `/api/cuoc-hop/${cuocHopId}/tai-lieu-de-xuat/${taiLieu.taiLieuId}/tai-xuong`,
    {
      token,
      thongBaoLoi: 'Không tải xuống được tài liệu đề xuất.',
      responseType: 'blob',
    },
  )

  const url = URL.createObjectURL(response.data)
  const lienKet = document.createElement('a')
  lienKet.href = url
  lienKet.download = taiLieu.tenFileGoc || taiLieu.tenTaiLieu || 'tai-lieu-de-xuat'

  document.body.append(lienKet)
  lienKet.click()
  lienKet.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
