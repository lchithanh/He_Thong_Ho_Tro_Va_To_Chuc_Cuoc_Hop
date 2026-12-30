import test from 'node:test'
import assert from 'node:assert/strict'
import JSZip from 'jszip'
import { dongGoi, excelDiemDanh } from './xuatHoSo.js'
import { taoBanSao } from '../thu-ky/xuatVanBan.js'
import { tachDong } from '../../utils/dinhDangVanBan.js'

const hop = { id: 12, tieuDe: 'Họp thử' }
const vb = {
  coTheXem: true, trangThai: 'DA_PHAT_HANH',
  hieuLuc: { phienBan: 2, trangThai: 'HIEN_HANH', noiDung: '**Điều 1**' },
}
const hs = { duocQuanLyHoSo: true, bienBan: vb, ketLuan: vb }
const pdf = new Blob(['%PDF-1.7 test'])
const tai = async (_, file) => file ? pdf : { phienBan: 2, tep: [{ phienBan: 2 }] }

test('Hai trang Excel, tách chưa điểm danh, bỏ lời mời đã hủy và không tạo công thức', async () => {
  const bang = await excelDiemDanh(hop, [
    { hoTen: '=Lan', trangThaiThamDu: 'CO_MAT', thoiGianRoiCuocHop: '10:00' },
    { hoTen: 'An', trangThaiMoi: 'DA_HUY', trangThaiThamDu: 'CO_MAT' },
    { hoTen: 'Minh', trangThaiMoi: 'TU_CHOI' },
    { hoTen: 'Đức' },
  ], [{ hoTen: 'Khách A', trangThaiThamDu: 'VANG_MAT' }])
  const zip = await JSZip.loadAsync(await bang.arrayBuffer())
  const doc = (ten) => zip.file('xl/' + ten + '.xml').async('string')
  assert.match(await doc('workbook'), /Tham gia.*Vắng mặt/)
  const co = await doc('worksheets/sheet1')
  const vang = await doc('worksheets/sheet2')
  assert.match(co, /=Lan/)
  assert.doesNotMatch(co + vang, />An<|Minh|<f>/)
  assert.match(vang, /Vắng mặt \(1\).*Khách A.*Chưa điểm danh \(1\).*Đức/)
})

test('ZIP dùng PDF đúng phiên bản, tạo bản sao nếu chỉ có PDF cũ', async () => {
  const bang = await excelDiemDanh(hop, [], [])
  const file = await dongGoi(hop, bang, async () => hs, (url, blob) =>
    url.includes('/ket-luan/') ? { phienBan: 2, tep: [{ phienBan: 1 }] } : tai(url, blob))
  const zip = await JSZip.loadAsync(await file.arrayBuffer())
  assert.equal(await zip.file('BienBan-v2.pdf').async('string'), await pdf.text())
  assert.match(await zip.file('KetLuan-BanSao-v2.pdf').async('string'), /^%PDF-/)
  assert.ok(zip.file('DanhSachDiemDanh.xlsx'))
})

test('Chặn bản nháp, thiếu quyền, thu hồi hoặc đổi phiên bản trong lúc tải', async () => {
  for (const doi of [{ coTheXem: false }, { trangThai: 'NHAP' }, { hieuLuc: { trangThai: 'DA_THU_HOI' } }]) {
    await assert.rejects(dongGoi(hop, pdf, async () => ({ ...hs, bienBan: { ...vb, ...doi } }), tai), /Cần đủ/)
  }
  let lan = 0
  await assert.rejects(dongGoi(hop, pdf, async () => lan++ ? { ...hs, bienBan: null } : hs, tai), /thay đổi/)
  await assert.rejects(dongGoi(hop, pdf, async () => hs, async () => ({ phienBan: 3, tep: [] })), /phiên bản/)
})

test('Giữ mã nguồn, ký hiệu cũ và định dạng kết hợp khi xuất DOCX', async () => {
  const noiDung = '[center] [fmt:biu]Chủ trì[/fmt] [GC-12] **Kết luận**'
  assert.equal(tachDong(noiDung).can, 'center')
  const file = await taoBanSao({ noiDung }, 'docx')
  const zip = await JSZip.loadAsync(await file.arrayBuffer())
  const xml = await zip.file('word/document.xml').async('string')
  assert.match(xml, /<w:u .*Chủ trì.*GC-12.*Kết luận/)
  assert.doesNotMatch(xml, /fmt:|\[center\]|\*\*/)
})

test('Không làm mất dấu gạch dưới trong mã cuộc họp', () => {
  const ds = tachDong('MA_HOP_2027 _ý kiến_').doan
  assert.deepEqual(ds, [{ text: 'MA_HOP_2027 ', kieu: '' }, { text: 'ý kiến', kieu: 'i' }])
})


test('ZIP người nhận chỉ kèm bản được cấp và điểm danh do máy chủ cho phép', async () => {
  const bang = await excelDiemDanh(hop, [], [])
  const layBang = async () => bang
  const daCap = { ...vb, hieuLuc: { ...vb.hieuLuc, duocTaiZip: true } }
  const motBan = { bienBan: daCap, ketLuan: vb }
  const file = await dongGoi(hop, null, async () => motBan, tai, layBang)
  const zip = await JSZip.loadAsync(await file.arrayBuffer())
  assert.deepEqual(Object.keys(zip.files), ['DanhSachDiemDanh.xlsx', 'BienBan-v2.pdf'])
  assert.deepEqual(await zip.file('DanhSachDiemDanh.xlsx').async('uint8array'), new Uint8Array(await bang.arrayBuffer()))
  const haiBan = { bienBan: daCap, ketLuan: daCap }
  const du = await dongGoi(hop, null, async () => haiBan, tai, layBang)
  const zipDu = await JSZip.loadAsync(await du.arrayBuffer())
  assert.deepEqual(Object.keys(zipDu.files), ['DanhSachDiemDanh.xlsx', 'BienBan-v2.pdf', 'KetLuan-v2.pdf'])
  await assert.rejects(dongGoi(hop, null, async () => haiBan, tai, async () => pdf), /điểm danh/)
  await assert.rejects(dongGoi(hop, null, async () => ({}), tai), /Không còn/)
  let lan = 0
  await assert.rejects(dongGoi(hop, null, async () => lan++ ? { bienBan: vb } : motBan, tai, layBang), /thu hồi/)
})

test('Quyền xem nội bộ không tự cấp ZIP hay điểm danh', async () => {
  const noiBo = { bienBan: vb, ketLuan: vb }
  await assert.rejects(dongGoi(hop, null, async () => noiBo, tai), /Không còn/)
  await assert.rejects(dongGoi(hop, pdf, async () => noiBo, tai), /quản lý/)
})
