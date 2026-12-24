import test from 'node:test'
import assert from 'node:assert/strict'
import { khoang, tongHop } from './baoCao.js'

test('Giới hạn kỳ báo cáo theo lịch, kể cả năm nhuận', () => {
  assert.deepEqual(khoang('2024-02-11', 'thang'), ['2024-02-01', '2024-02-29'])
  assert.deepEqual(khoang('2026-11-30', 'quy'), ['2026-10-01', '2026-12-31'])
  assert.deepEqual(khoang('2026-01-01', 'nam'), ['2026-01-01', '2026-12-31'])
})

const hs = {
  cuocHopId: 1,
  maCuocHop: 'CH-001',
  tieuDe: 'Họp thử',
  ngayTao: '2026-12-31T23:59:59',
  nguoiChuTriId: 2,
  nguoiDeXuatId: 4,
  thuKyCuocHopId: 5,
  tenPhongBanChuTri: 'A',
  phamViCuocHop: 'NOI_BO',
  loaiHinh: 'TRUC_TIEP',
  trangThai: 'DA_KET_THUC',
  coMatKhiBatDau: 3,
  tongMoiKhiBatDau: 4,
}

test('Cộng lượt mời và có mặt, bỏ mẫu thiếu, giữ số 0, mỗi cuộc chỉ tính dời lịch một lần', () => {
  const lich = { cuocHopId: 1, laLichDoi: true, trangThai: 'DA_XAC_NHAN' }
  const bc = tongHop(
    [
      hs,
      { ...hs, cuocHopId: 2, coMatKhiBatDau: 0, tongMoiKhiBatDau: 2 },
      { ...hs, cuocHopId: 3, coMatKhiBatDau: null },
    ],
    [lich, lich, { ...lich, cuocHopId: 2, trangThai: 'DE_XUAT' }],
    ['', ''],
  )
  const so = Object.fromEntries(bc.so)
  assert.equal(so['Tỷ lệ tham dự'], '50%')
  assert.equal(so['Lượt có mặt'], 3)
  assert.equal(so['Lượt được mời khi bắt đầu'], 6)
  assert.equal(so['Đã dời lịch'], 1)
  assert.equal(bc.dong[0].length, 10)
})

test('Giao của ngày tạo, phòng ban và vai trò; thiếu lịch không báo 0', () => {
  const bc = tongHop(
    [
      hs,
      { ...hs, nguoiChuTriId: 3 },
      { ...hs, tenPhongBanChuTri: 'B' },
      { ...hs, ngayTao: '2027-01-01' },
    ],
    null,
    khoang('2026-12-31', 'ngay'),
    'A',
    'nguoiChuTriId',
    2,
    'LANH_DAO',
  )
  assert.equal(bc.dong.length, 1)
  assert.equal(Object.fromEntries(bc.so)['Tôi chủ trì'], 1)
  assert.equal(bc.dong[0][9], '—')
  assert.equal(Object.fromEntries(tongHop([], null, ['', '']).so)['Tỷ lệ tham dự'], '—')
})

test('Áp dụng đồng thời bộ lọc trạng thái, phạm vi và hình thức', () => {
  const ds = [
    hs,
    { ...hs, cuocHopId: 2, trangThai: 'DA_HUY' },
    { ...hs, cuocHopId: 3, phamViCuocHop: 'LIEN_PHONG_BAN' },
    { ...hs, cuocHopId: 4, loaiHinh: 'TRUC_TUYEN' },
  ]
  const bc = tongHop(ds, [], ['', ''], '', '', null, null, {
    trangThai: 'DA_KET_THUC',
    phamVi: 'NOI_BO',
    loaiHinh: 'TRUC_TIEP',
  })
  assert.deepEqual(
    bc.dong.map((d) => d[0]),
    ['CH-001'],
  )
})

test('Phân biệt đúng hai bước chờ Trưởng phòng và lãnh đạo duyệt', () => {
  const choTruongPhong = {
    ...hs,
    cuocHopId: 10,
    trangThai: 'DANG_CHUAN_BI',
    buocXuLyHienTai: 'CHO_TRUONG_PHONG',
  }
  const choLanhDao = {
    ...hs,
    cuocHopId: 11,
    trangThai: 'DANG_CHUAN_BI',
    buocXuLyHienTai: 'CHO_LANH_DAO',
  }

  const bc = tongHop([choTruongPhong, choLanhDao], [], ['', ''], '', '', null, null)
  assert.deepEqual(
    bc.dong.map((d) => d[6]),
    ['Chờ Trưởng phòng duyệt', 'Chờ lãnh đạo duyệt'],
  )
  assert.deepEqual(bc.trangThai, [
    ['Chờ lãnh đạo duyệt', 1],
    ['Chờ Trưởng phòng duyệt', 1],
  ])
  assert.equal(Object.fromEntries(bc.so)['Đã kết thúc'], 0)

  assert.equal(
    tongHop([choTruongPhong, choLanhDao], [], ['', ''], '', '', null, null, {
      trangThai: 'CHO_TRUONG_PHONG',
    }).dong.length,
    1,
  )
  assert.equal(
    tongHop([choTruongPhong, choLanhDao], [], ['', ''], '', '', null, null, {
      trangThai: 'CHO_LANH_DAO',
    }).dong.length,
    1,
  )
  assert.equal(
    tongHop([choTruongPhong, choLanhDao], [], ['', ''], '', '', null, null, {
      trangThai: 'DA_KET_THUC',
    }).dong.length,
    0,
  )
})

test('Chỉ hiện KPI vai trò khi người dùng bật bộ lọc, nhãn khớp trường đã chọn', () => {
  const tatCa = tongHop([hs], [], ['', ''], '', '', 5, 'THU_KY')
  assert.equal(
    tatCa.so.some(([ten]) => ten === 'Tôi làm thư ký'),
    false,
  )

  const chuTri = tongHop([hs], [], ['', ''], '', 'nguoiChuTriId', 2, 'THU_KY')
  assert.equal(Object.fromEntries(chuTri.so)['Tôi chủ trì'], 1)

  const thuKy = tongHop([hs], [], ['', ''], '', 'thuKyCuocHopId', 5, 'LANH_DAO')
  assert.equal(Object.fromEntries(thuKy.so)['Tôi làm thư ký'], 1)
})

test('Kỳ theo lịch xác nhận chọn lịch mới nhất, không đếm lịch chờ duyệt hoặc hồ sơ chưa có lịch', () => {
  const ds = [hs, { ...hs, cuocHopId: 2 }, { ...hs, cuocHopId: 3 }]
  const lich = [
    {
      cuocHopId: 1,
      lichHopId: 10,
      trangThai: 'DA_XAC_NHAN',
      thoiGianBatDau: '2026-12-31T10:00:00',
    },
    {
      cuocHopId: 1,
      lichHopId: 11,
      trangThai: 'DA_XAC_NHAN',
      thoiGianBatDau: '2027-01-02T10:00:00',
    },
    { cuocHopId: 1, lichHopId: 12, trangThai: 'DE_XUAT', thoiGianBatDau: '2027-02-01T10:00:00' },
    { cuocHopId: 2, lichHopId: 13, trangThai: 'DE_XUAT', thoiGianBatDau: '2027-01-02T10:00:00' },
  ]
  const bc = tongHop(ds, lich, khoang('2027-01-02', 'ngay'), '', '', null, null, {
    mocNgay: 'lich',
  })
  assert.equal(bc.dong.length, 1)
  assert.equal(bc.dong[0][2], '2027-01-02')
  assert.equal(bc.cot[2], 'Ngày họp theo lịch')
})
