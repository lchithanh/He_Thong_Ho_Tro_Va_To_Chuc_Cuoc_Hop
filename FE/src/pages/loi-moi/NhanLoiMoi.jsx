import { TRANG_THAI } from './hienThiLoiMoi.js'
import { moTaLich } from './moTaLichMoi.js'
import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU } from '../../components/giaoDienPhongHop.js'
import { tenLoaiThamDu } from '../../utils/trangThaiLichMoi.js'

function CanhBaoHuyLich({ loiMoi }) {
  if (loiMoi.trangThaiCuocHop !== 'DA_HUY' && loiMoi.trangThaiLich !== 'DA_HUY') return null
  return (
    <div className="em-cancelled-notice" role="status">
      <strong>
        {loiMoi.trangThaiCuocHop === 'DA_HUY'
          ? 'Cuộc họp đã bị hủy.'
          : 'Lịch họp đã bị hủy. Vui lòng chờ lịch mới.'}
      </strong>
      {loiMoi.lyDoHuyLich && (
        <p className="whitespace-pre-wrap wrap-anywhere">Lý do: {loiMoi.lyDoHuyLich}</p>
      )}
      {loiMoi.thoiGianBatDau && <p>Lịch đã hủy: {moTaLich(loiMoi)}</p>}
    </div>
  )
}

function NhanLoiMoi({ trangThai, loaiPhanHoi }) {
  const nhan =
    TRANG_THAI[trangThai === 'TU_CHOI' && loaiPhanHoi === 'XIN_VANG' ? 'XIN_VANG' : trangThai]
  return nhan && <NhanHoSo mau={nhan.mau}>{nhan.ten}</NhanHoSo>
}

function NhanLoaiThamDu({ loai, chiTiet = false }) {
  const batBuoc = loai === 'BAT_BUOC'
  const namThongTin = loai === 'NAM_THONG_TIN'
  const ten = tenLoaiThamDu(loai)
  return (
    <div className={chiTiet ? 'rounded-xl border border-slate-200 p-3' : ''}>
      <NhanHoSo mau={batBuoc ? 'vang' : namThongTin ? 'xanh' : undefined}>{ten}</NhanHoSo>
      {chiTiet && (
        <p className={LOP_CHU_PHU + ' mt-2'}>
          {batBuoc
            ? 'Bạn là thành phần bắt buộc của cuộc họp. Nếu không thể tham dự, cần báo lý do cho thư ký và chủ trì.'
            : namThongTin
              ? 'Bạn được mời để nắm thông tin. Vui lòng xác nhận khả năng tham dự để thư ký chuẩn bị.'
              : 'Lời mời cũ chưa xác định được loại tham dự. Hãy liên hệ thư ký nếu cần làm rõ.'}
        </p>
      )}
    </div>
  )
}

export { CanhBaoHuyLich, NhanLoiMoi, NhanLoaiThamDu }
