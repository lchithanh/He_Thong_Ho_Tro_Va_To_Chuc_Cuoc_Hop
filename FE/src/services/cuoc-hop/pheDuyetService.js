import { docPhanHoiJson, goiApi } from '../core/apiClient.js'

function docPhanHoiLichHop(response) {
  return docPhanHoiJson(response, 'Không xử lý được lịch họp.')
}

export async function trinhLaiLichSauHuy(cuocHopId, lichHopId, token, ghiChuTrinh) {
  const response = await goiApi(`/api/quy-trinh-ke-hoach/${cuocHopId}/trinh-lai-lich`, {
    method: 'POST',
    token,
    duLieu: { lichHopId, ghiChuTrinh },
  })
  return docPhanHoiJson(response, 'Không trình duyệt lại được lịch.')
}

export async function trinhKeHoach(cuocHopId, duLieu, token) {
  const response = await goiApi(`/api/quy-trinh-ke-hoach/${cuocHopId}/trinh`, {
    method: 'POST',
    token,
    duLieu,
  })

  return docPhanHoiJson(response, 'Không trình duyệt được kế hoạch.')
}

export async function guiKeHoachLenCapTren(cuocHopId, yeuCauId, duLieu, token) {
  const response = await goiApi(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/gui-cap-tren`,
    {
      method: 'POST',
      token,
      duLieu,
    },
  )

  return docPhanHoiJson(response, 'Không chuyển được hồ sơ lên cấp trên.')
}

export async function layKeHoachChoToiDuyet(token, signal) {
  const response = await goiApi('/api/quy-trinh-ke-hoach/cua-toi/cho-duyet', {
    token,
    signal,
  })

  if (!response.ok) {
    const loi = new Error('Không tải được danh sách kế hoạch chờ duyệt.')
    loi.status = response.status
    throw loi
  }

  return response.json()
}

export async function layHoSoThuKyLanhDao(token, signal) {
  const response = await goiApi('/api/quy-trinh-ke-hoach/thu-ky-lanh-dao/ho-so', {
    token,
    signal,
  })

  return docPhanHoiJson(response, 'Không tải được hồ sơ thư ký lãnh đạo.')
}

export async function layChiTietKeHoachChoDuyet(yeuCauId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/ke-hoach/cho-duyet/${yeuCauId}`, {
    token,
    signal,
  })

  if (!response.ok) {
    const loi = new Error('Không tải được chi tiết kế hoạch.')
    loi.status = response.status
    throw loi
  }

  return response.json()
}

export async function xuLyYeuCauKeHoach(cuocHopId, yeuCauId, thaoTac, yKien, token) {
  const response = await goiApi(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/${thaoTac}`,
    {
      method: 'POST',
      token,
      duLieu: { yKien },
    },
  )

  return docPhanHoiJson(response, 'Không xử lý được kế hoạch.')
}

export async function layKeHoachToiDaDuyet(token, signal) {
  const response = await goiApi('/api/quy-trinh-ke-hoach/cua-toi/da-duyet', {
    token,
    signal,
  })

  return docPhanHoiLichHop(response)
}

export async function layHoSoBanGiao(yeuCauId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/ke-hoach/da-duyet/${yeuCauId}`, {
    token,
    signal,
  })

  return docPhanHoiJson(response, 'Không tải được hồ sơ bàn giao.')
}
