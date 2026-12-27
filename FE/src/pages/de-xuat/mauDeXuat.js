// Only reusable content is copied. Never duplicate approvals, invitations, attachments or scheduling credentials.
export function mauDeXuatTuHoSo(hoSo = {}) {
  return {
    tieuDe: hoSo.tieuDe ?? '',
    mucTieu: hoSo.mucTieu ?? '',
    noiDungDuKien: hoSo.noiDungDuKien ?? '',
    thoiLuongDuKienPhut: hoSo.thoiLuongDuKienPhut ?? '',
    ketQuaKyVong: hoSo.thongTinDeXuat?.ketQuaKyVong ?? '',
    yeuCauChuanBi: hoSo.thongTinDeXuat?.yeuCauChuanBi ?? '',
    loaiHinh: hoSo.loaiHinh === 'TRUC_TUYEN' ? 'TRUC_TUYEN' : 'TRUC_TIEP',
    phamVi: ['NOI_BO', 'LIEN_PHONG_BAN', 'TOAN_CO_QUAN', 'BEN_NGOAI'].includes(hoSo.phamViCuocHop)
      ? hoSo.phamViCuocHop
      : 'NOI_BO',
  }
}

export function kiemTraGioGui(gio, hienTai = Date.now()) {
  if (
    !Array.isArray(gio) ||
    !gio.length ||
    gio.some((g) => !Number.isFinite(Date.parse(g)) || Date.parse(g) <= hienTai)
  ) {
    return { hopLe: false, guiMuon: false }
  }
  return { hopLe: true, guiMuon: gio.some((g) => Date.parse(g) < hienTai + 72 * 60 * 60 * 1000) }
}
