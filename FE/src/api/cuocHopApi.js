// API client cho đề xuất cuộc họp, kế hoạch, lịch họp và vòng đời cuộc họp.
import apiClient from './apiClient.js'

// Lấy danh sách đề xuất mà người dùng hiện tại có thể truy cập.
export async function layDanhSachDeXuat(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/de-xuat', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách đề xuất.',
    uuTienThongBao: true,
  })
  return data
}

export async function layChiTietDeXuat(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/de-xuat`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được chi tiết đề xuất.',
    uuTienThongBao: true,
  })
  return data
}

export async function layLichSuKeHoach(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/ke-hoach/lich-su`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được lịch sử trình duyệt kế hoạch.',
  })
  return data
}

export async function tiepNhanDeXuat(cuocHopId, token) {
  const { data } = await apiClient.post(`/api/cuoc-hop/${cuocHopId}/tiep-nhan`, undefined, {
    token,
    thongBaoLoi: 'Không tiếp nhận được đề xuất.',
    uuTienThongBao: true,
  })
  return data
}

// Cập nhật bản kế hoạch của cuộc họp.
export async function capNhatKeHoach(cuocHopId, duLieu, token) {
  const { data } = await apiClient.put(`/api/cuoc-hop/${cuocHopId}/ke-hoach`, duLieu, {
    token,
    thongBaoLoi: 'Không cập nhật được kế hoạch.',
  })
  return data
}

export async function layTaiLieuKeHoach(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/tai-lieu-ke-hoach/cuoc-hop/${cuocHopId}`, {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được tài liệu kế hoạch.',
  })
  return data
}

export async function taiLenTaiLieuKeHoach(cuocHopId, file, token) {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await apiClient.post(`/api/tai-lieu-ke-hoach/cuoc-hop/${cuocHopId}`, formData, {
    token,
    thongBaoLoi: 'Không xử lý được tài liệu kế hoạch.',
  })
  return data
}

export async function trinhLaiLichSauHuy(cuocHopId, lichHopId, token, ghiChuTrinh) {
  const { data } = await apiClient.post(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/trinh-lai-lich`,
    { lichHopId, ghiChuTrinh },
    {
      token,
      thongBaoLoi: 'Không trình duyệt lại được lịch.',
    },
  )
  return data
}

export async function layChuanBiTrinhKeHoach(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/quy-trinh-ke-hoach/${cuocHopId}/chuan-bi-trinh`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được thông tin lần trình trước.',
  })
  return data
}

export async function layDoiChieuLanTrinh(cuocHopId, yeuCauId, token, signal) {
  const { data } = await apiClient.get(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/doi-chieu`,
    {
      token,
      signal,
      thongBaoLoi: 'Không tải được đối chiếu lần trình.',
    },
  )
  return data
}

export async function layTrangThaiMoLaiKeHoach(cuocHopId, yeuCauId, token, signal) {
  const { data } = await apiClient.get(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/mo-lai`,
    {
      token,
      signal,
      thongBaoLoi: 'Không tải được tình trạng đề nghị mở lại.',
    },
  )
  return data
}

export async function layDeNghiMoLaiChoToi(token, signal) {
  const { data } = await apiClient.get('/api/quy-trinh-ke-hoach/mo-lai/cho-toi', {
    token,
    signal,
    thongBaoLoi: 'Không tải được đề nghị mở lại chờ xử lý.',
  })
  return data
}

export async function deNghiMoLaiKeHoach(cuocHopId, yeuCauId, yKien, token) {
  const { data } = await apiClient.post(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/de-nghi-mo-lai`,
    { yKien },
    {
      token,
      thongBaoLoi: 'Không gửi được đề nghị mở lại.',
    },
  )
  return data
}

export async function xuLyMoLaiKeHoach(cuocHopId, yeuCauId, duLieu, token) {
  const { data } = await apiClient.post(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/xu-ly-mo-lai`,
    duLieu,
    {
      token,
      thongBaoLoi: 'Không xử lý được đề nghị mở lại.',
    },
  )
  return data
}

// Trình kế hoạch vào quy trình phê duyệt.
export async function trinhKeHoach(cuocHopId, duLieu, token) {
  const { data } = await apiClient.post(`/api/quy-trinh-ke-hoach/${cuocHopId}/trinh`, duLieu, {
    token,
    thongBaoLoi: 'Không trình duyệt được kế hoạch.',
  })
  return data
}

export async function guiKeHoachLenCapTren(cuocHopId, yeuCauId, duLieu, token) {
  const { data } = await apiClient.post(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/gui-cap-tren`,
    duLieu,
    {
      token,
      thongBaoLoi: 'Không chuyển được hồ sơ lên cấp trên.',
    },
  )
  return data
}

