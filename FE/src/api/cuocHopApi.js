import { docPhanHoiJson, goiApi } from './apiClient.js'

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

export async function layLichSuKeHoach(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/ke-hoach/lich-su`, {
    token,
    signal,
  })

  return docPhanHoiJson(response, 'Không tải được lịch sử trình duyệt kế hoạch.')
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

export async function capNhatKeHoach(cuocHopId, duLieu, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/ke-hoach`, {
    method: 'PUT',
    token,
    duLieu,
  })

  return docPhanHoiJson(response, 'Không cập nhật được kế hoạch.')
}

function docPhanHoiTaiLieu(response) {
  return docPhanHoiJson(response, 'Không xử lý được tài liệu kế hoạch.')
}

export async function layTaiLieuKeHoach(cuocHopId, token, signal) {
  const response = await goiApi(`/api/tai-lieu-ke-hoach/cuoc-hop/${cuocHopId}`, {
    token,
    signal,
  })

  return docPhanHoiTaiLieu(response)
}

export async function taiLenTaiLieuKeHoach(cuocHopId, file, token) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await goiApi(`/api/tai-lieu-ke-hoach/cuoc-hop/${cuocHopId}`, {
    method: 'POST',
    token,
    body: formData,
  })

  return docPhanHoiTaiLieu(response)
}

export async function trinhLaiLichSauHuy(cuocHopId, lichHopId, token, ghiChuTrinh) {
  const response = await goiApi(`/api/quy-trinh-ke-hoach/${cuocHopId}/trinh-lai-lich`, {
    method: 'POST',
    token,
    duLieu: { lichHopId, ghiChuTrinh },
  })
  return docPhanHoiJson(response, 'Không trình duyệt lại được lịch.')
}

