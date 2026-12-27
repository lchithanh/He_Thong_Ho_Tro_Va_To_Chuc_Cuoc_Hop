import { NhanHoSo } from './GiaoDienPhongHop.jsx'

function NhanLoaiThongBao({ muc }) {
  if (muc.loai === 'HO_SO_DA_DONG') return <NhanHoSo mau="xanh">Đã đóng hồ sơ</NhanHoSo>
  if (muc.loai === 'HO_SO_MO_LAI') return <NhanHoSo mau="vang">Mở lại hồ sơ</NhanHoSo>
  if (['CUOC_HOP_HUY', 'LICH_HOP_HUY', 'LICH_DE_XUAT_HUY'].includes(muc.loai))
    return <NhanHoSo mau="do">Đã hủy</NhanHoSo>
  if (muc.loai === 'BAU_CHON_DE_CU_MO') return <NhanHoSo mau="vang">Mở đề cử</NhanHoSo>
  if (muc.loai === 'LICH_HOP_GIA_HAN') return <NhanHoSo mau="vang">Gia hạn</NhanHoSo>
  if (muc.loai === 'PHONG_HOP_SU_CO') return <NhanHoSo mau="do">Sự cố phòng họp</NhanHoSo>
  if (muc.loai === 'PHONG_HOP_SAN_SANG') return <NhanHoSo mau="xanh">Phòng sẵn sàng</NhanHoSo>
  if (muc.loai === 'DOI_LICH_CAN_XU_LY') return <NhanHoSo mau="vang">Cần xử lý lịch</NhanHoSo>
  if (muc.loai === 'DOI_LICH') return <NhanHoSo mau="vang">Bắt buộc phản hồi</NhanHoSo>
  if (muc.loai === 'DOI_LICH_NAM_THONG_TIN')
    return <NhanHoSo mau="xanh">Chỉ nắm bắt thông tin</NhanHoSo>
  return null
}

export { NhanLoaiThongBao }