export async function layKeHoachChoToiDuyet(token, signal) {
  const { data } = await apiClient.get('/api/quy-trinh-ke-hoach/cua-toi/cho-duyet', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách kế hoạch chờ duyệt.',
    uuTienThongBao: true,
  })
  return data
}

export async function layHoSoThuKyLanhDao(token, signal) {
  const { data } = await apiClient.get('/api/quy-trinh-ke-hoach/thu-ky-lanh-dao/ho-so', {
    token,
    signal,
    thongBaoLoi: 'Không tải được hồ sơ thư ký lãnh đạo.',
  })
  return data
}

export function layTrangThaiHienThiCuocHop(cuocHop) {
  if (cuocHop.trangThai === 'DANG_CHUAN_BI' && cuocHop.buocXuLyHienTai === 'CHO_GUI_CAP_TREN') {
    return 'CHO_GUI_CAP_TREN'
  }

  if (
    cuocHop.trangThai === 'DANG_CHUAN_BI' &&
    cuocHop.buocXuLyHienTai === 'LAP_KE_HOACH' &&
    ['TRA_LAI', 'MO_LAI'].includes(cuocHop.phanHoiKeHoach?.trangThai)
  ) {
    return 'TRA_LAI'
  }

  const buocChoDuyet = [
    'CHO_TRUONG_PHONG',
    'CHO_TRUONG_NHOM',
    'CHO_GUI_CAP_TREN',
    'CHO_THU_KY_LANH_DAO',
    'THU_KY_LANH_DAO_XU_LY',
    'CHO_LANH_DAO',
  ]

  if (cuocHop.trangThai === 'DANG_CHUAN_BI' && buocChoDuyet.includes(cuocHop.buocXuLyHienTai)) {
    return 'CHO_DUYET'
  }

  return cuocHop.trangThai
}

export async function layChiTietKeHoachHienTai(cuocHopId, token, signal) {
  const response = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/ke-hoach/lan-trinh-hien-tai`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được lần trình kế hoạch.',
    validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
  })
  if (response.status === 404) return null
  return response.data
}

export async function layChiTietKeHoachChoDuyet(yeuCauId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/ke-hoach/cho-duyet/${yeuCauId}`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được chi tiết kế hoạch.',
    uuTienThongBao: true,
  })
  return data
}

export async function xuLyYeuCauKeHoach(cuocHopId, yeuCauId, thaoTac, yKien, token) {
  const { data } = await apiClient.post(
    `/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/${thaoTac}`,
    { yKien },
    {
      token,
      thongBaoLoi: 'Không xử lý được kế hoạch.',
    },
  )
  return data
}

export async function layDanhSachLichHop(token, signal) {
  const { data } = await apiClient.get('/api/lich-hop', {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function layLichTheoCuocHop(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/lich-hop/cuoc-hop/${cuocHopId}`, {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

// Tạo lịch họp mới từ dữ liệu đã được chuẩn bị.
export async function taoLichHop(duLieu, token) {
  const { data } = await apiClient.post('/api/lich-hop', duLieu, {
    token,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function capNhatLichHop(lichHopId, duLieu, token) {
  const { data } = await apiClient.put(`/api/lich-hop/${lichHopId}`, duLieu, {
    token,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function layKeHoachToiDaDuyet(token, signal) {
  const { data } = await apiClient.get('/api/quy-trinh-ke-hoach/cua-toi/da-duyet', {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function xacNhanLichHop(lichHopId, token) {
  const { data } = await apiClient.put(`/api/lich-hop/${lichHopId}/xac-nhan`, undefined, {
    token,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function huyLichHop(lichHopId, lyDoHuy, token) {
  const query = new URLSearchParams({ lyDoHuy })
  const { data } = await apiClient.put(`/api/lich-hop/${lichHopId}/huy?${query}`, undefined, {
    token,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function huyCuocHop(cuocHopId, lyDo, token) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/huy`,
    { lyDo },
    { token, thongBaoLoi: 'Không hủy được cuộc họp.' },
  )
  return data
}

export async function layDieuKienBatDau(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/dieu-kien-bat-dau`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được điều kiện bắt đầu cuộc họp.',
  })
  return data
}

export async function diemDanhKhachCuocHop(cuocHopId, khachId, coMat, token) {
  await apiClient.put(
    `/api/cuoc-hop/${cuocHopId}/khach/${khachId}/diem-danh`,
    { coMat },
    {
      token,
      thongBaoLoi: 'Không điểm danh được khách mời.',
    },
  )
}

// Bắt đầu cuộc họp sau khi backend kiểm tra điều kiện bắt đầu.
export async function batDauCuocHop(cuocHopId, token, lyDoNgoaiLe) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/bat-dau`,
    { lyDoNgoaiLe },
    {
      token,
      thongBaoLoi: 'Không bắt đầu được cuộc họp.',
    },
  )
  return data
}

export async function layPhienCanDong(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/phien-can-dong`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách phiên đang mở.',
  })
  return data
}

export async function layDieuKienKetThuc(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/dieu-kien-ket-thuc`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được điều kiện kết thúc cuộc họp.',
  })
  return data
}

