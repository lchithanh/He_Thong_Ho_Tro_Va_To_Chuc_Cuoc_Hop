import test from 'node:test'
import assert from 'node:assert/strict'
import { locDanhSachHoSo } from './locDanhSachHoSo.js'
import { demTheoTrangThai } from '../../components/giao-dien/thongKeTrangThai.js'
import { khopTuKhoa } from '../../utils/timKiem.js'

const hop = {
  cuocHopId: 182,
  tieuDe: 'Chuyển đổi số',
  phamViCuocHop: 'NOI_BO',
  ngayTao: '2026-12-28T09:00:00',
  trangThai: 'DANG_CHUAN_BI',
  buocXuLyHienTai: 'CHO_LANH_DAO',
}
const ds = [hop, { ...hop, cuocHopId: 183, buocXuLyHienTai: 'LAP_KE_HOACH' }]
test('Thanh trạng thái đếm theo bước đang xử lý và bộ lọc nhận trạng thái chi tiết', () => {
  const dem = demTheoTrangThai(ds)
  assert.equal(dem[''], 2)
  assert.equal(dem.CHO_DUYET, 1)
  assert.equal(dem.DANG_CHUAN_BI, 1)
  for (const trangThai of ['CHO_DUYET', 'CHO_LANH_DAO']) {
    assert.deepEqual(locDanhSachHoSo(ds, { trangThai }), [hop])
  }
})
test('Tìm tên không dấu, mã thay thế và ngày tạo bao gồm cả hai đầu', () => {
  const khoangNgay = { tuNgay: '2026-12-28', denNgay: '2026-12-28' }
  assert.deepEqual(
    locDanhSachHoSo(ds, { tuKhoa: 'CHUYEN DOI SO', phamVi: 'NOI_BO', khoangNgay }),
    ds,
  )
  assert.deepEqual(locDanhSachHoSo(ds, { tuKhoa: '182' }), [hop])
  assert.deepEqual(locDanhSachHoSo(ds, { phamVi: 'BEN_NGOAI' }), [])
  assert.deepEqual(locDanhSachHoSo(ds, { khoangNgay: { denNgay: '2026-12-27' } }), [])
  assert.ok(khopTuKhoa(['Văn bản', null, 'Đã duyệt'], 'ban da'))
})
