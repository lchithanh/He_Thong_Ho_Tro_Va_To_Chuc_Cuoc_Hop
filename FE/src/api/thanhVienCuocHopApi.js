// Các request mời thành viên, phản hồi lời mời và điểm danh cuộc họp.
import apiClient from './apiClient.js'

export async function moiLaiThanhVienCuocHop(
  cuocHopId,
  nguoiDungId,
  thuMoi,
  loaiThamDu,
  phienBanLoiMoi,
  token,
) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/moi-lai`,
    { thuMoi, loaiThamDu, phienBanLoiMoi },
    {
      token,
      thongBaoLoi: 'Không mời lại được thành viên.',
    },
  )
  return data
}

export async function phanLoaiLoiMoiCu(cuocHopId, nguoiDungId, loaiThamDu, phienBanLoiMoi, token) {
  const { data } = await apiClient.put(
    `/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/phan-loai`,
    { loaiThamDu, phienBanLoiMoi },
    {
      token,
      thongBaoLoi: 'Không cập nhật được loại tham dự.',
    },
  )
  return data
}

export async function guiLaiEmailLoiMoi(cuocHopId, nguoiDungId, thuMoi, token) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/gui-lai-email`,
    thuMoi,
    {
      token,
      thongBaoLoi: 'Chưa thể gửi lại email lời mời.',
    },
  )
  return data
}

// Lấy danh sách thành viên của cuộc họp.
export async function layThanhVienCuocHop(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/thanh-vien`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách thành viên.',
    uuTienThongBao: true,
  })
  return data
}

// Gửi lời mời một người dùng tham gia cuộc họp.
export async function moiThanhVienCuocHop(cuocHopId, nguoiDuocMoiId, thuMoi, token) {
  await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/thanh-vien`,
    { nguoiDuocMoiId, thuMoi },
    {
      token,
      thongBaoLoi: (status) =>
        ({
          403: 'Tài khoản này không có quyền mời thành viên.',
          404: 'Không tìm thấy người dùng hoặc cuộc họp.',
          409: 'Kiểm tra lịch xác nhận và xem người dùng đã có trong cuộc họp chưa.',
        })[status] || 'Không gửi được lời mời.',
    },
  )
}

// Ghi nhận phản hồi của người dùng đối với lời mời cuộc họp.
export async function phanHoiLoiMoiCuocHop(
  cuocHopId,
  thamDu,
  token,
  lyDo = null,
  phienBanLoiMoi = null,
) {
  await apiClient.put(
    `/api/cuoc-hop/${cuocHopId}/thanh-vien/phan-hoi`,
    { thamDu, lyDo, phienBanLoiMoi },
    {
      token,
      thongBaoLoi: (status) =>
        ({
          401: 'Phiên đăng nhập không còn hợp lệ.',
          403: 'Tài khoản này không có quyền phản hồi lời mời.',
          404: 'Không tìm thấy cuộc họp hoặc lời mời của bạn.',
          409: 'Lời mời đã thay đổi hoặc cuộc họp đã ngừng nhận phản hồi.',
        })[status] || 'Không gửi được phản hồi.',
    },
  )
}

export async function layNguoiCoTheMoi(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/thanh-vien/nguoi-co-the-moi`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách người có thể mời.',
  })
  return data
}

export async function layLoiMoiCuaToi(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/thanh-vien/loi-moi-cua-toi', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách lời mời.',
    uuTienThongBao: true,
  })
  return data
}

export async function layDanhSachLoiMoi(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/thanh-vien/loi-moi', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách lời mời.',
  })
  return data
}

export async function layChiTietLoiMoi(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/thanh-vien/loi-moi`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được chi tiết lời mời.',
  })
  return data
}

// Cập nhật trạng thái có mặt của thành viên.
export async function xacNhanTuDiemDanh(id, danhSach, token) {
  const { data } = await apiClient.put('/api/cuoc-hop/' + id + '/thanh-vien/xac-nhan-tu-diem-danh',
    danhSach, { token, thongBaoLoi: 'Không thể xác nhận điểm danh. Hãy tải lại danh sách.' })
  return data
}

export async function diemDanhThanhVienCuocHop(cuocHopId, nguoiDungId, coMat, token) {
  await apiClient.put(
    `/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/diem-danh`,
    { coMat },
    {
      token,
      thongBaoLoi: (status) => `Không điểm danh được (HTTP ${status}).`,
    },
  )
}

export async function ghiNhanRoiSom(cuocHopId, nguoiDungId, token) {
  await apiClient.put(`/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/roi-som`, undefined, {
    token,
    thongBaoLoi: (status) => `Không ghi nhận được thời điểm rời họp (HTTP ${status}).`,
  })
}

export async function ghiNhanQuayLai(cuocHopId, nguoiDungId, token) {
  await apiClient.put(`/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/quay-lai`, undefined, {
    token,
    thongBaoLoi: 'Không ghi nhận được người quay lại cuộc họp.',
  })
}

export async function layNhatKyThamDu(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/thanh-vien/nhat-ky-tham-du`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được nhật ký tham dự.',
  })
  return data
}

export async function moiDanhSachThanhVienCuocHop(
  cuocHopId,
  nguoiDuocMoiIds,
  thuMoi,
  token,
  loaiThamDuTheoNguoi = {},
) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/thanh-vien/moi-nhieu`,
    { nguoiDuocMoiIds, thuMoi, loaiThamDuTheoNguoi },
    {
      token,
      thongBaoLoi: (status) => `Không gửi được lời mời (HTTP ${status}).`,
    },
  )
  return data
}

// Lấy các cuộc họp đang diễn ra mà người dùng có thể tham gia.
export async function layCuocHopDangDienRaCuaToi(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/thanh-vien/dang-dien-ra-cua-toi', {
    token,
    signal,
    thongBaoLoi: 'Không tải được cuộc họp đang diễn ra.',
  })
  return data
}

export async function layPhongHop(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/thanh-vien/phong-hop`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được phòng họp.',
  })
  return data
}

// Ghi nhận thao tác tham gia và tự điểm danh người dùng.
export async function thamGiaCuocHop(cuocHopId, token) {
  const { data } = await apiClient.put(
    `/api/cuoc-hop/${cuocHopId}/thanh-vien/tham-gia`,
    undefined,
    {
      token,
      thongBaoLoi: 'Không ghi nhận được lượt tham gia.',
    },
  )
  return data
}

export async function thuHoiLoiMoiNoiBo(cuocHopId, nguoiDungId, token) {
  const { data } = await apiClient.delete(
    `/api/cuoc-hop/${cuocHopId}/thanh-vien/${nguoiDungId}/loi-moi`,
    {
      token,
      thongBaoLoi: 'Không thu hồi được lời mời.',
    },
  )
  return data
}