export async function layChuanBiTrinhKeHoach(cuocHopId, token, signal) {
  const response = await goiApi(`/api/quy-trinh-ke-hoach/${cuocHopId}/chuan-bi-trinh`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được thông tin lần trình trước.')
}

export async function layDoiChieuLanTrinh(cuocHopId, yeuCauId, token, signal) {
  const response = await goiApi(`/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/doi-chieu`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được đối chiếu lần trình.')
}

export async function layTrangThaiMoLaiKeHoach(cuocHopId, yeuCauId, token, signal) {
  const response = await goiApi(`/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/mo-lai`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được tình trạng đề nghị mở lại.')
}

export async function layDeNghiMoLaiChoToi(token, signal) {
  const response = await goiApi('/api/quy-trinh-ke-hoach/mo-lai/cho-toi', { token, signal })
  return docPhanHoiJson(response, 'Không tải được đề nghị mở lại chờ xử lý.')
}

export async function deNghiMoLaiKeHoach(cuocHopId, yeuCauId, yKien, token) {
  const response = await goiApi(`/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/de-nghi-mo-lai`, {
    method: 'POST', token, duLieu: { yKien },
  })
  return docPhanHoiJson(response, 'Không gửi được đề nghị mở lại.')
}

export async function xuLyMoLaiKeHoach(cuocHopId, yeuCauId, duLieu, token) {
  const response = await goiApi(`/api/quy-trinh-ke-hoach/${cuocHopId}/yeu-cau/${yeuCauId}/xu-ly-mo-lai`, {
    method: 'POST', token, duLieu,
  })
  return docPhanHoiJson(response, 'Không xử lý được đề nghị mở lại.')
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

export function layTrangThaiHienThiCuocHop(cuocHop) {
  if (cuocHop.trangThai === 'DANG_CHUAN_BI'
      && cuocHop.buocXuLyHienTai === 'CHO_GUI_CAP_TREN') {
    return 'CHO_GUI_CAP_TREN'
  }

  if (
    cuocHop.trangThai === 'DANG_CHUAN_BI'
    && cuocHop.buocXuLyHienTai === 'LAP_KE_HOACH'
    && ['TRA_LAI', 'MO_LAI'].includes(cuocHop.phanHoiKeHoach?.trangThai)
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
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/ke-hoach/lan-trinh-hien-tai`, { token, signal })
  if (response.status === 404) return null
  return docPhanHoiJson(response, 'Không tải được lần trình kế hoạch.')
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

function docPhanHoiLichHop(response) {
  return docPhanHoiJson(response, 'Không xử lý được lịch họp.')
}

export async function layDanhSachLichHop(token, signal) {
  const response = await goiApi('/api/lich-hop', { token, signal })
  return docPhanHoiLichHop(response)
}

export async function layLichTheoCuocHop(cuocHopId, token, signal) {
  const response = await goiApi(`/api/lich-hop/cuoc-hop/${cuocHopId}`, {
    token,
    signal,
  })

  return docPhanHoiLichHop(response)
}

export async function taoLichHop(duLieu, token) {
  const response = await goiApi('/api/lich-hop', {
    method: 'POST',
    token,
    duLieu,
  })

  return docPhanHoiLichHop(response)
}

export async function capNhatLichHop(lichHopId, duLieu, token) {
  const response = await goiApi(`/api/lich-hop/${lichHopId}`, { method: 'PUT', token, duLieu })
  return docPhanHoiLichHop(response)
}

export async function layKeHoachToiDaDuyet(token, signal) {
  const response = await goiApi('/api/quy-trinh-ke-hoach/cua-toi/da-duyet', {
    token,
    signal,
  })

  return docPhanHoiLichHop(response)
}

export async function xacNhanLichHop(lichHopId, token) {
  const response = await goiApi(`/api/lich-hop/${lichHopId}/xac-nhan`, {
    method: 'PUT',
    token,
  })

  return docPhanHoiLichHop(response)
}

export async function huyLichHop(lichHopId, lyDoHuy, token) {
  const query = new URLSearchParams({ lyDoHuy })
  const response = await goiApi(`/api/lich-hop/${lichHopId}/huy?${query}`, {
    method: 'PUT',
    token,
  })
  return docPhanHoiLichHop(response)
}

export async function huyCuocHop(cuocHopId, lyDo, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/huy`, {
    method: 'POST',
    token,
    duLieu: { lyDo },
  })
  return docPhanHoiJson(response, 'Không hủy được cuộc họp.')
}

export async function layDieuKienBatDau(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/dieu-kien-bat-dau`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được điều kiện bắt đầu cuộc họp.')
}

export async function diemDanhKhachCuocHop(cuocHopId, khachId, coMat, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/khach/${khachId}/diem-danh`, {
    method: 'PUT', token, duLieu: { coMat },
  })
  if (!response.ok) await docPhanHoiJson(response, 'Không điểm danh được khách mời.')
}

export async function batDauCuocHop(cuocHopId, token, lyDoNgoaiLe) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/bat-dau`, {
    method: 'POST',
    token,
    duLieu: { lyDoNgoaiLe },
  })

  return docPhanHoiJson(response, 'Không bắt đầu được cuộc họp.')
}

export async function layPhienCanDong(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/phien-can-dong`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được danh sách phiên đang mở.')
}

export async function layDieuKienKetThuc(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/dieu-kien-ket-thuc`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được điều kiện kết thúc cuộc họp.')
}

export async function ketThucCuocHop(cuocHopId, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/ket-thuc`, {
    method: 'POST',
    token,
  })

  return docPhanHoiJson(
    response,
    `Không kết thúc được cuộc họp (HTTP ${response.status}).`,
  )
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

export async function layLuaChonKeHoach(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/ke-hoach/lua-chon`, {
    token,
    signal,
  })

  return docPhanHoiJson(response, 'Không tải được danh sách người dùng cho kế hoạch.')
}

export async function layPhongHopDeXuat(cuocHopId, token, khoangGio, signal) {
  const truyVan = khoangGio ? '?' + new URLSearchParams(khoangGio) : ''
  const response = await goiApi(`/api/lich-hop/cuoc-hop/${cuocHopId}/phong-hop${truyVan}`, {
    token,
    signal,
  })

  return docPhanHoiLichHop(response)
}

export async function layTaiLieuLanTrinh(yeuCauId, token, signal) {
  const response = await goiApi(`/api/tai-lieu-ke-hoach/yeu-cau/${yeuCauId}`, {
    token,
    signal,
  })

  return docPhanHoiTaiLieu(response)
}

export function duongDanTepKeHoach({ cuocHopId, yeuCauId }, taiLieuId, thaoTac) {
  const hoSo = yeuCauId == null ? `cuoc-hop/${cuocHopId}` : `yeu-cau/${yeuCauId}`
  return `/api/tai-lieu-ke-hoach/${hoSo}/tai-lieu/${taiLieuId}/${thaoTac}`
}

export async function layTepKeHoach(hoSo, taiLieuId, token, signal) {
  const response = await goiApi(duongDanTepKeHoach(hoSo, taiLieuId, 'tai-xuong'), { token, signal })
  if (!response.ok) return docPhanHoiTaiLieu(response)
  return response.blob()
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
  const response = await goiApi(`/api/lich-hop/${lichHopId}/chi-tiet-calendar`, {
    token,
    signal,
  })

  return docPhanHoiLichHop(response)
}

export async function xuLyLichKhongDuyet(lichHopId, thaoTac, lyDoTuChoi, token) {
  const response = await goiApi(`/api/lich-hop/${lichHopId}/${thaoTac}`, {
    method: 'PUT',
    token,
    duLieu: { lyDoTuChoi },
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
export async function capNhatBanNhapDeXuat(cuocHopId, duLieu, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/de-xuat`, { token, method: 'PUT', duLieu })
  return docPhanHoiJson(response, 'Không lưu được bản nháp đề xuất.')
}

export async function xoaBanNhapDeXuat(cuocHopId, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/de-xuat`, { token, method: 'DELETE' })
  return docPhanHoiJson(response, 'Không xóa được bản nháp đề xuất.')
}

export async function layLichBanPhong(cuocHopId, token, ngay, signal) {
  const query = new URLSearchParams({ ngay })
  const response = await goiApi(`/api/lich-hop/cuoc-hop/${cuocHopId}/lich-ban-phong?${query}`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được lịch sử dụng phòng.')
}

export async function layDeNghiHuyCuocHop(cuocHopId, token, signal) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/de-nghi-huy`, { token, signal })
  return docPhanHoiJson(response, 'Không tải được đề nghị hủy cuộc họp.')
}
export async function guiDeNghiHuyCuocHop(cuocHopId, lichHopId, lyDo, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/de-nghi-huy`, {
    method: 'POST', token, duLieu: { lichHopId, lyDo },
  })
  return docPhanHoiJson(response, 'Không gửi được đề nghị hủy.')
}
export async function xuLyDeNghiHuyCuocHop(cuocHopId, deNghiId, thaoTac, lyDo, token) {
  const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/de-nghi-huy/xu-ly`, {
    method: 'POST', token, duLieu: { deNghiId, thaoTac, lyDo },
  })
  return docPhanHoiJson(response, 'Không xử lý được đề nghị hủy.')
}

export async function layDeNghiHuyChoToi(token, signal) {
  const response = await goiApi('/api/cuoc-hop/de-nghi-huy/cho-toi', { token, signal })
  return docPhanHoiJson(response, 'Không tải được đề nghị hủy cần xử lý.')
}

export async function layGiaHanCuocHop(id, token, signal) {
  return docPhanHoiJson(await goiApi(`/api/cuoc-hop/${id}/gia-han`, { token, signal }), 'Không tải được thời gian họp.')
}
export async function giaHanCuocHop(id, data, token) {
  return docPhanHoiJson(await goiApi(`/api/cuoc-hop/${id}/gia-han`, { method: 'POST', token, duLieu: data }), 'Không gia hạn được cuộc họp.')
}
