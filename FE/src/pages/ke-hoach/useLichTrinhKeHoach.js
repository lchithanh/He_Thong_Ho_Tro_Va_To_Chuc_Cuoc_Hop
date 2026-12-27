import { useEffect, useState } from 'react'
import { layLichTheoCuocHop } from '../../api/lichHopApi.js'

export function useLichTrinhKeHoach({
  lichHopIdKeHoachDaDuyet,
  loaiHinh,
  cuocHopId,
  token,
  lichMoiTaoId,
  phienDongBo,
  chuanBi,
  idLanTruoc,
  biTraLai,
}) {
  const [danhSachLich, setDanhSachLich] = useState(null)
  const [loiLich, setLoiLich] = useState('')
  const [dangTaiLich, setDangTaiLich] = useState(true)
  const [lichDaChon, setLichDaChon] = useState(null)
  const [thoiDiemTaiLich, setThoiDiemTaiLich] = useState(0)
  const [lanTaiLich, setLanTaiLich] = useState(0)

  const choPhanHoiDoiLich = danhSachLich?.some(
    (lich) => lich.laLichDoi && lich.trangThai === 'DE_XUAT',
  )
  const lichCoTheTrinh = danhSachLich?.filter(
    (lich) =>
      ((lich.trangThai === 'DE_XUAT' && !lich.laLichDoi) ||
        (lich.trangThai === 'DA_XAC_NHAN' && lich.lichHopId === lichHopIdKeHoachDaDuyet)) &&
      new Date(lich.thoiGianBatDau).getTime() > thoiDiemTaiLich &&
      (loaiHinh !== 'TRUC_TIEP' || lich.phongHopId != null) &&
      (loaiHinh !== 'TRUC_TUYEN' || lich.phongHopId == null),
  )
  useEffect(() => {
    const controller = new AbortController()
    layLichTheoCuocHop(cuocHopId, token, controller.signal)
      .then((lich) => {
        if (!controller.signal.aborted) {
          setDanhSachLich(lich)
          setThoiDiemTaiLich(Date.now())
          setLoiLich('')
        }
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiLich(loi.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setDangTaiLich(false)
      })
    return () => controller.abort()
  }, [cuocHopId, token, lanTaiLich, lichMoiTaoId, phienDongBo])

  const lichDaXacNhan = lichCoTheTrinh?.find((lich) => lich.trangThai === 'DA_XAC_NHAN')
  const lichLanTruoc = lichCoTheTrinh?.find((lich) => lich.lichHopId === chuanBi?.lichHopId)
  const lichMoiHopLe = lichCoTheTrinh?.find((lich) => lich.lichHopId === lichMoiTaoId)
  const lichHopIdDangChon =
    lichDaChon &&
    lichDaChon.lichMoiTaoId === lichMoiTaoId &&
    lichDaChon.idLanTruoc === idLanTruoc &&
    lichDaChon.cuocHopId === cuocHopId
      ? lichDaChon.giaTri
      : String(lichMoiHopLe?.lichHopId ?? lichLanTruoc?.lichHopId ?? lichDaXacNhan?.lichHopId ?? '')
  const lichDangChon = lichCoTheTrinh?.find((lich) => String(lich.lichHopId) === lichHopIdDangChon)
  const dangDoiLich =
    lichHopIdKeHoachDaDuyet != null &&
    lichDangChon != null &&
    lichDangChon.lichHopId !== lichHopIdKeHoachDaDuyet
  const dangGiuLich = lichDangChon?.trangThai === 'DA_XAC_NHAN'
  const canNhapLyDo = biTraLai || dangGiuLich || (dangDoiLich && !lichDangChon.lyDoThayDoi?.trim())
  const nhanGhiChu = biTraLai
    ? 'Nội dung đã chỉnh sửa hoặc giải trình (bắt buộc)'
    : dangGiuLich
      ? 'Lý do cập nhật kế hoạch (bắt buộc)'
      : canNhapLyDo
        ? 'Lý do đề xuất lịch thay thế (bắt buộc)'
        : 'Ghi chú trình'
  return {
    loiLich,
    setLoiLich,
    dangTaiLich,
    setDangTaiLich,
    setLichDaChon,
    setLanTaiLich,
    choPhanHoiDoiLich,
    lichCoTheTrinh,
    lichDaXacNhan,
    lichHopIdDangChon,
    lichDangChon,
    dangGiuLich,
    canNhapLyDo,
    nhanGhiChu,
  }
}
