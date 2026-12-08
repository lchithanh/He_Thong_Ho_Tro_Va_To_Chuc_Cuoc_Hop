import { docPhanHoiJson, goiApi } from '../core/apiClient.js'

export async function huyCuocHop(cuocHopId, lyDo, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/huy`, {
    method: 'POST',
    token,
    duLieu: { lyDo },
  })
  return docPhanHoiJson(response, 'Không hủy được cuộc họp.')
}

export async function layDieuKienBatDau(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/dieu-kien-bat-dau`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được điều kiện bắt đầu cuộc họp.')
}

export async function diemDanhKhachCuocHop(cuocHopId, khachId, coMat, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/khach/${khachId}/diem-danh`, {
    method: 'PUT', token, duLieu: { coMat },
  })
  if (!response.ok) await docPhanHoiJson(response, 'Không điểm danh được khách mời.')
}

export async function batDauCuocHop(cuocHopId, token, lyDoNgoaiLe) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/bat-dau`, {
    method: 'POST',
    token,
    duLieu: { lyDoNgoaiLe },
  })

  return docPhanHoiJson(response, 'Không bắt đầu được cuộc họp.')
}

export async function layPhienCanDong(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/phien-can-dong`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được danh sách phiên đang mở.')
}

export async function layDieuKienKetThuc(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/dieu-kien-ket-thuc`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được điều kiện kết thúc cuộc họp.')
}

export async function ketThucCuocHop(cuocHopId, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/ket-thuc`, {
    method: 'POST',
    token,
  })

  return docPhanHoiJson(
    response,
    `Không kết thúc được cuộc họp (HTTP ${response.status}).`,
  )
}

export function layTrangThaiHienThiCuocHop(cuocHop) {
  if (cuocHop.trangThai === 'DANG_CHUAN_BI'
      && cuocHop.buocXuLyHienTai === 'CHO_GUI_CAP_TREN') {
    return 'CHO_GUI_CAP_TREN'
  }

  if (
    cuocHop.trangThai === 'DANG_CHUAN_BI'
    && cuocHop.buocXuLyHienTai === 'LAP_KE_HOACH'
    && cuocHop.phanHoiKeHoach?.trangThai === 'TRA_LAI'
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
