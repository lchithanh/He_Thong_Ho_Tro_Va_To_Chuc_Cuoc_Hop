import { LOP_TRUONG_BIEU_MAU as LOP_TRUONG } from '../../components/giao-dien/quyChuanGiaoDien.js'
import BieuMauDeXuatLich from './BieuMauDeXuatLich.jsx'
import KhungDeXuatLich from './KhungDeXuatLich.jsx'
import NoiDungChiTietLich from './NoiDungChiTietLich.jsx'

import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { xemTienDoDoiLich } from '../../api/nghiepVuCuocHopApi.js'
import { useEffect, useRef, useState } from 'react'
import {
  layChiTietLichCalendar,
  huyLichHop,
  layDanhSachLichHop,
  layPhongHopDeXuat,
  taoLichHop,
  xacNhanLichHop,
  xuLyLichKhongDuyet,
} from '../../api/lichHopApi.js'
import { huyCuocHop } from '../../api/huyCuocHopApi.js'
import { layDanhSachDeXuat } from '../../api/deXuatApi.js'
import { layTaiLieuLanTrinh } from '../../api/taiLieuKeHoachApi.js'

import LichCuocHop from '../../lich-hop/LichCuocHop.jsx'
import { maNgay } from '../../lich-hop/lichHopHienThi.js'

const TRANG_THAI_PHONG = {
  SAN_SANG: 'Sẵn sàng',
  BAO_TRI: 'Bảo trì',
  NGUNG_SU_DUNG: 'Ngừng sử dụng',
  BAN: 'Bận',
}

function mocNhapLich(ngay) {
  const gio = String(ngay.getHours()).padStart(2, '0')
  const phut = String(ngay.getMinutes()).padStart(2, '0')
  return `${maNgay(ngay)}T${gio}:${phut}`
}

