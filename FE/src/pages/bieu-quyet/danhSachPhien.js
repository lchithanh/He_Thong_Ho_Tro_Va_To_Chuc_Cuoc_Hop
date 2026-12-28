import { khopTuKhoa } from '../../utils/timKiem.js'
import { khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'

// Khi hai API trả về cùng một mã, ưu tiên phiên đã đóng.
// Giữ thứ tự xuất hiện đầu tiên, cập nhật bằng bản ghi cuối cùng của mỗi mã.
function layTheoMa(ds, trangThai, cuocHopId, nghiQuyetId) {
  const theoMa = new Map()
  for (const phien of ds ?? []) {
    if (cuocHopId != null && phien.cuocHopId !== cuocHopId) continue
    if (nghiQuyetId != null && phien.nghiQuyetId !== nghiQuyetId) continue
    theoMa.set(phien.bieuQuyetId, { ...phien, trangThai })
  }
  return theoMa
}

function canBoPhieu(phien) {
  return phien.trangThai === 'DANG_MO' && phien.daBoPhieu === false
}

export function danhSachPhien(
  duLieu,
  { cuocHopId, nghiQuyetId, chiPhienDangMo, tuKhoa, khoangNgay, boLoc, sapXep },
) {
  const mo = layTheoMa(duLieu.DANG_MO?.ds, 'DANG_MO', cuocHopId, nghiQuyetId)
  const dong = layTheoMa(
    chiPhienDangMo ? [] : duLieu.DA_DONG?.ds,
    'DA_DONG',
    cuocHopId,
    nghiQuyetId,
  )
  for (const id of dong.keys()) mo.delete(id)

  const daLoc = []
  let soCanBoPhieu = 0
  const dem = { DANG_MO: 0, DA_DONG: 0, CAN_BO_PHIEU: 0 }
  for (const phien of [...mo.values(), ...dong.values()]) {
    const canBo = canBoPhieu(phien)
    if (canBo) soCanBoPhieu++

    const ten = phien.tieuDeBieuQuyet ?? phien.tieuDe ?? ''
    if (!khopTuKhoa([ten, phien.tieuDeCuocHop], tuKhoa)) continue
    if (!khopKhoangNgay(phien.thoiGianBatDau, khoangNgay)) continue
    dem[phien.trangThai]++
    if (canBo) dem.CAN_BO_PHIEU++
    if (!boLoc || phien.trangThai === boLoc || (boLoc === 'CAN_BO_PHIEU' && canBo)) {
      daLoc.push(phien)
    }
  }

  const thuTu = sapXep === 'cu' ? 1 : -1
  daLoc.sort((a, b) => {
    if (canBoPhieu(a) !== canBoPhieu(b)) return canBoPhieu(a) ? -1 : 1
    const chenhLech = Date.parse(a.thoiGianBatDau) - Date.parse(b.thoiGianBatDau)
    return thuTu * (chenhLech || a.bieuQuyetId - b.bieuQuyetId)
  })
  const cacMuc = [
    ['', 'Tất cả', dem.DANG_MO + dem.DA_DONG],
    ['CAN_BO_PHIEU', 'Cần bỏ phiếu', dem.CAN_BO_PHIEU],
    ['DANG_MO', 'Đang mở', dem.DANG_MO],
    ['DA_DONG', 'Đã đóng', dem.DA_DONG],
  ]
  return { daLoc, cacMuc, soCanBoPhieu, soMo: mo.size, soDong: dong.size }
}
