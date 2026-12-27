import { TRANG_THAI, O_NHAP } from './hienThiKhach.js'
import { useXuLyKhach } from './useXuLyKhach.js'
import { DanhSachKhach } from './DanhSachKhach.jsx'
import { ChiaSeVoiKhach } from './ChiaSeVoiKhach.jsx'
import BieuMauMoiKhach from './BieuMauMoiKhach.jsx'
import DieuHanhKhach from '../../components/DieuHanhKhach.jsx'
import BoLocThanhPhan from './BoLocThanhPhan.jsx'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { useEffect, useRef, useState } from 'react'
import { tenNguoiNhanGiayMoi, thongTinGiayMoi } from '../thu-ky/taoGiayMoi.js'
import { layKhachNgoaiCuocHop } from '../../api/khachNgoaiCuocHopApi.js'

const TRUONG_LOC = [
  ['donViCongTac', 'Đơn vị công tác'],
  ['chucVu', 'Chức vụ'],
  ['trangThaiMoi', 'Trạng thái lời mời', TRANG_THAI],
]

export default function KhachNgoaiCuocHop({
  cuocHopId,
  token,
  laThuKy,
  choPhepMoi,
  trucTuyen,
  thongTinCuocHop,
  cheDoDiemDanh = false,
}) {
  const formMoi = useRef(null)
  function moiLai(khach) {
    const form = formMoi.current
    if (!form) return
    form.reset()
    for (const key of ['hoTen', 'email', 'donViCongTac', 'chucVu', 'loaiKhach']) {
      form.elements.namedItem(key).value = khach[key] || ''
    }
    form.elements.namedItem('lyDoMoiLai').focus()
  }
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [loiDanhSach, setLoiDanhSach] = useState('')

  const [nguoiNhanId, setNguoiNhanId] = useState('')
  const [tepCoSan, setTepCoSan] = useState(null)

  const [locKhach, setLocKhach] = useState({})
  const khachHienThi = danhSach?.filter((khach) =>
    Object.entries(locKhach).every(([khoa, giaTri]) => !giaTri || khach[khoa] === giaTri),
  )
  const khachNhanTaiLieu = (danhSach ?? []).filter((khach) =>
    ['CHO_PHAN_HOI', 'DONG_Y'].includes(khach.trangThaiMoi),
  )
  const nguoiNhan = khachNhanTaiLieu.find(
    (khach) => String(khach.khachMoiCuocHopId) === nguoiNhanId,
  )
  const tepHienThi = tepCoSan?.nguoiNhanId === nguoiNhanId ? tepCoSan.danhSach : null

  useEffect(() => {
    const controller = new AbortController()
    layKhachNgoaiCuocHop(cuocHopId, token, controller.signal)
      .then(setDanhSach)
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiDanhSach(loi.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo])

  function docThongTinKhach(duLieu) {
    return Object.fromEntries(
      [
        'hoTen',
        'email',
        'donViCongTac',
        'chucVu',
        'truSo',
        'duongDanHop',
        'loaiKhach',
        'lyDoMoiLai',
      ].map((ten) => [ten, duLieu.get(ten)?.trim() || '']),
    )
  }

  function layThongTin(duLieu) {
    const khach = docThongTinKhach(duLieu)
    return thongTinGiayMoi(
      thongTinCuocHop,
      tenNguoiNhanGiayMoi(khach),
      trucTuyen ? 'Đăng nhập cổng khách và xác nhận để xem phòng trực tuyến' : khach.duongDanHop,
    )
  }

  const {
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
  } = useXuLyKhach({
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
  })

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">Khách mời bên ngoài</h2>
      {!cheDoDiemDanh && <DieuHanhKhach hop={cuocHopId} token={token} />}
      {loiDanhSach && (
        <p role="alert" className="text-sm text-red-700">
          {loiDanhSach}
        </p>
      )}
      {danhSach?.length > 0 && (
        <p className="text-sm font-medium">
          Khách có mặt{' '}
          {
            danhSach.filter((k) => k.trangThaiMoi !== 'DA_HUY' && k.trangThaiThamDu === 'CO_MAT')
              .length
          }
          /{danhSach.filter((k) => k.trangThaiMoi !== 'DA_HUY').length}
          {' · '}Bắt buộc{' '}
          {danhSach.filter((k) => k.trangThaiMoi !== 'DA_HUY' && k.loaiKhach === 'BAT_BUOC').length}
        </p>
      )}
      {!danhSach && !loiDanhSach && (
        <p role="status" className="text-sm text-slate-600">
          Đang tải khách mời…
        </p>
      )}
      {danhSach?.length === 0 && (
        <p className="text-sm text-slate-600">Chưa có khách mời bên ngoài.</p>
      )}
      {danhSach?.length > 0 && (
        <>
          <BoLocThanhPhan
            danhSach={danhSach}
            cacTruong={TRUONG_LOC}
            giaTri={locKhach}
            onDoi={setLocKhach}
            soKetQua={khachHienThi.length}
          />
          {!khachHienThi.length && <p className="text-sm">Không có khách mời phù hợp.</p>}
          <DanhSachKhach
            khachHienThi={khachHienThi}
            cheDoDiemDanh={cheDoDiemDanh}
            laThuKy={laThuKy}
            dangGui={dangGui}
            diemDanh={diemDanh}
            choPhepMoi={choPhepMoi}
            moiLai={moiLai}
            thuHoi={thuHoi}
          />
        </>
      )}
      {laThuKy && !choPhepMoi && !cheDoDiemDanh && (
        <p className="text-sm text-slate-600">
          Có thể gửi thư sau khi lịch được xác nhận và trước khi cuộc họp bắt đầu.
        </p>
      )}
      {choPhepMoi && (
        <BieuMauMoiKhach
          formMoi={formMoi}
          guiThuMoi={guiThuMoi}
          dangGui={dangGui}
          danhSach={danhSach}
          O_NHAP={O_NHAP}
          trucTuyen={trucTuyen}
          layThongTin={layThongTin}
          thongTinCuocHop={thongTinCuocHop}
        />
      )}
      {laThuKy && khachNhanTaiLieu.length > 0 && (
        <ChiaSeVoiKhach
          nguoiNhanId={nguoiNhanId}
          dangGui={dangGui}
          setNguoiNhanId={setNguoiNhanId}
          setTepCoSan={setTepCoSan}
          setTepDaChon={setTepDaChon}
          setThongBao={setThongBao}
          setLoiGui={setLoiGui}
          khachNhanTaiLieu={khachNhanTaiLieu}
          nguoiNhan={nguoiNhan}
          chiaSe={chiaSe}
          tepDaChon={tepDaChon}
          layTepCoSan={layTepCoSan}
          tepHienThi={tepHienThi}
          doiQuyenTep={doiQuyenTep}
        />
      )}
      {loiGui && (
        <p role="alert" className="text-sm text-red-700">
          {loiGui}
        </p>
      )}
      {thongBao && (
        <p role="status" className="break-words text-sm text-emerald-800">
          {thongBao}
        </p>
      )}
    </section>
  )
}
