import apiClient from './apiClient.js'

export async function layTaiLieuKeHoach(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/tai-lieu-ke-hoach/cuoc-hop/${cuocHopId}`, {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được tài liệu kế hoạch.',
  })
  return data
}

export async function taiLenTaiLieuKeHoach(cuocHopId, file, token) {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await apiClient.post(`/api/tai-lieu-ke-hoach/cuoc-hop/${cuocHopId}`, formData, {
    token,
    thongBaoLoi: 'Không xử lý được tài liệu kế hoạch.',
  })
  return data
}

export async function layTaiLieuLanTrinh(yeuCauId, token, signal) {
  const { data } = await apiClient.get(`/api/tai-lieu-ke-hoach/yeu-cau/${yeuCauId}`, {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được tài liệu kế hoạch.',
  })
  return data
}

export function duongDanTepKeHoach({ cuocHopId, yeuCauId }, taiLieuId, thaoTac) {
  const hoSo = yeuCauId == null ? `cuoc-hop/${cuocHopId}` : `yeu-cau/${yeuCauId}`
  return `/api/tai-lieu-ke-hoach/${hoSo}/tai-lieu/${taiLieuId}/${thaoTac}`
}

export async function layTepKeHoach(hoSo, taiLieuId, token, signal) {
  const { data } = await apiClient.get(duongDanTepKeHoach(hoSo, taiLieuId, 'tai-xuong'), {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được tài liệu kế hoạch.',
    responseType: 'blob',
  })
  return data
}

export function taiXuongTaiLieuLanTrinh(yeuCauId, taiLieu, token) {
  return taiXuongTepKeHoach({ yeuCauId }, taiLieu, token)
}

export async function taiXuongTepKeHoach(hoSo, taiLieu, token) {
  const tep = await layTepKeHoach(hoSo, taiLieu.taiLieuId, token)
  const url = URL.createObjectURL(tep)
  const lienKet = document.createElement('a')
  lienKet.href = url
  lienKet.download = taiLieu.tenFileGoc || taiLieu.tenTaiLieu || 'tai-lieu-ke-hoach'
  document.body.append(lienKet)
  lienKet.click()
  lienKet.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
