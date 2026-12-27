import { xemTienDoDoiLich } from '../../api/nghiepVuCuocHopApi.js'
import { useEffect, useState } from 'react'
import { layNguoiCoTheMoi, layThanhVienCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { layLichTheoCuocHop } from '../../api/lichHopApi.js'

export function useTaiThanhVien({
  cuocHopId,
  token,
  choPhepMoi,
  thongTinCuocHop,
  lichHopIdKeHoachDaDuyet,
  phienDongBo,
}) {
  const [danhSach, setDanhSach] = useState(null)
  const [lanTai, setLanTai] = useState(0)
  const [phanHoiDoiLich, setPhanHoiDoiLich] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [nguoiCoTheMoi, setNguoiCoTheMoi] = useState(null)
  const [coLichDaXacNhan, setCoLichDaXacNhan] = useState(null)
  const [lichKeHoachDaDuyet, setLichKeHoachDaDuyet] = useState(null)
  const [lichKeHoachQuaHan, setLichKeHoachQuaHan] = useState(false)
  const [loiNguoiCoTheMoi, setLoiNguoiCoTheMoi] = useState('')
  useEffect(() => {
    const controller = new AbortController()

    layThanhVienCuocHop(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhSach(duLieu)
        setLoiTai('')
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiTai(loi.message)
      })

    if (choPhepMoi) {
      const duLieuLich = thongTinCuocHop
        ? Promise.resolve([{ ...thongTinCuocHop, trangThai: 'DA_XAC_NHAN' }])
        : layLichTheoCuocHop(cuocHopId, token, controller.signal)
      duLieuLich
        .then((lich) => {
          if (controller.signal.aborted) return
          const lichDuocDuyet =
            lich.find((muc) => muc.lichHopId === lichHopIdKeHoachDaDuyet) ?? null
          const daXacNhan = lichDuocDuyet?.trangThai === 'DA_XAC_NHAN'
          const thoiGianBatDau = lichDuocDuyet?.thoiGianBatDau
          const lichChuaBatDau = Boolean(
            thoiGianBatDau && new Date(thoiGianBatDau).getTime() > new Date().getTime(),
          )
          setLichKeHoachDaDuyet(lichDuocDuyet)
          setLichKeHoachQuaHan(Boolean(thoiGianBatDau && !lichChuaBatDau))
          const coLichHopLe =
            daXacNhan &&
            lichChuaBatDau &&
            (!thongTinCuocHop || thongTinCuocHop.lichHopId === lichDuocDuyet?.lichHopId)
          setCoLichDaXacNhan(coLichHopLe)
          if (coLichHopLe) return layNguoiCoTheMoi(cuocHopId, token, controller.signal)
        })
        .then((duLieu) => {
          if (controller.signal.aborted) return
          setNguoiCoTheMoi(duLieu ?? null)
          setLoiNguoiCoTheMoi('')
        })
        .catch((loi) => {
          if (controller.signal.aborted) return
          setNguoiCoTheMoi(null)
          setLoiNguoiCoTheMoi(loi.message)
        })
    }

    return () => controller.abort()
  }, [cuocHopId, token, lanTai, choPhepMoi, lichHopIdKeHoachDaDuyet, thongTinCuocHop, phienDongBo])

  useEffect(() => {
    const controller = new AbortController()
    layLichTheoCuocHop(cuocHopId, token, controller.signal)
      .then((ds) => {
        const lich = ds.find((muc) => muc.laLichDoi && muc.trangThai === 'DE_XUAT')
        return lich ? xemTienDoDoiLich(lich.lichHopId, token, controller.signal) : null
      })
      .then((tienDo) => {
        if (!controller.signal.aborted)
          setPhanHoiDoiLich({
            cuocHopId,
            theoNguoi: new Map([
              ...(tienDo?.phanHoiBatBuoc ?? tienDo?.phanHoiNoiBo ?? [])
                .filter((muc) => muc.nguoiDungId != null)
                .map((muc) => [muc.nguoiDungId, { batBuoc: true, dongY: muc.dongY }]),
              ...(tienDo?.chiThongBao ?? [])
                .filter((muc) => muc.nguoiDungId != null)
                .map((muc) => [muc.nguoiDungId, { batBuoc: false, dongY: null }]),
            ]),
          })
      })
      .catch(() => {
        if (!controller.signal.aborted) setPhanHoiDoiLich(null)
      })
    return () => controller.abort()
  }, [cuocHopId, token, lanTai, phienDongBo])
  return {
    danhSach,
    setDanhSach,
    setLanTai,
    phanHoiDoiLich,
    loiTai,
    nguoiCoTheMoi,
    coLichDaXacNhan,
    lichKeHoachDaDuyet,
    lichKeHoachQuaHan,
    loiNguoiCoTheMoi,
  }
}
