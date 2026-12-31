import apiClient from './apiClient.js'

// Không dùng JWT và không làm hiện thanh tải chung khi kiểm tra máy chủ.
export async function kiemTraMayChu(signal, timeout = 10000, client = apiClient) {
  try {
    const phanHoi = await client.get('/api/health', {
      signal,
      timeout,
      cache: 'no-store',
      hienThiTai: false,
      dongBo: false,
      responseType: 'text',
    })
    // Trang HTML chờ của Render hoặc Cloudflare không phải Backend sẵn sàng.
    return phanHoi.status === 200 && phanHoi.data === 'emeeting-ready'
  } catch {
    return false
  }
}
