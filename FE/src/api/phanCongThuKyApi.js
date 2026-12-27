import apiClient from './apiClient.js'

export async function layHoSoThuKyLanhDao(token, signal) {
  const { data } = await apiClient.get('/api/quy-trinh-ke-hoach/thu-ky-lanh-dao/ho-so', {
    token,
    signal,
    thongBaoLoi: 'Không tải được hồ sơ thư ký lãnh đạo.',
  })
  return data
}

const API_PHAN_CONG_THU_KY = '/api/admin/phan-cong-thu-ky'

export async function layDuLieuPhanCongThuKy(token, signal) {
  const [nguoiDung, phongBan, phanCong] = await Promise.all(
    ['/api/admin/users', '/api/admin/departments', API_PHAN_CONG_THU_KY].map(async (url) => {
      const { data } = await apiClient.get(url, {
        token,
        signal,
        thongBaoLoi: 'Không tải được dữ liệu phân công thư ký.',
      })
      return data
    }),
  )

  return { nguoiDung, phongBan, phanCong }
}

export async function luuPhanCongThuKy(nguoiDuocHoTroId, thuKyId, token) {
  const response = await apiClient.put(
    API_PHAN_CONG_THU_KY,
    { nguoiDuocHoTroId, thuKyId },
    {
      token,
      thongBaoLoi: (status) =>
        status === 409
          ? 'Thư ký này đã được phân công cho người khác.'
          : 'Không lưu được phân công thư ký.',
    },
  )

  return response.data
}

export async function huyPhanCongThuKy(nguoiDuocHoTroId, token) {
  const { data } = await apiClient.delete(`${API_PHAN_CONG_THU_KY}/${nguoiDuocHoTroId}`, {
    token,
    thongBaoLoi: 'Không bỏ được phân công thư ký.',
  })
  return data
}
