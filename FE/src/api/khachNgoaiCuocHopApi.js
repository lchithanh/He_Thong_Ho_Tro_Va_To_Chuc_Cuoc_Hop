import apiClient from './apiClient.js'

export async function layKhachNgoaiCuocHop(cuocHopId, token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/' + cuocHopId + '/khach-ngoai', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách khách ngoài.',
  })
  return data
}

export async function moiKhachNgoaiQuaEmail(cuocHopId, token, duLieu) {
  const { data } = await apiClient.post('/api/cuoc-hop/' + cuocHopId + '/khach-ngoai', duLieu, {
    token,
    thongBaoLoi: (status) =>
      status === 400
        ? 'Kiểm tra họ tên, địa chỉ email và thông tin khách mời.'
        : 'Không gửi được thư mời.',
  })
  return data
}

export async function chiaSeTaiLieuKhach(cuocHopId, token, form) {
  const { data } = await apiClient.post(`/api/cuoc-hop/${cuocHopId}/khach-ngoai/tai-lieu`, form, {
    token,
    thongBaoLoi: 'Không chia sẻ được tài liệu.',
  })
  return data
}

export async function taiLieuCoTheChiaSe(cuocHopId, token, khachId) {
  const { data } = await apiClient.get(
    `/api/cuoc-hop/${cuocHopId}/khach-ngoai/tai-lieu?khachId=${khachId}`,
    {
      token,
      thongBaoLoi: 'Không tải được danh sách tài liệu.',
    },
  )
  return data
}

export async function capNhatChiaSeTep(cuocHopId, token, khachId, taiLieuId, daChiaSe) {
  const { data } = await apiClient.request({
    url: `/api/cuoc-hop/${cuocHopId}/khach-ngoai/tai-lieu/${taiLieuId}/chia-se?khachId=${khachId}`,
    token,
    method: daChiaSe ? 'DELETE' : 'POST',
    thongBaoLoi: daChiaSe ? 'Không thu hồi được tài liệu.' : 'Không chia sẻ được tài liệu.',
  })
  return data
}

export async function thuHoiLoiMoiKhach(cuocHopId, khachId, token) {
  const { data } = await apiClient.delete(
    `/api/cuoc-hop/${cuocHopId}/khach-ngoai/${khachId}/loi-moi`,
    {
      token,
      thongBaoLoi: 'Không thu hồi được lời mời khách ngoài.',
    },
  )
  return data
}