export function FormDeXuatLich({
  cuocHopId,
  loaiHinh,
  token,
  ngayChon,
  khungGio,
  onDaTao,
  thongTinDeXuat,
  thoiLuongDuKienPhut,
}) {
  const [ngayMacDinh] = useState(() => maNgay(new Date()))
  const [loiLuu, setLoiLuu] = useState('')
  const [thongBao, setThongBao] = useState('')
  const [dangLuu, setDangLuu] = useState(false)

  const formLich = useRef(null)
  const hopTrucTiep = loaiHinh === 'TRUC_TIEP'
  const [gioBatDau, setGioBatDau] = useState(khungGio?.batDau ?? '')
  const [gioKetThuc, setGioKetThuc] = useState(khungGio?.ketThuc ?? '')
  const [danhSachPhong, setDanhSachPhong] = useState(null)
  const [loiPhong, setLoiPhong] = useState(null)
  const [phongHopId, setPhongHopId] = useState('')
  const coKhoangGio = Boolean(gioBatDau && gioKetThuc && gioKetThuc > gioBatDau)
  const mocBatDau = coKhoangGio ? gioBatDau : ''
  const mocKetThuc = coKhoangGio ? gioKetThuc : ''
  const khoaGio = mocBatDau + '/' + mocKetThuc
  const phongHienTai = danhSachPhong?.khoaGio === khoaGio ? danhSachPhong.duLieu : null
  const phongDangChon = phongHienTai?.find((phong) => String(phong.phongHopId) === phongHopId)
  const phongHopLe = phongDangChon?.trangThai === 'SAN_SANG' && phongDangChon.trungLich === false
  const loiPhongHienTai = loiPhong?.khoaGio === khoaGio ? loiPhong.message : ''

  useEffect(() => {
    if (!hopTrucTiep) return
    const controller = new AbortController()
    const khoangGio = mocBatDau ? { batDau: mocBatDau, ketThuc: mocKetThuc } : null
    layPhongHopDeXuat(cuocHopId, token, khoangGio, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhSachPhong({ khoaGio, duLieu })
        setLoiPhong(null)
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiPhong({ khoaGio, message: loi.message })
      })
    return () => controller.abort()
  }, [cuocHopId, token, hopTrucTiep, mocBatDau, mocKetThuc, khoaGio])

  function dienNgayVaoForm() {
    const batDau = formLich.current.elements.namedItem('thoiGianBatDau')
    const ketThuc = formLich.current.elements.namedItem('thoiGianKetThuc')
    const ngay = maNgay(ngayChon)
    setGioBatDau(ngay + 'T' + (batDau.value.slice(11) || '08:00'))
    setGioKetThuc(ngay + 'T' + (ketThuc.value.slice(11) || '09:00'))
    batDau.focus()
  }

  function dungKhungGioDeXuat(batDau) {
    const ngay = new Date(batDau)
    if (!Number.isFinite(ngay.getTime())) return
    const phut = Number(thoiLuongDuKienPhut)
    setGioBatDau(mocNhapLich(ngay))
    setGioKetThuc(phut > 0 ? mocNhapLich(new Date(ngay.getTime() + phut * 60_000)) : '')
    setLoiLuu('')
    setThongBao('')
    formLich.current.elements.namedItem(phut > 0 ? 'thoiGianBatDau' : 'thoiGianKetThuc').focus()
  }

  async function xuLyTaoLich(event) {
    event.preventDefault()
    if (dangLuu) return

    const form = event.currentTarget
    const duLieuForm = new FormData(form)
    const thoiGianBatDau = duLieuForm.get('thoiGianBatDau')
    const thoiGianKetThuc = duLieuForm.get('thoiGianKetThuc')

    setLoiLuu('')
    setThongBao('')

    if (thoiGianKetThuc <= thoiGianBatDau) {
      setLoiLuu('Giờ kết thúc phải sau giờ bắt đầu.')
      return
    }

    if (hopTrucTiep && (!phongHopLe || loiPhongHienTai)) {
      setLoiLuu('Chọn phòng sẵn sàng và còn trống trong khung giờ họp.')
      return
    }

    setDangLuu(true)

    try {
      const lichMoi = await taoLichHop(
        {
          cuocHopId,
          phongHopId: hopTrucTiep ? Number(duLieuForm.get('phongHopId')) : null,
          thoiGianBatDau,
          thoiGianKetThuc,
        },
        token,
      )

      onDaTao(lichMoi)
      form.reset()
      setGioBatDau('')
      setGioKetThuc('')
      setPhongHopId('')
      setThongBao('Đã tạo lịch đề xuất.')
    } catch (loi) {
      setLoiLuu(loi.message)
    } finally {
      setDangLuu(false)
    }
  }

  return (
    <BieuMauDeXuatLich
      formLich={formLich}
      xuLyTaoLich={xuLyTaoLich}
      cuocHopId={cuocHopId}
      token={token}
      gioBatDau={gioBatDau}
      ngayChon={ngayChon}
      ngayMacDinh={ngayMacDinh}
      thoiLuongDuKienPhut={thoiLuongDuKienPhut}
      setGioBatDau={setGioBatDau}
      setGioKetThuc={setGioKetThuc}
      setPhongHopId={setPhongHopId}
      thongTinDeXuat={thongTinDeXuat}
      dangLuu={dangLuu}
      dungKhungGioDeXuat={dungKhungGioDeXuat}
      dienNgayVaoForm={dienNgayVaoForm}
      LOP_TRUONG={LOP_TRUONG}
      gioKetThuc={gioKetThuc}
      hopTrucTiep={hopTrucTiep}
      phongHopId={phongHopId}
      phongHienTai={phongHienTai}
      loiPhongHienTai={loiPhongHienTai}
      TRANG_THAI_PHONG={TRANG_THAI_PHONG}
      phongDangChon={phongDangChon}
      loiLuu={loiLuu}
      thongBao={thongBao}
      coKhoangGio={coKhoangGio}
      phongHopLe={phongHopLe}
    />
  )
}

