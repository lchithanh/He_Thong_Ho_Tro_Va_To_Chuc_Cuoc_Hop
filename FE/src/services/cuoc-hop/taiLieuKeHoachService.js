import { docPhanHoiJson, goiApi } from '../core/apiClient.js'

function docPhanHoiTaiLieu(response) {
  return docPhanHoiJson(response, 'Không xử lý được tài liệu kế hoạch.')
}

export async function layTaiLieuKeHoach(cuocHopId, token, signal) {
  const response = await goiApi(`/api/tai-lieu-ke-hoach/cuoc-hop/${cuocHopId}`, {
    token,
    signal,
  })

  return docPhanHoiTaiLieu(response)
}

export async function taiLenTaiLieuKeHoach(cuocHopId, file, token) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await goiApi(`/api/tai-lieu-ke-hoach/cuoc-hop/${cuocHopId}`, {
    method: 'POST',
    token,
    body: formData,
  })

  return docPhanHoiTaiLieu(response)
}

export async function layTaiLieuLanTrinh(yeuCauId, token, signal) {
  const response = await goiApi(`/api/tai-lieu-ke-hoach/yeu-cau/${yeuCauId}`, {
    token,
    signal,
  })

  return docPhanHoiTaiLieu(response)
}

export function duongDanTepKeHoach({ cuocHopId, yeuCauId }, taiLieuId, thaoTac) {
  const hoSo = yeuCauId == null ? `cuoc-hop/${cuocHopId}` : `yeu-cau/${yeuCauId}`
  return `/api/tai-lieu-ke-hoach/${hoSo}/tai-lieu/${taiLieuId}/${thaoTac}`
}

export async function layTepKeHoach(hoSo, taiLieuId, token, signal) {
  const response = await goiApi(duongDanTepKeHoach(hoSo, taiLieuId, 'tai-xuong'), { token, signal })
  if (!response.ok) return docPhanHoiTaiLieu(response)
  return response.blob()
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
