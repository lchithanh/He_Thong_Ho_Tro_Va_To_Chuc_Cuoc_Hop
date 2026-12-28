import { khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import { chuanHoaTimKiem } from '../../utils/timKiem.js'
import { khopTrangThaiHoSo } from '../thu-ky/hienThiDeXuat.js'

export function locDanhSachHoSo(danhSach, { tuKhoa, phamVi, trangThai, khoangNgay }) {
  const tuCanTim = chuanHoaTimKiem(tuKhoa)
  const ketQua = []
  for (const hop of danhSach ?? []) {
    if (phamVi && hop.phamViCuocHop !== phamVi) continue
    if (!khopTrangThaiHoSo(hop, trangThai)) continue
    if (!khopKhoangNgay(hop.ngayTao, khoangNgay)) continue
    const thongTin = `${hop.tieuDe ?? ''} ${hop.maCuocHop || hop.cuocHopId}`
    if (tuCanTim && !chuanHoaTimKiem(thongTin).includes(tuCanTim)) continue
    ketQua.push(hop)
  }
  return ketQua
}