export function LichHopCaNhan({ token, nguoiDung, cuocHopLapLich, onQuayLaiHoSo, onMoHoSo }) {
  const phien = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [ngayChon, setNgayChon] = useState(() => new Date())
  const [khoangNgay, setKhoangNgay] = useState({})

  useEffect(() => {
    const controller = new AbortController()
    layDanhSachLichHop(token, controller.signal)
      .then((lich) => {
        if (!controller.signal.aborted) setDanhSach(lich)
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiTai(loi.message)
      })
    return () => controller.abort()
  }, [token, phien])

  const [khungGio, setKhungGio] = useState(null)
  const [moForm, setMoForm] = useState(Boolean(cuocHopLapLich))
  const [deXuat, setDeXuat] = useState(null)
  const [loiDeXuat, setLoiDeXuat] = useState('')
  const [cuocHopId, setCuocHopId] = useState(cuocHopLapLich ?? '')
  const laThuKy = ['THU_KY', 'CAN_BO'].includes(nguoiDung?.maVaiTro)
  const vungDeXuat = useRef(null)

  useEffect(() => {
    if (moForm) vungDeXuat.current?.focus()
  }, [moForm, khungGio])

  useEffect(() => {
    if (!laThuKy || !moForm) return
    const controller = new AbortController()
    layDanhSachDeXuat(token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted)
          setDeXuat(
            duLieu.filter(
              (muc) =>
                (muc.duocLapKeHoach && muc.buocXuLyHienTai === 'LAP_KE_HOACH') ||
                (muc.duocToChuc && muc.buocXuLyHienTai === 'THU_KY_TO_CHUC'),
            ),
          )
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiDeXuat(loi.message)
      })
    return () => controller.abort()
  }, [token, laThuKy, moForm])

  const cuocHop = deXuat?.find((muc) => String(muc.cuocHopId) === String(cuocHopId))

  function moDeXuat(ngay, gio, gioKetThuc = gio + 1) {
    const mocGio = (gioMoc) => {
      const moc = new Date(
        ngay.getFullYear(),
        ngay.getMonth(),
        ngay.getDate(),
        0,
        Math.round(gioMoc * 60),
      )
      return (
        maNgay(moc) +
        'T' +
        String(moc.getHours()).padStart(2, '0') +
        ':' +
        String(moc.getMinutes()).padStart(2, '0')
      )
    }
    setKhungGio({ batDau: mocGio(gio), ketThuc: mocGio(gioKetThuc) })
    setMoForm(true)
  }

  function capNhatLich(lichMoi) {
    setDanhSach((hienTai) => [
      ...(hienTai ?? []).filter((lich) => lich.lichHopId !== lichMoi.lichHopId),
      lichMoi,
    ])
  }

  return (
    <div className="space-y-5">
      {onQuayLaiHoSo && (
        <button
          type="button"
          onClick={onQuayLaiHoSo}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
        >
          Quay lại Lịch và kế hoạch
        </button>
      )}
      <LichCuocHop
        danhSach={danhSach}
        khoangNgay={khoangNgay}
        onKhoangNgay={(moc) => {
          setKhoangNgay(moc)
          const ngay = moc.tuNgay || moc.denNgay
          if (ngay) setNgayChon(new Date(ngay + 'T00:00:00'))
        }}
        loiTai={loiTai}
        ngayChon={ngayChon}
        onChonNgay={setNgayChon}
        onMoDeXuat={laThuKy ? moDeXuat : undefined}
        renderChiTiet={(lich) => (
          <ChiTietLich
            key={lich.lichHopId}
            lich={lich}
            token={token}
            onMoHoSo={onMoHoSo}
            onDaXuLy={(lichMoi) => {
              capNhatLich(lichMoi)
              layDanhSachLichHop(token)
                .then(setDanhSach)
                .catch((loi) => setLoiTai(loi.message))
            }}
          />
        )}
      />
      {laThuKy && moForm && (
        <KhungDeXuatLich
          vungDeXuat={vungDeXuat}
          setMoForm={setMoForm}
          setKhungGio={setKhungGio}
          loiDeXuat={loiDeXuat}
          deXuat={deXuat}
          LOP_TRUONG={LOP_TRUONG}
          cuocHop={cuocHop}
          cuocHopId={cuocHopId}
          setCuocHopId={setCuocHopId}
          FormDeXuatLich={FormDeXuatLich}
          khungGio={khungGio}
          token={token}
          ngayChon={ngayChon}
          capNhatLich={capNhatLich}
          setNgayChon={setNgayChon}
        />
      )}
    </div>
  )
}