// Kết thúc cuộc họp sau khi kiểm tra các phiên/thành viên còn mở.
export async function ketThucCuocHop(cuocHopId, token) {
  const { data } = await apiClient.post(`/api/cuoc-hop/${cuocHopId}/ket-thuc`, undefined, {
    token,
    thongBaoLoi: (status) => `Không kết thúc được cuộc họp (HTTP ${status}).`,
  })
  return data
}

export async function layDanhMucDeXuat(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/de-xuat/danh-muc', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh mục lập đề xuất.',
  })
  return data
}

export async function layPhongBanChuTriCoTheChon(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/de-xuat/phong-ban-chu-tri', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách phòng ban chủ trì.',
  })
  return data
}

export async function layThuKyCoTheDeXuat(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/de-xuat/thu-ky-co-the-chon', {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách thư ký cuộc họp.',
  })
  return data
}

export async function taoDeXuatCuocHop(duLieu, token, tep = []) {
  let tuyChon = { token, method: 'POST', data: duLieu }

  if (tep.length) {
    const body = new FormData()
    body.append('duLieu', new Blob([JSON.stringify(duLieu)], { type: 'application/json' }))
    tep.forEach((file) => body.append('tep', file))
    tuyChon = { token, method: 'POST', data: body }
  }

  const { data } = await apiClient.request({
    url: '/api/cuoc-hop/de-xuat',
    ...tuyChon,
    thongBaoLoi: 'Không tạo được đề xuất.',
  })
  return data
}

export async function guiDeXuatCuocHop(cuocHopId, token, lyDoGuiMuon = null) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/gui-de-xuat`,
    { lyDoGuiMuon },
    {
      token,
      thongBaoLoi: 'Không gửi được đề xuất.',
    },
  )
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

export async function layLuaChonKeHoach(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/ke-hoach/lua-chon`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được danh sách người dùng cho kế hoạch.',
  })
  return data
}

