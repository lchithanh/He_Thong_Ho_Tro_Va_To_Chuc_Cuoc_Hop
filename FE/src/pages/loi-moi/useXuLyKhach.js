import { diemDanhKhachCuocHop } from '../../api/dieuHanhApi.js'
import { useState } from 'react'
import { themTepVaoThuMoi } from '../thu-ky/taoGiayMoi.js'
import {
  chiaSeTaiLieuKhach,
  capNhatChiaSeTep,
  taiLieuCoTheChiaSe,
  layKhachNgoaiCuocHop,
  moiKhachNgoaiQuaEmail,
  thuHoiLoiMoiKhach,
} from '../../api/khachNgoaiCuocHopApi.js'

export function useXuLyKhach({
  choPhepMoi,
  thongTinCuocHop,
  docThongTinKhach,
  cuocHopId,
  token,
  layThongTin,
  setDanhSach,
  nguoiNhan,
  nguoiNhanId,
  tepHienThi,
  setTepCoSan,
  laThuKy,
}) {
  const [loiGui, setLoiGui] = useState('')
  const [thongBao, setThongBao] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [tepDaChon, setTepDaChon] = useState(null)
  async function guiThuMoi(event) {
    event.preventDefault()
    if (dangGui || !choPhepMoi || !thongTinCuocHop) return

    const form = event.currentTarget
    const duLieu = new FormData(form)
    const khach = docThongTinKhach(duLieu)
    setDangGui(true)
    setLoiGui('')
    setThongBao('')
    try {
      const loiMoi = await moiKhachNgoaiQuaEmail(cuocHopId, token, {
        ...khach,
        thuMoi: await themTepVaoThuMoi({}, duLieu, layThongTin(duLieu)),
      })
      setDanhSach((hienTai) => [
        loiMoi,
        ...(hienTai ?? []).filter((muc) => muc.khachMoiCuocHopId !== loiMoi.khachMoiCuocHopId),
      ])
      setThongBao('Đã gửi thư mời đến ' + loiMoi.email + '.')
      form.reset()
    } catch (loi) {
      setLoiGui(loi.message)
    } finally {
      setDangGui(false)
    }
  }

  async function chiaSe(event) {
    event.preventDefault()
    if (!nguoiNhan || dangGui) return
    const form = event.currentTarget
    const duLieu = new FormData(form)
    duLieu.set('khachId', nguoiNhanId)
    setDangGui(true)
    setLoiGui('')
    setThongBao('')
    try {
      await chiaSeTaiLieuKhach(cuocHopId, token, duLieu)
      form.reset()
      setTepDaChon(null)
      setThongBao('Đã chia sẻ tài liệu cho ' + nguoiNhan.hoTen + '.')
      if (tepHienThi) await capNhatDanhSachTep()
    } catch (error) {
      setLoiGui(error.message)
    } finally {
      setDangGui(false)
    }
  }

  async function capNhatDanhSachTep() {
    setTepCoSan(null)
    const danhSach = await taiLieuCoTheChiaSe(cuocHopId, token, nguoiNhanId)
    setTepCoSan({ nguoiNhanId, danhSach })
  }

  async function layTepCoSan() {
    if (!nguoiNhan || dangGui) return
    setDangGui(true)
    setLoiGui('')
    try {
      await capNhatDanhSachTep()
    } catch (error) {
      setLoiGui(error.message)
    } finally {
      setDangGui(false)
    }
  }

  async function doiQuyenTep(tep) {
    if (!nguoiNhan || dangGui) return
    setDangGui(true)
    setLoiGui('')
    setThongBao('')
    try {
      await capNhatChiaSeTep(cuocHopId, token, nguoiNhanId, tep.taiLieuId, tep.daChiaSe)
      setThongBao(
        (tep.daChiaSe ? 'Đã thu hồi tài liệu của ' : 'Đã chia sẻ tài liệu cho ') +
          nguoiNhan.hoTen +
          '.',
      )
      await capNhatDanhSachTep()
    } catch (error) {
      setLoiGui(error.message)
    } finally {
      setDangGui(false)
    }
  }

  async function diemDanh(khach) {
    if (dangGui || !laThuKy) return
    setDangGui(true)
    setLoiGui('')
    try {
      await diemDanhKhachCuocHop(
        cuocHopId,
        khach.khachMoiCuocHopId,
        khach.trangThaiThamDu !== 'CO_MAT',
        token,
      )
      setDanhSach(await layKhachNgoaiCuocHop(cuocHopId, token))
    } catch (loi) {
      setLoiGui(loi.message)
    } finally {
      setDangGui(false)
    }
  }

  async function thuHoi(khach) {
    if (
      dangGui ||
      !window.confirm(
        `Thu hồi lời mời của ${khach.hoTen}? Liên kết và tài liệu chia sẻ sẽ hết hiệu lực.`,
      )
    )
      return
    setDangGui(true)
    setLoiGui('')
    setThongBao('')
    try {
      await thuHoiLoiMoiKhach(cuocHopId, khach.khachMoiCuocHopId, token)
      setDanhSach((ds) =>
        ds?.map((muc) =>
          muc.khachMoiCuocHopId === khach.khachMoiCuocHopId
            ? { ...muc, trangThaiMoi: 'DA_HUY' }
            : muc,
        ),
      )
      setThongBao('Đã thu hồi lời mời khách ngoài.')
    } catch (error) {
      setLoiGui(error.message)
    } finally {
      setDangGui(false)
    }
  }
  return {
    guiThuMoi,
    chiaSe,
    layTepCoSan,
    doiQuyenTep,
    diemDanh,
    thuHoi,
    loiGui,
    setLoiGui,
    thongBao,
    setThongBao,
    dangGui,
    tepDaChon,
    setTepDaChon,
  }
}
