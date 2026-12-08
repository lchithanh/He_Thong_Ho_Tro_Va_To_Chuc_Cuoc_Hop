import { docPhanHoiJson, goiApi } from '../core/apiClient.js'

const API_PHAN_CONG_THU_KY = '/api/admin/phan-cong-thu-ky'

export async function layDuLieuPhanCongThuKy(token, signal) {
  const [nguoiDung, phongBan, phanCong] = await Promise.all(
    ['/api/admin/users', '/api/admin/departments', API_PHAN_CONG_THU_KY].map(async (url) => {
      const response = await goiApi(url, { token, signal })
      return docPhanHoiJson(response, 'Không tải được dữ liệu phân công thư ký.')
    }),
  )

  return { nguoiDung, phongBan, phanCong }
}

export async function luuPhanCongThuKy(nguoiDuocHoTroId, thuKyId, token) {
  const response = await goiApi(API_PHAN_CONG_THU_KY, {
    method: 'PUT',
    token,
    duLieu: { nguoiDuocHoTroId, thuKyId },
  })

  return docPhanHoiJson(
    response,
    response.status === 409
      ? 'Thư ký này đã được phân công cho người khác.'
      : 'Không lưu được phân công thư ký.',
  )
}

export async function huyPhanCongThuKy(nguoiDuocHoTroId, token) {
  const response = await goiApi(`${API_PHAN_CONG_THU_KY}/${nguoiDuocHoTroId}`, {
    method: 'DELETE',
    token,
  })

  return docPhanHoiJson(response, 'Không bỏ được phân công thư ký.')
}
