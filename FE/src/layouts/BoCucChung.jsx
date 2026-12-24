import { useEffect, useRef, useState } from 'react'
import ThanhDauTrang from './khung-chung/ThanhDauTrang.jsx'
import ThanhBen from './khung-chung/ThanhBen.jsx'
import { MUC_TONG_QUAN } from './khung-chung/mucTongQuan.js'
import { taoNhomDieuHuong } from './khung-chung/nhomDieuHuong.js'

// Giữ trạng thái điều hướng và phím tắt ở một nơi; các thành phần chỉ hiển thị.
export default function BoCucChung({
  nguoiDung,
  onDangXuat,
  dieuHuong = [],
  soMuc = {},
  mucDangChon,
  tenTrang,
  onChonMuc,
  onMoThongBao,
  children,
}) {
  const vaiTro =
    nguoiDung.truongPhong && nguoiDung.maVaiTro === 'CAN_BO'
      ? 'Trưởng phòng'
      : nguoiDung.tenVaiTro || nguoiDung.maVaiTro
  const chuCaiDau = nguoiDung.hoTen?.trim()?.split(/\s+/).at(-1)?.[0] || 'U'
  const cacMuc = [MUC_TONG_QUAN, ...dieuHuong]
  const tenMucDangChon = cacMuc.find(({ id }) => id === mucDangChon)?.ten || 'Tổng quan'
  const [moDieuHuong, setMoDieuHuong] = useState(false)
  const [thuGon, setThuGon] = useState(false)
  const [tuKhoa, setTuKhoa] = useState('')
  const [nhomThuGon, setNhomThuGon] = useState({})
  const nutMenuDienThoai = useRef(null)
  const oTimKiem = useRef(null)

  useEffect(() => {
    function moTimKiem(event) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
      event.preventDefault()
      oTimKiem.current?.focus()
    }
    window.addEventListener('keydown', moTimKiem)
    return () => window.removeEventListener('keydown', moTimKiem)
  }, [])

  function dongDieuHuong() {
    setMoDieuHuong(false)
    nutMenuDienThoai.current?.focus()
  }

  function dongKhiNhanEscape(event) {
    if (moDieuHuong && event.key === 'Escape') {
      event.preventDefault()
      dongDieuHuong()
    }
  }

  function denMuc(id) {
    if (moDieuHuong) dongDieuHuong()
    setTuKhoa('')
    onChonMuc(id)
  }
  const [ngayHienTai] = useState(() =>
    new Date().toLocaleDateString('vi-VN', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }),
  )

  const nhomMenu = taoNhomDieuHuong(dieuHuong)

  return (
    <div className={`em-shell ${thuGon ? 'em-shell-collapsed' : ''}`}>
      <ThanhDauTrang
        nguoiDung={nguoiDung}
        onDangXuat={onDangXuat}
        onMoThongBao={onMoThongBao}
        vaiTro={vaiTro}
        chuCaiDau={chuCaiDau}
        ngayHienTai={ngayHienTai}
        mucDangChon={mucDangChon}
        tenTrang={tenTrang}
        tenMucDangChon={tenMucDangChon}
        cacMuc={cacMuc}
        moDieuHuong={moDieuHuong}
        setMoDieuHuong={setMoDieuHuong}
        nutMenuDienThoai={nutMenuDienThoai}
        dongKhiNhanEscape={dongKhiNhanEscape}
        tuKhoa={tuKhoa}
        setTuKhoa={setTuKhoa}
        oTimKiem={oTimKiem}
        denMuc={denMuc}
      />
      <ThanhBen
        moDieuHuong={moDieuHuong}
        dongKhiNhanEscape={dongKhiNhanEscape}
        thuGon={thuGon}
        setThuGon={setThuGon}
        mucDangChon={mucDangChon}
        denMuc={denMuc}
        nhomMenu={nhomMenu}
        nhomThuGon={nhomThuGon}
        setNhomThuGon={setNhomThuGon}
        soMuc={soMuc}
      />
      <main className="em-main min-w-0 space-y-5">{children}</main>
    </div>
  )
}
