import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mauDeXuatTuHoSo, kiemTraGioGui } from './mauDeXuat.js'

test('Sao chép nội dung nhưng không mang theo lịch, phân công, tài liệu hoặc thông tin truy cập', () => {
  const mau = mauDeXuatTuHoSo({
    cuocHopId: 1,
    tieuDe: 'Họp tuần',
    thoiLuongDuKienPhut: 45,
    trangThai: 'DA_DUYET',
    loaiHinh: 'TRUC_TUYEN',
    phamViCuocHop: 'LIEN_PHONG_BAN',
    thuKyCuocHopId: 4,
    thongTinDeXuat: {
      yeuCauChuanBi: 'Báo cáo',
      khungGioDeXuat: ['2026-12-01T10:00'],
      lienKetTrucTuyen: 'https://example.test',
      idsBatBuoc: [2],
    },
  })
  assert.deepEqual(mau, {
    tieuDe: 'Họp tuần',
    mucTieu: '',
    noiDungDuKien: '',
    thoiLuongDuKienPhut: 45,
    ketQuaKyVong: '',
    yeuCauChuanBi: 'Báo cáo',
    loaiHinh: 'TRUC_TUYEN',
    phamVi: 'LIEN_PHONG_BAN',
  })
})
test('Kiểm tra thời gian thiếu, sai, quá khứ, dưới 72 giờ và đúng 72 giờ', () => {
  const now = Date.parse('2026-12-17T10:00:00Z')
  assert.equal(kiemTraGioGui([], now).hopLe, false)
  assert.equal(kiemTraGioGui(['x'], now).hopLe, false)
  assert.equal(kiemTraGioGui(['2026-12-17T10:00:00Z'], now).hopLe, false)
  assert.deepEqual(kiemTraGioGui(['2026-12-20T09:59:59Z'], now), { hopLe: true, guiMuon: true })
  assert.deepEqual(kiemTraGioGui(['2026-12-20T10:00:00Z'], now), { hopLe: true, guiMuon: false })
})
