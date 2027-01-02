import axios from 'axios'
import { thongBaoDaThayDoiDuLieu } from '../services/dongBoDuLieu.js'

const apiClient = axios.create({
  adapter: ['xhr', 'http'],
  headers: {
    Accept: '*/*',
    'ngrok-skip-browser-warning': 'true',
  },
  withXSRFToken: false,
})

let soYeuCau = 0

function ketThucTai(config) {
  if (!config?.dangDemTai) return
  config.dangDemTai = false
  if (--soYeuCau === 0 && typeof document !== 'undefined') {
    document.documentElement.removeAttribute('data-em-loading')
  }
}

apiClient.interceptors.request.use((config) => {
  // Token do hàm nghiệp vụ truyền vào; khách mời không dùng JWT nội bộ.
  if (config.token) config.headers.set('Authorization', `Bearer ${config.token}`)
  if (config.cache === 'no-store') {
    config.headers.set('Cache-Control', 'no-cache, no-store')
    config.headers.set('Pragma', 'no-cache')
  }
  if (config.data === undefined && !config.headers.has('Content-Type')) {
    config.headers.set('Content-Type', false)
  }
  if (
    config.data !== undefined &&
    !(config.data instanceof FormData) &&
    !config.headers.has('Content-Type')
  ) {
    config.headers.set('Content-Type', 'application/json')
  }
  // Node HTTP adapter cần arraybuffer để giữ byte; trình duyệt tải Blob trực tiếp.
  if (config.responseType === 'blob' && typeof XMLHttpRequest === 'undefined') {
    config.responseType = 'arraybuffer'
    config.taiBlob = true
  }
  if (config.signal?.aborted) throw new DOMException('Yêu cầu đã bị hủy.', 'AbortError')
  if (config.hienThiTai !== false) {
    config.dangDemTai = true
    if (++soYeuCau === 1 && typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-em-loading', '')
    }
  }
  return config
})

async function xuLyLoiHttp(response) {
  let data = response.data
  // Lỗi khi tải tệp vẫn có thể là JSON do Backend trả về.
  if (data instanceof Blob || data instanceof ArrayBuffer || ArrayBuffer.isView(data)) {
    try {
      data = JSON.parse(data instanceof Blob ? await data.text() : new TextDecoder().decode(data))
    } catch {
      data = null
    }
  }
  const config = response.config
  const macDinh =
    typeof config.thongBaoLoi === 'function'
      ? config.thongBaoLoi(response.status)
      : config.thongBaoLoi || `Không thực hiện được yêu cầu (HTTP ${response.status}).`
  const loi = new Error(
    config.uuTienThongBao || (config.uuTienThongBao500 && response.status >= 500)
      ? macDinh
      : data?.detail || data?.message || macDinh,
  )
  loi.status = response.status
  loi.response = { status: response.status, data }
  throw loi
}

apiClient.interceptors.response.use(
  async (response) => {
    ketThucTai(response.config)
    const { config, status } = response
    // Giữ phản hồi 404 được cho phép riêng ở một số API tra cứu.
    if (status < 200 || status >= 300) {
      if (!config.validateStatus?.(status)) return xuLyLoiHttp(response)
    } else if (
      config.dongBo !== false &&
      config.token &&
      ['post', 'put', 'patch', 'delete'].includes(config.method)
    ) {
      thongBaoDaThayDoiDuLieu()
    }
    if (config.taiBlob)
      response.data = new Blob([response.data], { type: response.headers['content-type'] || '' })
    else if (response.data === '' || response.data === undefined) response.data = null
    return response
  },
  async (loi) => {
    ketThucTai(loi.config)
    if (axios.isCancel(loi)) throw new DOMException('Yêu cầu đã bị hủy.', 'AbortError')
    if (loi.response) return xuLyLoiHttp(loi.response)
    if (axios.isAxiosError(loi)) throw new TypeError('Không kết nối được máy chủ eMeeting.')
    throw loi
  },
)

export default apiClient
