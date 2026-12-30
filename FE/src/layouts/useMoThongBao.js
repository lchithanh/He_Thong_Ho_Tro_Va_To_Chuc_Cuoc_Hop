import { dichXuLy } from './dieuHuongTheoViec.js'

export function useMoThongBao({
  setHoSoDangXem,
  chonMuc,
  moPhongHop,
  hoSoDuocXem,
  setThongBaoHuy,
  diDen,
  mucDangChon,
}) {
  function moThongBao(muc) {
    const { cuocHopId, loai } = muc
    // Thông báo nhóm cũ chỉ còn giá trị lịch sử.
    if (muc.nhomId != null || muc.bauLaiYeuCauId != null || loai?.startsWith('NHOM_')) return
    if (cuocHopId == null) return
    if (loai === 'DOI_CHIEU_DIEM_DANH') {
      moPhongHop(cuocHopId + '/diem-danh')
      return
    }
    if (['CAP_BIEN_BAN', 'CAP_KET_LUAN', 'BIEN_BAN_CHO_DUYET', 'KET_LUAN_CHO_DUYET',
      'BIEN_BAN_DA_PHAT_HANH', 'KET_LUAN_DA_PHAT_HANH', 'BIEN_BAN_DIEU_CHINH', 'KET_LUAN_DIEU_CHINH'].includes(loai)) {
      const tab = loai.includes('BIEN_BAN') ? 'bien-ban' : 'ket-luan'
      chonMuc('ho-so-sau-hop', false, tab, { dich: cuocHopId, thongBao: muc.id })
      return
    }
    if (loai === 'VAN_BAN_HET_HIEU_LUC') {
      chonMuc('ho-so-sau-hop')
      return
    }
    if (loai === 'HO_SO_SAU_HOP') {
      moPhongHop(`${cuocHopId}/luu-tru`)
      return
    }
    if (['BIEN_BAN_DE_NGHI_DIEU_CHINH', 'KET_LUAN_DE_NGHI_DIEU_CHINH'].includes(loai)) {
      setHoSoDangXem({
        id: cuocHopId,
        tab: loai.startsWith('BIEN_BAN') ? 'bien-ban' : 'ket-luan',
        chiXem: true,
      })
      window.scrollTo(0, 0)
      return
    }
    const dich = dichXuLy(loai)
    if (dich) {
      chonMuc(dich[0], false, dich[1], { dich: cuocHopId, thongBao: muc.id })
      window.scrollTo(0, 0)
      return
    }
    if (loai === 'LICH_HOP_GIA_HAN') {
      chonMuc('lich-hop')
      return
    }
    if (loai === 'BIEU_QUYET_MO') {
      moPhongHop(`${cuocHopId}/bieu-quyet`)
      return
    }
    if (loai === 'CUOC_HOP_BAT_DAU' || loai?.startsWith('BAU_CHON')) {
      moPhongHop(loai?.startsWith('BAU_CHON') ? `${cuocHopId}/bau-chon` : cuocHopId)
      return
    }
    if (
      loai === 'DOI_LICH_KET_QUA' ||
      (loai === 'DOI_LICH_CAP_NHAT' &&
        /^(Đã xác nhận giờ họp mới|Hệ thống đã giữ lịch họp cũ|Giữ lịch họp cũ)$/.test(muc.tieuDe))
    ) {
      chonMuc('phan-hoi-doi-lich', false, null, { dich: cuocHopId, thongBao: muc.id, nhatKy: true })
      return
    }
    if (
      loai === 'DOI_LICH_NAM_THONG_TIN' ||
      (loai === 'DOI_LICH_CAP_NHAT' &&
        !hoSoDuocXem.some((hoSo) => String(hoSo.cuocHopId) === String(cuocHopId)))
    ) {
      chonMuc('phan-hoi-doi-lich', false, null, { dich: cuocHopId, thongBao: muc.id })
      return
    }
    if (loai === 'LICH_HOP_HUY' || loai === 'CUOC_HOP_HUY') {
      if (hoSoDuocXem.some((hoSo) => String(hoSo.cuocHopId) === String(cuocHopId))) {
        setHoSoDangXem({ id: cuocHopId, tab: 'ke-hoach', chiXem: true })
      } else {
        setThongBaoHuy({ id: muc.id, noiDung: muc.noiDung })
        chonMuc('loi-moi', false, null, { dich: cuocHopId, thongBao: muc.id, daHuy: true })
      }
      window.scrollTo(0, 0)
      return
    }
    if (loai === 'DOI_LICH_CAN_XU_LY' || loai === 'DOI_LICH_CAP_NHAT') {
      setHoSoDangXem({ id: cuocHopId, tab: 'ke-hoach', chiXem: false })
      return
    }
    if (loai === 'PHAN_HOI_LOI_MOI') {
      setHoSoDangXem({ id: cuocHopId, tab: 'loi-moi', chiXem: false })
      window.scrollTo(0, 0)
      return
    }
    if (loai === 'DOI_LICH' || loai?.includes('LOI_MOI') || loai === 'MOI_HOP') {
      chonMuc(loai === 'DOI_LICH' ? 'phan-hoi-doi-lich' : 'loi-moi', false, null, {
        dich: cuocHopId,
        thongBao: muc.id,
      })
      return
    }
    if (['HO_SO_DA_DONG', 'HO_SO_MO_LAI'].includes(loai)) {
      chonMuc('ho-so-sau-hop', false, null, { dich: cuocHopId, thongBao: muc.id })
      window.scrollTo(0, 0)
      return
    }
    if (loai === 'CUOC_HOP_KET_THUC') {
      diDen({ loai: 'phong', id: cuocHopId, tab: 'luu-tru', tu: mucDangChon })
      window.scrollTo(0, 0)
      return
    }
    const tab = loai?.startsWith('BIEN_BAN')
      ? 'bien-ban'
      : loai?.startsWith('KET_LUAN')
        ? 'ket-luan'
        : 'ke-hoach'
    setHoSoDangXem({ id: cuocHopId, tab, chiXem: false })
  }
  return { moThongBao }
}
