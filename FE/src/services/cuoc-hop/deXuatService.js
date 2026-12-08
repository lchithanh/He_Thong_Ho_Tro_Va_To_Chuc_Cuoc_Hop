import { docPhanHoiJson, goiApi } from '../core/apiClient.js'

export async function layDanhSachDeXuat(token, signal) {
  const response = await goiApi('/api/cuoc-hop/de-xuat', {
    method: 'GET',
    token,
    signal,
  })

  if (!response.ok) {
    const loi = new Error('Không tải được danh sách đề xuất.')
    loi.status = response.status
    throw loi
  }

  return response.json()
}

export async function layChiTietDeXuat(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/de-xuat`, {
    token,
    signal,
  })

  if (!response.ok) {
    const loi = new Error('Không tải được chi tiết đề xuất.')
    loi.status = response.status
    throw loi
  }

  return response.json()
}

export async function tiepNhanDeXuat(cuocHopId, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/tiep-nhan`, {
    method: 'POST',
    token,
  })

  if (!response.ok) {
    const loi = new Error('Không tiếp nhận được đề xuất.')
    loi.status = response.status
    throw loi
  }

  return response.json()
}

export async function layDanhMucDeXuat(token, signal) {
  const response = await goiApi('/api/cuoc-hop/de-xuat/danh-muc', { token, signal })
  return docPhanHoiJson(response, 'Không tải được danh mục lập đề xuất.')
}

export async function layPhongBanChuTriCoTheChon(token, signal) {
  const response = await goiApi('/api/cuoc-hop/de-xuat/phong-ban-chu-tri', { token, signal })
  return docPhanHoiJson(response, 'Không tải được danh sách phòng ban chủ trì.')
}

export async function layThuKyCoTheDeXuat(token, signal) {
  const response = await goiApi('/api/cuoc-hop/de-xuat/thu-ky-co-the-chon', { token, signal })
  return docPhanHoiJson(response, 'Không tải được danh sách thư ký cuộc họp.')
}

export async function taoDeXuatCuocHop(duLieu, token, tep = []) {
  let tuyChon = { token, method: 'POST', duLieu }

  if (tep.length) {
    const body = new FormData()
    body.append('duLieu', new Blob([JSON.stringify(duLieu)], { type: 'application/json' }))
    tep.forEach((file) => body.append('tep', file))
    tuyChon = { token, method: 'POST', body }
  }

  const response = await goiApi('/api/cuoc-hop/de-xuat', tuyChon)
  return docPhanHoiJson(response, 'Không tạo được đề xuất.')
}

export async function guiDeXuatCuocHop(cuocHopId, token, lyDoGuiMuon = null) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/gui-de-xuat`, {
    method: 'POST',
    token,
    duLieu: { lyDoGuiMuon },
  })

  return docPhanHoiJson(response, 'Không gửi được đề xuất.')
}

export async function capNhatBanNhapDeXuat(cuocHopId, duLieu, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/de-xuat`, { token, method: 'PUT', duLieu })
  return docPhanHoiJson(response, 'Không lưu được bản nháp đề xuất.')
}

export async function xoaBanNhapDeXuat(cuocHopId, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/de-xuat`, { token, method: 'DELETE' })
  return docPhanHoiJson(response, 'Không xóa được bản nháp đề xuất.')
}
