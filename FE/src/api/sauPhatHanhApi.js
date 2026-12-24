import apiClient from './apiClient.js'

export async function lichSuXuLy(url, token, signal) {
  const r = await apiClient.get(url + '/xu-ly', {
    token,
    signal,
    thongBaoLoi: 'Không tải được hồ sơ điều chỉnh.',
  })
  return r.data
}

export async function guiXuLy(url, token, lenh, tep) {
  const data = new FormData()
  data.append('lenh', new Blob([JSON.stringify(lenh)], { type: 'application/json' }))
  if (tep?.name) data.append('tep', tep)
  const r = await apiClient.request({
    url: url + '/xu-ly',
    token,
    method: 'POST',
    data,
    thongBaoLoi: 'Không thể xử lý yêu cầu. Kiểm tra lại phiên bản văn bản.',
  })
  return r.data
}
