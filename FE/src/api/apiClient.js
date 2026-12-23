import axios from 'axios'
import { thongBaoDaThayDoiDuLieu } from '../services/dongBoDuLieu.js'

// Axios thực hiện toàn bộ HTTP; không tự lấy JWT từ storage để tránh lẫn phiên khách.
export const axiosClient = axios.create({
  adapter: ['xhr', 'http'],
  // Giữ cách xử lý 204/404/409 và nội dung lỗi của các API nghiệp vụ hiện tại.
  validateStatus: () => true,
  responseType: 'arraybuffer',
  headers: { Accept: '*/*' },
  withXSRFToken: false,
})

let soYeuCau = 0

async function taiDuLieu(duongDan, cauHinh, hienThiTai) {
  const root = typeof document === 'undefined' ? null : document.documentElement
  if (hienThiTai && ++soYeuCau === 1) root?.setAttribute('data-em-loading', '')
  try {
    return await axiosClient.request({ url: duongDan, ...cauHinh })
  } catch (loi) {
    // Các màn hình đang phân biệt hủy request với lỗi kết nối bằng AbortError.
    if (axios.isCancel(loi)) throw new DOMException('Yêu cầu đã bị hủy.', 'AbortError')
    if (axios.isAxiosError(loi) && !loi.response) {
      throw new TypeError('Không kết nối được máy chủ eMeeting.')
    }
    throw loi
  } finally {
    if (hienThiTai && --soYeuCau === 0) root?.removeAttribute('data-em-loading')
  }
}

export async function goiApi(duongDan, {
  token, duLieu, headers, body, method = 'GET', signal, cache,
  dongBo = true, hienThiTai = true,
} = {}) {
  const tieuDe = new Headers(headers)
  if (token) tieuDe.set('Authorization', `Bearer ${token}`)

  if (duLieu !== undefined) {
    tieuDe.set('Content-Type', 'application/json')
    body = JSON.stringify(duLieu)
  }

  // Axios dùng XHR trên trình duyệt: gửi chỉ thị không lưu cache cho dữ liệu khách.
  if (cache === 'no-store') {
    tieuDe.set('Cache-Control', 'no-cache, no-store')
    tieuDe.set('Pragma', 'no-cache')
  }

  const cauHinhHeader = Object.fromEntries(tieuDe)
  // Không ép Content-Type cho request không có body; multipart để Axios/trình duyệt tự tạo boundary.
  if (body === undefined && !tieuDe.has('Content-Type')) cauHinhHeader['Content-Type'] = false

  const phanHoi = await taiDuLieu(duongDan, {
    method, signal, data: body, headers: cauHinhHeader,
  }, hienThiTai)

  // Chuyển dữ liệu Axios thành Response để giữ nguyên các API hiện có:
  // .ok, .status, .json(), .clone(), .blob() (kể cả PDF, Word, âm thanh).
  const khongCoNoiDung = [204, 205, 304].includes(phanHoi.status) || method.toUpperCase() === 'HEAD'
  const response = new Response(khongCoNoiDung ? null : phanHoi.data, {
    status: phanHoi.status,
    headers: phanHoi.headers.toJSON(),
  })

  if (dongBo && response.ok && token && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase())) {
    thongBaoDaThayDoiDuLieu()
  }
  return response
}

export async function docPhanHoiJson(response, thongBaoMacDinh) {
  const duLieu = await response.json().catch(() => null)

  if (!response.ok) {
    const loi = new Error(duLieu?.detail || duLieu?.message || thongBaoMacDinh)
    loi.status = response.status
    throw loi
  }

  return duLieu
}
