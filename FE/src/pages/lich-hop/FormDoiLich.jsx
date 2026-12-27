import { KhungGio } from './KhungGio.jsx'
import BieuMauDoiLich from './BieuMauDoiLich.jsx'
import DoiChieuLichHop from './DoiChieuLichHop.jsx'
import { canhBaoPhongLich } from '../../lich-hop/lichHopHienThi.js'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import { HopThoaiHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_NUT_PHU } from '../../components/giaoDienPhongHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { doiLichHop } from '../../api/nghiepVuCuocHopApi.js'
import { capNhatLichHop, layPhongHopDeXuat } from '../../api/lichHopApi.js'
import { soPhutGiuaHaiMoc } from '../../utils/thoiGianCuocHop.js'

function mocNhap(ngay) {
  const buGio = ngay.getTimezoneOffset() * 60_000
  return new Date(ngay.getTime() - buGio).toISOString().slice(0, 16)
}

export function FormDoiLich({ lich, loaiHinh, token, onDong, onDaGui, laSuaLich = false }) {
  const [batDau, setBatDau] = useState(() => lich.thoiGianBatDau?.slice(0, 16) ?? '')
  const [ketThuc, setKetThuc] = useState(() => lich.thoiGianKetThuc?.slice(0, 16) ?? '')
  const [phongId, setPhongId] = useState(() =>
    canhBaoPhongLich(lich) ? '' : String(lich.phongHopId ?? ''),
  )
  const phienDongBoPhong = useDongBoDuLieu()
  const [ketQuaPhong, setKetQuaPhong] = useState(null)
  const [daChinhKetThuc, setDaChinhKetThuc] = useState(false)
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [moLich, setMoLich] = useState(false)
  const thoiLuongPhut = soPhutGiuaHaiMoc(lich.thoiGianBatDau, lich.thoiGianKetThuc)
  const coPhong = loaiHinh === 'TRUC_TIEP'
  const [thoiDiemMo] = useState(Date.now)
  const hopLe = Date.parse(batDau) > thoiDiemMo && Date.parse(ketThuc) > Date.parse(batDau)
  const khoa = batDau + '/' + ketThuc
  const dsPhong = ketQuaPhong?.khoa === khoa ? ketQuaPhong.ds : null
  const loiPhong = ketQuaPhong?.khoa === khoa ? ketQuaPhong.loi : null
  const phongChon = dsPhong?.find((phong) => String(phong.phongHopId) === phongId)
  const phongHopLe = phongChon?.trangThai === 'SAN_SANG' && phongChon.trungLich === false

  useEffect(() => {
    if (!coPhong || !hopLe) return
    const controller = new AbortController()
    layPhongHopDeXuat(lich.cuocHopId, token, { batDau, ketThuc }, controller.signal)
      .then((ds) => {
        if (!controller.signal.aborted) setKetQuaPhong({ khoa, ds })
      })
      .catch((error) => {
        if (!controller.signal.aborted) setKetQuaPhong({ khoa, loi: error.message })
      })
    return () => controller.abort()
  }, [coPhong, hopLe, lich.cuocHopId, token, batDau, ketThuc, khoa, phienDongBoPhong])

  function doiBatDau(giaTri) {
    setBatDau(giaTri)
    if (!daChinhKetThuc) {
      const mocMoi = new Date(giaTri)
      setKetThuc(
        thoiLuongPhut > 0 && Number.isFinite(mocMoi.getTime())
          ? mocNhap(new Date(mocMoi.getTime() + thoiLuongPhut * 60_000))
          : '',
      )
    }
  }

  async function gui(event) {
    event.preventDefault()
    if (dangGui) return
    const form = new FormData(event.currentTarget)
    const lyDo = String(form.get('lyDoThayDoi') ?? '').trim()
    const hanPhanHoi = String(form.get('hanPhanHoi') ?? '')
    if (!(Date.parse(batDau) > Date.now()))
      return setLoi('Giờ bắt đầu phải ở sau thời điểm hiện tại.')
    if (!(Date.parse(ketThuc) > Date.parse(batDau)))
      return setLoi('Giờ kết thúc phải sau giờ bắt đầu.')
    if (coPhong && !phongHopLe) return setLoi('Chọn phòng sẵn sàng và còn trống.')
    if (
      !laSuaLich &&
      String(lich.phongHopId ?? '') === phongId &&
      batDau === lich.thoiGianBatDau?.slice(0, 16) &&
      ketThuc === lich.thoiGianKetThuc?.slice(0, 16)
    )
      return setLoi('Đổi giờ hoặc chọn một phòng khác.')
    if (!laSuaLich && !lyDo) return setLoi('Nhập lý do dời lịch.')
    if (
      !laSuaLich &&
      hanPhanHoi &&
      !(
        Date.parse(hanPhanHoi) > Date.now() &&
        Date.parse(hanPhanHoi) <
          Math.min(
            Date.parse(batDau),
            Date.parse(lich.thoiGianBatDau) > Date.now()
              ? Date.parse(lich.thoiGianBatDau)
              : Infinity,
          )
      )
    ) {
      return setLoi('Hạn phản hồi phải sau hiện tại và trước giờ bắt đầu của lịch còn hiệu lực.')
    }
    setLoi('')
    setDangGui(true)
    try {
      const duLieu = {
        thoiGianBatDau: batDau,
        thoiGianKetThuc: ketThuc,
        lyDoThayDoi: lyDo || null,
        phongHopId: coPhong ? Number(phongId) : null,
        ...(!laSuaLich && {
          chiThongBaoThanhVien: form.get('chiThongBaoThanhVien') === 'true',
          hanPhanHoi: hanPhanHoi || null,
        }),
      }
      const lichMoi = laSuaLich
        ? await capNhatLichHop(lich.lichHopId, duLieu, token)
        : await doiLichHop(lich.lichHopId, token, duLieu)
      onDaGui(lichMoi)
    } catch (error) {
      setLoi(error.message)
    } finally {
      setDangGui(false)
    }
  }

  return (
    <HopThoaiHoSo
      tieuDe={laSuaLich ? 'Cập nhật lịch đề xuất' : 'Đổi phòng / dời lịch họp'}
      Icon={CalendarDays}
      onDong={onDong}
      dangLuu={dangGui}
      rong={moLich}
      thaoTac={
        <button
          type="button"
          className={LOP_NUT_PHU}
          aria-expanded={moLich}
          aria-controls="doi-chieu-lich-hop"
          onClick={() => setMoLich((cu) => !cu)}
        >
          <CalendarDays size={16} aria-hidden="true" />
          {moLich ? 'Ẩn lịch đối chiếu' : 'Mở lịch họp'}
        </button>
      }
    >
      <div
        className={
          moLich
            ? 'grid items-start gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(20rem,1fr)]'
            : undefined
        }
      >
        <BieuMauDoiLich
          gui={gui}
          KhungGio={KhungGio}
          lich={lich}
          loaiHinh={loaiHinh}
          laSuaLich={laSuaLich}
          dangGui={dangGui}
          batDau={batDau}
          doiBatDau={doiBatDau}
          ketThuc={ketThuc}
          setDaChinhKetThuc={setDaChinhKetThuc}
          setKetThuc={setKetThuc}
          coPhong={coPhong}
          phongId={phongId}
          dsPhong={dsPhong}
          setPhongId={setPhongId}
          loiPhong={loiPhong}
          hopLe={hopLe}
          phongChon={phongChon}
          loi={loi}
          onDong={onDong}
          phongHopLe={phongHopLe}
        />
        {moLich && (
          <div id="doi-chieu-lich-hop" className="min-w-0">
            <DoiChieuLichHop
              cuocHopId={lich.cuocHopId}
              token={token}
              coPhong={coPhong}
              phongId={phongId}
              batDau={batDau}
              ketThuc={ketThuc}
              phongDangChon={phongChon}
            />
          </div>
        )}
      </div>
    </HopThoaiHoSo>
  )
}
