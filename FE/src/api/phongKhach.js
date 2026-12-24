import apiClient from './apiClient.js'

export async function phongKhach({ ma, token, hop, id, duLieu, signal, loai, ban }) {
  const path = ma
    ? '/api/loi-moi-khach/phong'
    : '/api/cuoc-hop/' +
      hop +
      '/phong-khach' +
      (id ? '/' + id : loai ? '?' + new URLSearchParams({ loai, ban }) : '')
  const r = await apiClient.request({
    url: path,
    headers: ma ? { 'X-Ma-Loi-Moi': ma } : undefined,
    token: ma ? undefined : token,
    method: duLieu ? 'POST' : 'GET',
    signal,
    cache: 'no-store',
    thongBaoLoi: 'Không thể cập nhật phòng khách. Hãy kiểm tra lại quyền và kết nối.',
    data: duLieu,
  })
  return r.data
}
export const dangCho = (value) => /^\d{4}-/.test(value || '')
export function thoiLuong(bat, ket, now) {
  const moc = (v) => Date.parse(v + '+07:00')
  const s = Math.max(0, Math.floor(((ket ? moc(ket) : now) - moc(bat)) / 1000))
  return Number.isFinite(s)
    ? [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
        .map((n) => String(n).padStart(2, '0'))
        .join(':')
    : ''
}