export async function layPhongHopDeXuat(cuocHopId, token, khoangGio, signal) {
  const truyVan = khoangGio ? '?' + new URLSearchParams(khoangGio) : ''
  const { data } = await apiClient.get(`/api/lich-hop/cuoc-hop/${cuocHopId}/phong-hop${truyVan}`, {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function layTaiLieuLanTrinh(yeuCauId, token, signal) {
  const { data } = await apiClient.get(`/api/tai-lieu-ke-hoach/yeu-cau/${yeuCauId}`, {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được tài liệu kế hoạch.',
  })
  return data
}

export function duongDanTepKeHoach({ cuocHopId, yeuCauId }, taiLieuId, thaoTac) {
  const hoSo = yeuCauId == null ? `cuoc-hop/${cuocHopId}` : `yeu-cau/${yeuCauId}`
  return `/api/tai-lieu-ke-hoach/${hoSo}/tai-lieu/${taiLieuId}/${thaoTac}`
}

export async function layTepKeHoach(hoSo, taiLieuId, token, signal) {
  const { data } = await apiClient.get(duongDanTepKeHoach(hoSo, taiLieuId, 'tai-xuong'), {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được tài liệu kế hoạch.',
    responseType: 'blob',
  })
  return data
}

export function taiXuongTaiLieuLanTrinh(yeuCauId, taiLieu, token) {
  return taiXuongTepKeHoach({ yeuCauId }, taiLieu, token)
}

export async function taiXuongTepKeHoach(hoSo, taiLieu, token) {
  const tep = await layTepKeHoach(hoSo, taiLieu.taiLieuId, token)
  const url = URL.createObjectURL(tep)
  const lienKet = document.createElement('a')
  lienKet.href = url
  lienKet.download = taiLieu.tenFileGoc || taiLieu.tenTaiLieu || 'tai-lieu-ke-hoach'
  document.body.append(lienKet)
  lienKet.click()
  lienKet.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function layChiTietLichCalendar(lichHopId, token, signal) {
  const { data } = await apiClient.get(`/api/lich-hop/${lichHopId}/chi-tiet-calendar`, {
    token,
    signal,
    thongBaoLoi: 'Không xử lý được lịch họp.',
  })
  return data
}

export async function xuLyLichKhongDuyet(lichHopId, thaoTac, lyDoTuChoi, token) {
  const { data } = await apiClient.put(
    `/api/lich-hop/${lichHopId}/${thaoTac}`,
    { lyDoTuChoi },
    {
      token,
      thongBaoLoi: 'Không xử lý được lịch họp.',
    },
  )
  return data
}

export async function layHoSoBanGiao(yeuCauId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/ke-hoach/da-duyet/${yeuCauId}`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được hồ sơ bàn giao.',
  })
  return data
}
export async function capNhatBanNhapDeXuat(cuocHopId, duLieu, token) {
  const { data } = await apiClient.put(`/api/cuoc-hop/${cuocHopId}/de-xuat`, duLieu, {
    token,
    thongBaoLoi: 'Không lưu được bản nháp đề xuất.',
  })
  return data
}

export async function xoaBanNhapDeXuat(cuocHopId, token) {
  const { data } = await apiClient.delete(`/api/cuoc-hop/${cuocHopId}/de-xuat`, {
    token,
    thongBaoLoi: 'Không xóa được bản nháp đề xuất.',
  })
  return data
}

export async function layLichBanPhong(cuocHopId, token, ngay, signal) {
  const query = new URLSearchParams({ ngay })
  const { data } = await apiClient.get(
    `/api/lich-hop/cuoc-hop/${cuocHopId}/lich-ban-phong?${query}`,
    {
      token,
      signal,
      thongBaoLoi: 'Không tải được lịch sử dụng phòng.',
    },
  )
  return data
}

export async function layDeNghiHuyCuocHop(cuocHopId, token, signal) {
  const { data } = await apiClient.get(`/api/cuoc-hop/${cuocHopId}/de-nghi-huy`, {
    token,
    signal,
    thongBaoLoi: 'Không tải được đề nghị hủy cuộc họp.',
  })
  return data
}
export async function guiDeNghiHuyCuocHop(cuocHopId, lichHopId, lyDo, token) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/de-nghi-huy`,
    { lichHopId, lyDo },
    {
      token,
      thongBaoLoi: 'Không gửi được đề nghị hủy.',
    },
  )
  return data
}
export async function xuLyDeNghiHuyCuocHop(cuocHopId, deNghiId, thaoTac, lyDo, token) {
  const { data } = await apiClient.post(
    `/api/cuoc-hop/${cuocHopId}/de-nghi-huy/xu-ly`,
    { deNghiId, thaoTac, lyDo },
    {
      token,
      thongBaoLoi: 'Không xử lý được đề nghị hủy.',
    },
  )
  return data
}

export async function layDeNghiHuyChoToi(token, signal) {
  const { data } = await apiClient.get('/api/cuoc-hop/de-nghi-huy/cho-toi', {
    token,
    signal,
    thongBaoLoi: 'Không tải được đề nghị hủy cần xử lý.',
  })
  return data
}

export async function layGiaHanCuocHop(id, token, signal) {
  return (
    await apiClient.get(`/api/cuoc-hop/${id}/gia-han`, {
      token,
      signal,
      thongBaoLoi: 'Không tải được thời gian họp.',
    })
  ).data
}
export async function giaHanCuocHop(id, data, token) {
  return (
    await apiClient.post(`/api/cuoc-hop/${id}/gia-han`, data, {
      token,
      thongBaoLoi: 'Không gia hạn được cuộc họp.',
    })
  ).data
}