export function ChiTietLich({ lich, token, onDaXuLy, onMoHoSo }) {
  const lichHopId = lich.lichHopId
  const phien = useDongBoDuLieu()
  const [tienDo, setTienDo] = useState(null)
  const [loiTienDo, setLoiTienDo] = useState('')
  useEffect(() => {
    if (!lich.laLichDoi || lich.trangThai !== 'DE_XUAT') return
    const controller = new AbortController()
    xemTienDoDoiLich(lich.lichHopId, token, controller.signal)
      .then((ketQua) => {
        if (!controller.signal.aborted) {
          setTienDo(ketQua)
          setLoiTienDo('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted && error.status !== 403) setLoiTienDo(error.message)
      })
    return () => controller.abort()
  }, [lich.laLichDoi, lich.trangThai, lich.lichHopId, token, phien])
  const [formSua, setFormSua] = useState(null)
  const [daHuyCuocHop, setDaHuyCuocHop] = useState(false)
  const [chiTiet, setChiTiet] = useState(null)
  const [tep, setTep] = useState(null)
  const [loiTep, setLoiTep] = useState('')
  const [loi, setLoi] = useState('')
  const [dangLuu, setDangLuu] = useState(false)
  const [lyDo, setLyDo] = useState('')
  const [thongBao, setThongBao] = useState('')
  const yeuCauId = chiTiet?.yeuCauPheDuyetId

  useEffect(() => {
    const controller = new AbortController()
    layChiTietLichCalendar(lichHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) setChiTiet(duLieu)
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoi(loi.message)
      })
    return () => controller.abort()
  }, [lichHopId, token, phien])

  useEffect(() => {
    if (yeuCauId == null) return
    const controller = new AbortController()
    layTaiLieuLanTrinh(yeuCauId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) setTep(duLieu)
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiTep(loi.message)
      })
    return () => controller.abort()
  }, [yeuCauId, token])

  async function xuLy(thaoTac) {
    if (dangLuu) return
    setLoi('')
    if (thaoTac !== 'xac-nhan' && !lyDo.trim()) {
      setLoi('Nhập lý do cho quyết định xử lý lịch.')
      return
    }
    setDangLuu(true)
    try {
      if (thaoTac === 'huy-cuoc-hop') {
        if (
          !window.confirm(
            'Hủy toàn bộ cuộc họp và các lịch liên quan? Người liên quan sẽ nhận thông báo hủy.',
          )
        )
          return
        await huyCuocHop(lich.cuocHopId, lyDo.trim(), token)
        setDaHuyCuocHop(true)
        onDaXuLy({ ...lich, trangThai: 'DA_HUY' })
        setThongBao('Đã hủy cuộc họp và tạo thông báo cho người liên quan.')
        return
      }
      if (thaoTac === 'bo-lich') {
        if (
          !window.confirm(
            lich.trangThai === 'DA_HUY'
              ? 'Mở lại kế hoạch để đề xuất lịch mới?'
              : lich.trangThai === 'DA_XAC_NHAN'
                ? 'Hủy lịch đã xác nhận? Người liên quan sẽ nhận thông báo và chờ lịch mới. Cuộc họp không bị hủy.'
                : 'Hủy lịch đề xuất? Người phụ trách sẽ nhận thông báo.',
          )
        )
          return
        const ketQua = await huyLichHop(lichHopId, lyDo.trim(), token)
        onDaXuLy(ketQua)
        setThongBao(
          lich.trangThai === 'DA_HUY'
            ? 'Đã mở lại kế hoạch.'
            : 'Đã hủy lịch và tạo thông báo cho người liên quan.',
        )
        return
      }
      const ketQua =
        thaoTac === 'xac-nhan'
          ? await xacNhanLichHop(lichHopId, token)
          : await xuLyLichKhongDuyet(lichHopId, thaoTac, lyDo.trim(), token)
      onDaXuLy(ketQua)
      setThongBao(
        {
          'xac-nhan': 'Đã xác nhận lịch.',
          'tu-choi': lich.laLichDoi ? 'Đã giữ lịch họp cũ.' : 'Đã từ chối lịch.',
          'tra-lai': 'Đã trả lại để thư ký đề xuất lịch mới.',
        }[thaoTac],
      )
    } catch (loi) {
      setLoi(loi.message)
    } finally {
      setDangLuu(false)
    }
  }

  return (
    <NoiDungChiTietLich
      chiTiet={chiTiet}
      onMoHoSo={onMoHoSo}
      lich={lich}
      loi={loi}
      thongBao={thongBao}
      TRANG_THAI_PHONG={TRANG_THAI_PHONG}
      yeuCauId={yeuCauId}
      loiTep={loiTep}
      tep={tep}
      token={token}
      setFormSua={setFormSua}
      formSua={formSua}
      xuLy={xuLy}
      LOP_TRUONG={LOP_TRUONG}
      lyDo={lyDo}
      setLyDo={setLyDo}
      dangLuu={dangLuu}
      setThongBao={setThongBao}
      onDaXuLy={onDaXuLy}
      loiTienDo={loiTienDo}
      tienDo={tienDo}
      daHuyCuocHop={daHuyCuocHop}
    />
  )
}
