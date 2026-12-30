import apiClient from './apiClient.js'

export async function taiZipKhach(ma, signal) {
  const { data } = await apiClient.get('/api/loi-moi-khach/ho-so-zip', {
    headers: { 'X-Ma-Loi-Moi': ma },
    responseType: 'blob', signal, cache: 'no-store',
    thongBaoLoi: 'Không tải được hồ sơ. Hãy kiểm tra phiên đăng nhập và quyền phân phối.',
  })
  return data
}

export async function taiTepPhanPhoi(url, laTep, token, signal) {
  const { data } = await apiClient.get(url, {
    token, signal, cache: 'no-store', responseType: laTep ? 'blob' : 'json',
    thongBaoLoi: 'Không thể tải hồ sơ. Vui lòng kiểm tra lại quyền phân phối.',
  })
  return data
}

export function taiBangDiemDanh(id, token, signal) {
  const url = '/api/cuoc-hop/' + id + '/ho-so-phong-hop/phan-phoi/diem-danh'
  return taiTepPhanPhoi(url, true, token, signal)
}
