import { layTrangThaiHienThiCuocHop } from '../../api/dieuHanhApi.js'

// Thay đổi thứ tự hoặc thêm trạng thái ở đây cho từng màn hình.
export const MUC_TONG_QUAN = ['', 'CHO_DUYET', 'DA_DUYET', 'DANG_DIEN_RA']
export const MUC_HO_SO = [
  'CHO_TIEP_NHAN',
  'DANG_CHUAN_BI',
  'CHO_DUYET',
  'DA_DUYET',
  'DANG_DIEN_RA',
  'DA_KET_THUC',
]

export function demTheoTrangThai(danhSach) {
  const soLuong = Object.create(null)
  for (const hop of danhSach) {
    const ma = layTrangThaiHienThiCuocHop(hop)
    soLuong[ma] = (soLuong[ma] ?? 0) + 1
  }
  soLuong[''] = danhSach.length
  return soLuong
}
