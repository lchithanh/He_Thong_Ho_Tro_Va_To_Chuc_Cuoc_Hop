import { VAN_BAN } from './phanPhoi.js'

export function chuaPhanPhoi(vb) {
  return vb.trangThai === 'DA_PHAT_HANH'
    && vb.tong > 0
    && vb.daCap === 0
}

export function moTa(vb) {
  switch (vb.trangThai) {
    case 'DA_DUYET':
    case 'DA_PHE_DUYET':
      return vb.loai === 'bien-ban' ? 'Chờ thư ký phát hành' : 'Chờ chủ trì phát hành'
    case 'CHO_DUYET': return 'Chờ chủ trì duyệt'
    case 'DA_PHAT_HANH': return 'Đã phát hành'
    case 'DA_THU_HOI': return 'Đã thu hồi'
    case 'NHAP': return 'Đang soạn'
    case 'TRA_LAI':
    case 'BI_TRA_LAI': return 'Cần chỉnh sửa'
    default: return 'Chưa soạn'
  }
}

export function viecCuaToi(hop) {
  const ds = []
  for (const vb of hop.vanBan) {
    const { loai, trangThai, dieuChinh } = vb
    const ten = VAN_BAN[loai] + (vb.ban ? ' v' + vb.ban : '')
    const duocPhatHanh = loai === 'ket-luan' ? hop.chuTri : !hop.chuTri
    const them = (nut, noiDung, dich = loai) => ds.push({ nut, noiDung, dich, loai })
    if (dieuChinh) {
      const choChuTri = dieuChinh === 'CHO_DUYET'
      if (hop.chuTri === choChuTri) them('Xử lý', ten + ' có yêu cầu điều chỉnh')
    } else if (trangThai === 'CHO_DUYET' && hop.chuTri) {
      them('Xem và duyệt', ten + ' đang chờ bạn duyệt')
    } else if (['DA_DUYET', 'DA_PHE_DUYET'].includes(trangThai) && duocPhatHanh) {
      them('Phát hành', ten + ' đã được duyệt', loai === 'bien-ban' ? 'soan' : loai)
    } else if (!hop.chuTri && ['CHUA_SOAN', 'NHAP', 'TRA_LAI', 'BI_TRA_LAI'].includes(trangThai)) {
      them('Soạn văn bản', ten + ' · ' + moTa(vb), 'soan')
    } else if (chuaPhanPhoi(vb) && vb.tong > 0) {
      them('Phân phối ngay', ten + ' chưa phân phối', 'phan-phoi-' + loai)
    }
  }
  return ds
}

export function ghepHoSo(deXuat, tienDo, bienBan, ketLuan) {
  const ds = new Map()
  const keHoach = new Map(deXuat.map((h) => [h.cuocHopId, h]))
  for (const muc of tienDo) {
    const h = keHoach.get(muc.id)
    ds.set(muc.id, { id: muc.id, tieuDe: muc.tieuDe, ma: h?.maCuocHop, dieuHanh: true,
      laChuTri: muc.chuTri, chuTri: h?.tenChuTri || h?.tenNguoiChuTri, thuKy: h?.tenThuKyCuocHop,
      ketThuc: h?.thoiGianKetThucThucTe, vanBan: muc.vanBan, viec: viecCuaToi(muc) })
  }
  for (const [loai, danhSach] of [['bien-ban', bienBan], ['ket-luan', ketLuan]]) {
    for (const muc of danhSach) {
      const id = muc.cuocHopId
      if (!id || ds.get(id)?.dieuHanh || muc.hieuLuc?.trangThai !== 'HIEN_HANH') continue
      const hop = ds.get(id) ?? { id, tieuDe: muc.tieuDeCuocHop, vanBan: [], viec: [] }
      hop.chuTri ??= muc.cuocHop?.tenNguoiChuTri
      hop.ketThuc ??= muc.cuocHop?.thoiGianKetThucThucTe
      hop.vanBan.push({
        loai, ban: muc.hieuLuc.phienBan, trangThai: 'DA_PHAT_HANH',
        duocTaiZip: muc.hieuLuc.duocTaiZip === true,
      })
      ds.set(id, hop)
    }
  }
  for (const hop of ds.values()) {
    const co = (ma) => hop.vanBan.some((v) => v.loai === ma && v.trangThai === 'DA_PHAT_HANH')
    hop.coBienBan = co('bien-ban')
    hop.coKetLuan = co('ket-luan')
  }
  return [...ds.values()].sort((a, b) => Date.parse(b.ketThuc) - Date.parse(a.ketThuc) || b.id - a.id)
}
