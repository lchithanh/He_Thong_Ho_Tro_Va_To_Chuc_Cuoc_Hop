import { docPhanHoiJson, goiApi } from './apiClient.js'

export async function moiLaiThanhVienCuocHop(cuocHopId, nguoiDungId, thuMoi, loaiThamDu, phienBanLoiMoi, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/moi-lai`, {
    method: 'POST', token, duLieu: { thuMoi, loaiThamDu, phienBanLoiMoi },
  })
  return docPhanHoiJson(response, 'Không mời lại được thành viên.')
}

export async function phanLoaiLoiMoiCu(cuocHopId, nguoiDungId, loaiThamDu, phienBanLoiMoi, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/phan-loai`, {
    method: 'PUT', token, duLieu: { loaiThamDu, phienBanLoiMoi },
  })
  return docPhanHoiJson(response, 'Không cập nhật được loại tham dự.')
}

export async function guiLaiEmailLoiMoi(cuocHopId, nguoiDungId, thuMoi, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/gui-lai-email`, {
    method: 'POST', token, duLieu: thuMoi,
  })
  return docPhanHoiJson(response, 'Chưa thể gửi lại email lời mời.')
}

export async function layThanhVienCuocHop(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien`, {
    token,
    signal,
  })

  if (!response.ok) {
    throw new Error('Không tải được danh sách thành viên.')
  }

  return response.json()
}

export async function moiThanhVienCuocHop(cuocHopId, nguoiDuocMoiId, thuMoi, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien`, {
    method: 'POST',
    token,
    duLieu: { nguoiDuocMoiId, thuMoi },
  })

  if (!response.ok) {
    const duLieu = await response.json().catch(() => null)
    const thongBao = {
      403: 'Tài khoản này không có quyền mời thành viên.',
      404: 'Không tìm thấy người dùng hoặc cuộc họp.',
      409: 'Kiểm tra lịch xác nhận và xem người dùng đã có trong cuộc họp chưa.',
    }

    throw new Error(
      duLieu?.detail || duLieu?.message ||
      thongBao[response.status] || 'Không gửi được lời mời.',
    )
  }
}

export async function phanHoiLoiMoiCuocHop(cuocHopId, thamDu, token, lyDo = null, phienBanLoiMoi = null) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien/phan-hoi`, {
    method: 'PUT',
    token,
    duLieu: { thamDu, lyDo, phienBanLoiMoi },
  })

  if (!response.ok) {
    const duLieu = await response.json().catch(() => null)
    const thongBao = {
      401: 'Phiên đăng nhập không còn hợp lệ.',
      403: 'Tài khoản này không có quyền phản hồi lời mời.',
      404: 'Không tìm thấy cuộc họp hoặc lời mời của bạn.',
      409: 'Lời mời đã thay đổi hoặc cuộc họp đã ngừng nhận phản hồi.',
    }

    throw new Error(
      duLieu?.detail || duLieu?.message ||
      thongBao[response.status] || 'Không gửi được phản hồi.',
    )
  }
}

export async function layNguoiCoTheMoi(cuocHopId, token, signal) {
  const response = await goiApi(
    `/api/cuoc-hop/${cuocHopId}/thanh-vien/nguoi-co-the-moi`,
    {
      token,
      signal,
    },
  )

  if (!response.ok) {
    const duLieu = await response.json().catch(() => null)
    throw new Error(
      duLieu?.detail || duLieu?.message || 'Không tải được danh sách người có thể mời.',
    )
  }

  return response.json()
}

export async function layLoiMoiCuaToi(token, signal) {
  const response = await goiApi('/api/cuoc-hop/thanh-vien/loi-moi-cua-toi', {
    token,
    signal,
  })

  if (!response.ok) {
    throw new Error('Không tải được danh sách lời mời.')
  }

  return response.json()
}

export async function layDanhSachLoiMoi(token, signal) {
  const response = await goiApi('/api/cuoc-hop/thanh-vien/loi-moi', { token, signal })
  return docPhanHoiJson(response, 'Không tải được danh sách lời mời.')
}

export async function layChiTietLoiMoi(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien/loi-moi`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được chi tiết lời mời.')
}

export async function diemDanhThanhVienCuocHop(cuocHopId, nguoiDungId, coMat, token) {
  const response = await goiApi(
    `/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/diem-danh`,
    {
      method: 'PUT',
      token,
      duLieu: { coMat },
    },
  )

  if (!response.ok) {
    const duLieu = await response.json().catch(() => null)
    throw new Error(
      duLieu?.detail || duLieu?.message || `Không điểm danh được (HTTP ${response.status}).`,
    )
  }
}

export async function ghiNhanRoiSom(cuocHopId, nguoiDungId, token) {
  const response = await goiApi(
    `/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/roi-som`,
    {
      method: 'PUT',
      token,
    },
  )

  if (!response.ok) {
    const duLieu = await response.json().catch(() => null)
    throw new Error(
      duLieu?.detail || duLieu?.message || `Không ghi nhận được thời điểm rời họp (HTTP ${response.status}).`,
    )
  }
}

export async function ghiNhanQuayLai(cuocHopId, nguoiDungId, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/quay-lai`, { method: 'PUT', token })
  if (!response.ok) {
    const duLieu = await response.json().catch(() => null)
    throw new Error(duLieu?.detail || duLieu?.message || 'Không ghi nhận được người quay lại cuộc họp.')
  }
}

export async function layNhatKyThamDu(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien/nhat-ky-tham-du`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được nhật ký tham dự.')
}

export async function moiDanhSachThanhVienCuocHop(cuocHopId, nguoiDuocMoiIds, thuMoi, token, loaiThamDuTheoNguoi = {}) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien/moi-nhieu`, {
    method: 'POST', token, duLieu: { nguoiDuocMoiIds, thuMoi, loaiThamDuTheoNguoi },
  })
  return docPhanHoiJson(response, `Không gửi được lời mời (HTTP ${response.status}).`)
}

export async function layCuocHopDangDienRaCuaToi(token, signal) {
  const response = await goiApi('/api/cuoc-hop/thanh-vien/dang-dien-ra-cua-toi', { token, signal })
  return docPhanHoiJson(response, 'Không tải được cuộc họp đang diễn ra.')
}

export async function layPhongHop(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien/phong-hop`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được phòng họp.')
}

export async function thamGiaCuocHop(cuocHopId, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien/tham-gia`, {
    method: 'PUT',
    token,
  })
  return docPhanHoiJson(response, 'Không ghi nhận được lượt tham gia.')
}

export async function thuHoiLoiMoiNoiBo(cuocHopId, nguoiDungId, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/loi-moi`, { token, method: 'DELETE' })
  return docPhanHoiJson(response, 'Không thu hồi được lời mời.')
}
