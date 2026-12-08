import { docPhanHoiJson, goiApi } from '../core/apiClient.js'

export async function layKhachNgoaiCuocHop(cuocHopId, token, signal) {
  const response = await goiApi('/api/cuoc-hop/' + cuocHopId + '/khach-ngoai', { token, signal })
  return docPhanHoiJson(response, 'Không tải được danh sách khách ngoài.')
}

export async function moiKhachNgoaiQuaEmail(cuocHopId, token, duLieu) {
  const response = await goiApi('/api/cuoc-hop/' + cuocHopId + '/khach-ngoai', {
    method: 'POST',
    token,
    duLieu,
  })
  const loiMacDinh = response.status === 400
    ? 'Kiểm tra họ tên, địa chỉ email và thông tin khách mời.'
    : 'Không gửi được thư mời.'
  return docPhanHoiJson(response, loiMacDinh)
}

export async function chiaSeTaiLieuKhach(cuocHopId, token, form) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/khach-ngoai/tai-lieu`, {
    token, method: 'POST', body: form,
  })
  return docPhanHoiJson(response, 'Không chia sẻ được tài liệu.')
}

export async function taiLieuCoTheChiaSe(cuocHopId, token, khachId) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/khach-ngoai/tai-lieu?khachId=${khachId}`, { token })
  return docPhanHoiJson(response, 'Không tải được danh sách tài liệu.')
}

export async function capNhatChiaSeTep(cuocHopId, token, khachId, taiLieuId, daChiaSe) {
  const response = await goiApi(
    `/api/cuoc-hop/${cuocHopId}/khach-ngoai/tai-lieu/${taiLieuId}/chia-se?khachId=${khachId}`,
    { token, method: daChiaSe ? 'DELETE' : 'POST' },
  )
  return docPhanHoiJson(response, daChiaSe ? 'Không thu hồi được tài liệu.' : 'Không chia sẻ được tài liệu.')
}

export async function thuHoiLoiMoiKhach(cuocHopId, khachId, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/khach-ngoai/${khachId}/loi-moi`, { token, method: 'DELETE' })
  return docPhanHoiJson(response, 'Không thu hồi được lời mời khách ngoài.')
}
