import apiClient from '../../api/apiClient.js'

// Backend kiểm tra quyền, tạo Excel và đóng gói đúng phiên bản văn bản.
export async function taiHoSo(id, kieu, token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/' + id + '/xuat-ho-so/' + kieu, {
    token, signal, cache: 'no-store', responseType: 'blob',
    thongBaoLoi: 'Không tải được hồ sơ. Vui lòng kiểm tra quyền và phiên bản văn bản.',
  })
  if (await data.slice(0, 2).text() !== 'PK') throw new Error('Tệp tải về không hợp lệ.')
  return data
}
