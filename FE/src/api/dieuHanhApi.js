import apiClient from './apiClient.js'

export function layTrangThaiHienThiCuocHop(cuocHop) {
  if (cuocHop.trangThai === 'DANG_CHUAN_BI' && cuocHop.buocXuLyHienTai === 'CHO_GUI_CAP_TREN') {
    return 'CHO_GUI_CAP_TREN'
  }

  if (
    cuocHop.trangThai === 'DANG_CHUAN_BI' &&
    cuocHop.buocXuLyHienTai === 'LAP_KE_HOACH' &&
    ['TRA_LAI', 'MO_LAI'].includes(cuocHop.phanHoiKeHoach?.trangThai)
  ) {
    return 'TRA_LAI'
  }

  const buocChoDuyet = [
    'CHO_TRUONG_PHONG',
    'CHO_TRUONG_NHOM',
    'CHO_GUI_CAP_TREN',
    'CHO_THU_KY_LANH_DAO',
    'THU_KY_LANH_DAO_XU_LY',
    'CHO_LANH_DAO',
  ]

  if (cuocHop.trangThai === 'DANG_CHUAN_BI' && buocChoDuyet.includes(cuocHop.buocXuLyHienTai)) {
    return 'CHO_DUYET'
  }

  return cuocHop.trangThai
}

export async function layDieuKienBatDau(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/dieu-kien-bat-dau`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được điều kiện bắt đầu cuộc họp.',
  })
  return data
}

export async function diemDanhKhachCuocHop(cuocHopId, khachId, coMat, token) {
  await apiClient.put(
    `/api/cuoc-hop/${cuocHopId}/khach/${khachId}/diem-danh`,
    { coMat },
    {
      token,
      thongBaoLoi: 'Không điểm danh được khách mời.',
    },
  )
}
// Bắt đầu cuộc họp sau khi backend kiểm tra điều kiện bắt đầu.
export async function batDauCuocHop(cuocHopId, token, lyDoNgoaiLe) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/bat-dau`,
    { lyDoNgoaiLe },
    {
      token,
      thongBaoLoi: 'Không bắt đầu được cuộc họp.',
    },
  )
  return data
}

export async function layPhienCanDong(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/phien-can-dong`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách phiên đang mở.',
  })
  return data
}

export async function layDieuKienKetThuc(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/dieu-kien-ket-thuc`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được điều kiện kết thúc cuộc họp.',
  })
  return data
}
// Kết thúc cuộc họp sau khi kiểm tra các phiên/thành viên còn mở.
export async function ketThucCuocHop(cuocHopId, token) {
  const { data } = await apiClient.post(`/api/cuoc-hop/${cuocHopId}/ket-thuc`, undefined, {
    token,
    thongBaoLoi: (status) => `Không kết thúc được cuộc họp (HTTP ${status}).`,
  })
  return data
}
