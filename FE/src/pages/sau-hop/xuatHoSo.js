import { excelHaiTrang } from '../xuatBaoCao.js'
import { vanBanHienHanh } from '../tham-du/khoTaiLieu.js'
import { taoBanSao } from '../thu-ky/xuatVanBan.js'

export function bangDiemDanh(hop, thanhVien, khach) {
  const coMat = [], vang = [], chuaRo = []
  for (const [ds, loai] of [[thanhVien, 'Nội bộ'], [khach, 'Khách mời']]) {
    for (const n of ds) {
      if (['TU_CHOI', 'DA_HUY'].includes(n.trangThaiMoi)) continue
      const dong = [n.hoTen, loai, n.donViCongTac || n.tenPhongBan || '', n.chucVu || '']
      if (n.trangThaiThamDu === 'CO_MAT') coMat.push(dong)
      else if (n.trangThaiThamDu === 'VANG_MAT') vang.push(dong)
      else chuaRo.push(dong)
    }
  }
  function muc(ten, ds) {
    return [[ten + ' (' + ds.length + ')'], ['STT', 'Họ tên', 'Thành phần', 'Đơn vị', 'Chức vụ'],
      ...ds.map((dong, i) => [i + 1, ...dong])]
  }
  const dau = [['Cuộc họp #' + hop.id, hop.tieuDe], []]
  const rong = [24, 40, 19, 38, 28]
  const sau = [...dau, ...muc('Vắng mặt', vang)]
  if (chuaRo.length) sau.push([], ...muc('Chưa điểm danh', chuaRo))
  return [{ rong, dong: [...dau, ...muc('Tham gia', coMat)] }, { rong, dong: sau }]
}

export function excelDiemDanh(hop, thanhVien, khach) {
  const [dau, sau] = bangDiemDanh(hop, thanhVien, khach)
  return excelHaiTrang(dau, sau, true)
}

// Dùng quyền mới nhất từ máy chủ ở cả đầu và cuối quá trình tạo tệp.
function vanBanTrongZip(hoSo, kemDiemDanh) {
  const ds = vanBanHienHanh(hoSo)
  if (hoSo.duocQuanLyHoSo) return ds
  if (kemDiemDanh) throw new Error('Chỉ người quản lý hồ sơ được xuất ZIP kèm điểm danh.')
  return ds.filter(([, , vb]) => vb.hieuLuc.duocTaiZip === true)
}

export async function dongGoi(hop, bang, layHoSo, layTep, layDiemDanh) {
  const { default: Zip } = await import('jszip')
  const zip = new Zip()
  const hoSo = await layHoSo()
  const ds = vanBanTrongZip(hoSo, !!bang)
  if (!ds.length) throw new Error('Không còn văn bản được phân phối để tải ZIP.')
  if (bang && ds.length !== 2) throw new Error('Cần đủ biên bản và kết luận đã phát hành, còn hiệu lực và được phép xem.')
  if (bang) {
    zip.file('DanhSachDiemDanh.xlsx', await bang.arrayBuffer())
  } else if (!hoSo.duocQuanLyHoSo) {
    // API này chỉ trả bảng điểm danh rút gọn sau khi kiểm tra quyền phân phối.
    const diemDanh = await layDiemDanh()
    if (await diemDanh.slice(0, 2).text() !== 'PK') throw new Error('Không tải được bảng điểm danh.')
    zip.file('DanhSachDiemDanh.xlsx', await diemDanh.arrayBuffer())
  }
  for (const [ma, ten, vb] of ds) {
    const v = vb.hieuLuc.phienBan
    const url = '/api/cuoc-hop/' + hop.id + '/van-ban/' + ma + '/tep-chinh-thuc'
    const kho = await layTep(url, false)
    if (kho.phienBan !== v || !Array.isArray(kho.tep)) throw new Error('Hãy tải lại phiên bản hồ sơ.')
    const coTep = kho.tep.some((t) => t.phienBan === v)
    const noiDung = vb.hieuLuc.noiDung ?? vb.noiDung
    if (!coTep && !noiDung?.trim()) throw new Error('Thiếu nội dung ' + ten)
    const tep = coTep ? await layTep(url + '/' + v, true) : await taoBanSao({
      tenLoai: ma === 'bien-ban' ? 'Biên bản cuộc họp' : ten,
      tieuDe: vb.hieuLuc.tieuDe || vb.tieuDe, noiDung, trangThai: 'Đã phát hành · Phiên bản ' + v,
    }, 'pdf')
    if (await tep.slice(0, 5).text() !== '%PDF-') throw new Error('PDF không hợp lệ. Hãy tải lại hồ sơ.')
    const tenTep = ma === 'bien-ban' ? 'BienBan' : 'KetLuan'
    zip.file(tenTep + (coTep ? '' : '-BanSao') + '-v' + v + '.pdf', await tep.arrayBuffer())
  }
  const blob = await zip.generateAsync({ type: 'blob' })
  const moi = vanBanTrongZip(await layHoSo(), !!bang)
  if (ds.some(([ma, , vb]) => !moi.some(([k, , n]) =>
    ma === k && n.hieuLuc.phienBan === vb.hieuLuc.phienBan))) {
    throw new Error('Văn bản đã thay đổi hoặc bị thu hồi. Hãy tải lại hồ sơ.')
  }
  return blob
}
