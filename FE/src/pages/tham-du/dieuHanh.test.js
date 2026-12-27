import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  dongHo,
  mocThamDu,
  tyLeHop,
  duLieuTyLeYeuCau,
  danhSachDiemDanh,
  tongHopDiemDanh,
  mocDenMuon,
  daDenMuon,
} from './dieuHanh.js'

test('Đồng hồ không âm, không quay vòng sau 24 giờ', () => {
  assert.equal(dongHo(-10), '00:00:00')
  assert.equal(dongHo(90061000), '25:01:01')
  assert.equal(dongHo(NaN), '—')
})

test('Dùng tổng số người mời và không làm tròn lên ngưỡng', () => {
  assert.equal(tyLeHop({ coMat: 3, tongMoi: 5 }), 60)
  assert.equal(tyLeHop({ coMat: 2, tongMoi: 3 }), 66.6)
  assert.equal(tyLeHop({ coMat: 0, tongMoi: 0 }), null)
})

test('Sắp xếp mốc mới trước, gộp mốc trùng, bỏ giờ sai', () => {
  const luc = '2026-12-12T10:30:00'
  const ds = mocThamDu([
    {
      hoTen: 'Lan',
      thoiGianDiemDanh: luc,
      thoiGianTuDiemDanh: luc,
      thoiGianRoiCuocHop: '2026-12-12T10:59:00',
    },
    { hoTen: 'An', thoiGianDiemDanh: 'lỗi' },
  ])
  assert.deepEqual(
    ds.map((m) => m.ten),
    ['Rời họp', 'Tự điểm danh'],
  )
})

test('Điều kiện tham dự không đếm khách/người nắm thông tin ngoài mẫu số', () => {
  assert.deepEqual(
    duLieuTyLeYeuCau({
      coMat: 8,
      tongMoi: 10,
      coMatTinhTyLe: 2,
      tongTinhTyLe: 5,
      tyLeToiThieu: 60,
    }),
    { tong: 5, coMat: 2, nguong: 60, tyLe: 40, canThem: 1 },
  )
  assert.equal(duLieuTyLeYeuCau({ coMat: 8, tongMoi: 10 }), null)
  assert.equal(duLieuTyLeYeuCau({ coMatTinhTyLe: 0, tongTinhTyLe: 0, tyLeToiThieu: 0 }).tyLe, null)
})

test('Danh sách điểm danh dùng thành phần hiện hành, không đếm thư ký cũ và lời mời thu hồi', () => {
  const ds = [
    { nguoiDungId: 1, hoTen: 'Chủ trì', trangThaiThamDu: 'CO_MAT' },
    { nguoiDungId: 2, hoTen: 'Thư ký cũ', vaiTroTaiCuocHop: 'THU_KY' },
    { nguoiDungId: 3, hoTen: 'Thư ký mới', trangThaiThamDu: 'CO_MAT' },
    {
      nguoiDungId: 4,
      hoTen: 'Người nắm thông tin',
      trangThaiThamDu: 'CO_MAT',
      thoiGianRoiCuocHop: '2026-12-17T08:30:00',
    },
    { nguoiDungId: 5, hoTen: 'Người từ chối' },
    { nguoiDungId: 6, hoTen: 'Đã thu hồi', trangThaiMoi: 'DA_HUY' },
  ]
  const baoCao = {
    danhSachThamDu: [
      { id: 1, vaiTro: 'Chủ trì', daCoMat: true, hoatDong: true, coTheDiemDanh: true },
      { id: 3, vaiTro: 'Thư ký tổ chức', daCoMat: true, hoatDong: true, coTheDiemDanh: true },
      { id: 4, loaiThamDu: 'NAM_THONG_TIN', daCoMat: false, hoatDong: true, coTheDiemDanh: true },
      { id: 5, trangThaiMoi: 'TU_CHOI', daCoMat: false, hoatDong: true, coTheDiemDanh: false },
      { id: 7, khachNgoai: true, daCoMat: true },
    ],
  }
  const k = danhSachDiemDanh(baoCao, ds)
  assert.deepEqual(
    k.ngoaiThanhPhan.map((tv) => tv.nguoiDungId),
    [2, 6],
  )
  assert.deepEqual(tongHopDiemDanh(k.hienHanh), {
    tong: 4,
    coMat: 2,
    vangMat: 1,
    roiSom: 1,
    chuaThamGia: 0,
    canDoiChieu: 0,
  })
  assert.equal(k.hienHanh[2].loaiThamDu, 'NAM_THONG_TIN')
  assert.equal(k.hienHanh[3].coTheDiemDanh, false)
  assert.equal(danhSachDiemDanh(null, ds), null)
})

test('Tạo hàng cho chủ trì hoặc thư ký hiện hành chưa có bản ghi', () => {
  const k = danhSachDiemDanh(
    {
      danhSachThamDu: [
        {
          id: 2,
          hoTen: 'Thư ký mới',
          vaiTro: 'Thư ký tổ chức',
          daCoMat: false,
          hoatDong: true,
          coTheDiemDanh: true,
        },
      ],
    },
    [],
  )
  assert.equal(k.hienHanh[0].trangThaiHienDien, 'CHUA_DIEM_DANH')
  assert.equal(k.hienHanh[0].coTheDiemDanh, true)
})

test('Mốc đến muộn không xử oan người đến đúng lịch khi họp sớm, và dùng giờ thực tế khi họp trễ', () => {
  const lich = '2026-12-17T09:00:00',
    som = '2026-12-17T08:30:00',
    tre = '2026-12-17T09:15:00'
  assert.equal(mocDenMuon(lich, som), Date.parse(lich))
  assert.equal(mocDenMuon(lich, tre), Date.parse(tre))
  assert.equal(
    daDenMuon({ trangThaiHienDien: 'CO_MAT', thoiGianDiemDanh: lich }, mocDenMuon(lich, som)),
    false,
  )
  assert.equal(
    daDenMuon(
      { trangThaiHienDien: 'CO_MAT', thoiGianDiemDanh: '2026-12-17T09:16:00' },
      mocDenMuon(lich, tre),
    ),
    true,
  )
  assert.equal(mocDenMuon('lỗi', null), null)
})
