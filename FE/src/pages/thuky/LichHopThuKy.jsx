import GoiYLich from '../../components/GoiYLich.jsx'
import TepHoSo from '../../components/TepHoSo.jsx'
import { FormDoiLich } from './LichCuaHoSo.jsx'
import { canhBaoPhongLich } from '../../lichhop/lichHopHienThi.js'
import DeXuatGoc from './DeXuatGoc.jsx'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { xemTienDoDoiLich } from '../../api/nghiepVuCuocHopApi.js'
import { useEffect, useRef, useState } from 'react'
import {
  layChiTietLichCalendar,
  huyCuocHop,
  huyLichHop,
  layDanhSachDeXuat,
  layDanhSachLichHop,
  layTaiLieuLanTrinh,
  duongDanTepKeHoach,
  layPhongHopDeXuat,
  taoLichHop,
  xacNhanLichHop,
  xuLyLichKhongDuyet,
} from '../../api/cuocHopApi.js'

import LichCuocHop from '../../lichhop/LichCuocHop.jsx'
import { maNgay } from '../../lichhop/lichHopHienThi.js'
import ThanhVienCuocHopThuKy from './ThanhVienCuocHopThuKy.jsx'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { LOP_NUT_CHINH, LOP_NUT_PHU } from '../../components/giaoDienPhongHop.js'

const LOP_TRUONG = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2'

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
  cuocHopId, loaiHinh, token, ngayChon, khungGio, onDaTao, thongTinDeXuat, thoiLuongDuKienPhut,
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
      const lichMoi = await taoLichHop({
        cuocHopId,
        phongHopId: hopTrucTiep ? Number(duLieuForm.get('phongHopId')) : null,
        thoiGianBatDau,
        thoiGianKetThuc,
      }, token)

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
      <form ref={formLich} onSubmit={xuLyTaoLich} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
        <GoiYLich key={cuocHopId} cuocHopId={cuocHopId} token={token} ngay={gioBatDau?.slice(0,10) || (ngayChon instanceof Date ? maNgay(ngayChon) : ngayMacDinh)} thoiLuong={thoiLuongDuKienPhut}
          onChon={m => { setGioBatDau(m.batDau.slice(0,16)); setGioKetThuc(m.ketThuc.slice(0,16)); setPhongHopId(m.phongHopId ? String(m.phongHopId) : ''); }} />
        {thongTinDeXuat?.khungGioDeXuat?.length > 0 && (
          <div className="space-y-2 rounded-xl border border-blue-100 bg-blue-50 p-3">
            <p className="text-sm font-semibold text-blue-950">Khung giờ người đề xuất gợi ý</p>
            <div className="flex flex-wrap gap-2">
              {thongTinDeXuat.khungGioDeXuat.map((batDau, i) => (
                <button key={`${batDau}/${i}`} type="button" className={LOP_NUT_PHU + ' bg-white'}
                  disabled={dangLuu} onClick={() => dungKhungGioDeXuat(batDau)}>
                  Dùng {dinhDangNgayGio(batDau)}
                </button>
              ))}
            </div>
            {thoiLuongDuKienPhut > 0 && <p className="text-xs text-slate-700">Thời lượng dự kiến {thoiLuongDuKienPhut} phút</p>}
          </div>
        )}
        {ngayChon && <button type="button" onClick={dienNgayVaoForm} disabled={dangLuu}
          className={LOP_NUT_PHU}>Dùng ngày đang chọn trên lịch</button>}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Bắt đầu
            <input name="thoiGianBatDau" type="datetime-local" value={gioBatDau} onChange={(event) => setGioBatDau(event.target.value)} required className={LOP_TRUONG} />
          </label>

          <label className="block text-sm font-medium">
            Kết thúc
            <input name="thoiGianKetThuc" type="datetime-local" value={gioKetThuc} onChange={(event) => setGioKetThuc(event.target.value)} required className={LOP_TRUONG} />
          </label>
        </div>

        {hopTrucTiep && (
          <div className="space-y-3">
            <label className="block text-sm font-medium">
              Phòng họp
              <select name="phongHopId" value={phongHopId} required className={LOP_TRUONG}
                onChange={(event) => setPhongHopId(event.target.value)}
                disabled={!phongHienTai?.length || dangLuu || Boolean(loiPhongHienTai)}>
                <option value="">Chọn phòng họp</option>
                {phongHienTai?.map((phong) => (
                  <option key={phong.phongHopId} value={phong.phongHopId}
                    disabled={phong.trangThai !== 'SAN_SANG' || phong.trungLich === true}>
                    {phong.tenPhongHop} · {TRANG_THAI_PHONG[phong.trangThai] ?? phong.trangThai}
                    {phong.trungLich === true ? ' · Trùng lịch' : phong.trungLich === false ? ' · Còn trống' : ''}
                  </option>
                ))}
              </select>
            </label>
            {loiPhongHienTai ? <p role="alert" className="text-sm text-red-800">{loiPhongHienTai}</p>
              : !phongHienTai ? <p role="status" className="text-sm text-slate-600">Đang tải thông tin phòng…</p>
                : phongHienTai.length === 0 && <p className="text-sm text-slate-600">Chưa có phòng họp.</p>}
            {phongDangChon && (
              <dl className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm sm:grid-cols-2">
                {[
                  ['Tên phòng', phongDangChon.tenPhongHop],
                  ['Vị trí', phongDangChon.viTri],
                  ['Sức chứa', phongDangChon.sucChua == null ? null : `${phongDangChon.sucChua} người`],
                  ['Trạng thái phòng', TRANG_THAI_PHONG[phongDangChon.trangThai] ?? phongDangChon.trangThai],
                  ['Khung giờ đã chọn', phongDangChon.trungLich == null ? 'Chọn giờ bắt đầu và kết thúc để kiểm tra'
                    : phongDangChon.trungLich ? 'Trùng lịch đã xác nhận' : 'Còn trống'],
                  ['Mô tả', phongDangChon.moTa],
                ].map(([nhan, giaTri]) => (
                  <div key={nhan}>
                    <dt className="font-semibold">{nhan}</dt>
                    <dd className="mt-0.5 break-words text-slate-700">{giaTri || 'Chưa có thông tin'}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}

        {loiLuu && <p role="alert" className="text-sm text-red-800">{loiLuu}</p>}
        {thongBao && <p role="status" className="text-sm text-emerald-800">{thongBao}</p>}

        <button
          type="submit"
          disabled={dangLuu || !coKhoangGio || (hopTrucTiep && (!phongHopLe || Boolean(loiPhongHienTai)))}
          className={LOP_NUT_CHINH}
        >
          {dangLuu ? 'Đang lưu…' : 'Lưu lịch đề xuất'}
        </button>
      </form>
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
      .then((lich) => { if (!controller.signal.aborted) setDanhSach(lich) })
      .catch((loi) => { if (!controller.signal.aborted) setLoiTai(loi.message) })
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
        if (!controller.signal.aborted) setDeXuat(duLieu.filter((muc) =>
          (muc.duocLapKeHoach && muc.buocXuLyHienTai === 'LAP_KE_HOACH')
          || (muc.duocToChuc && muc.buocXuLyHienTai === 'THU_KY_TO_CHUC'),
        ))
      })
      .catch((loi) => { if (!controller.signal.aborted) setLoiDeXuat(loi.message) })
    return () => controller.abort()
  }, [token, laThuKy, moForm])

  const cuocHop = deXuat?.find((muc) => String(muc.cuocHopId) === String(cuocHopId))

  function moDeXuat(ngay, gio, gioKetThuc = gio + 1) {
    const mocGio = (gioMoc) => {
      const moc = new Date(ngay.getFullYear(), ngay.getMonth(), ngay.getDate(), 0, Math.round(gioMoc * 60))
      return maNgay(moc) + 'T' + String(moc.getHours()).padStart(2, '0') + ':' + String(moc.getMinutes()).padStart(2, '0')
    }
    setKhungGio({ batDau: mocGio(gio), ketThuc: mocGio(gioKetThuc) })
    setMoForm(true)
  }

  function capNhatLich(lichMoi) {
    setDanhSach((hienTai) => [
      ...(hienTai ?? []).filter((lich) => lich.lichHopId !== lichMoi.lichHopId), lichMoi,
    ])
  }

  return (
    <div className="space-y-5">
      {onQuayLaiHoSo && (
        <button type="button" onClick={onQuayLaiHoSo}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold">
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
        renderChiTiet={(lich) => <ChiTietLich key={lich.lichHopId} lich={lich} token={token} onMoHoSo={onMoHoSo} onDaXuLy={(lichMoi) => {
          capNhatLich(lichMoi)
          layDanhSachLichHop(token).then(setDanhSach).catch((loi) => setLoiTai(loi.message))
        }} />}
      />
      {laThuKy && moForm && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex justify-between gap-2">
            <h3 ref={vungDeXuat} tabIndex={-1} className="scroll-mt-24 font-semibold">Đề xuất lịch họp</h3>
            <button type="button" onClick={() => { setMoForm(false); setKhungGio(null) }} className="text-sm font-semibold">Đóng</button>
          </div>
          {loiDeXuat && <p role="alert" className="text-sm text-red-800">{loiDeXuat}</p>}
          {!deXuat && !loiDeXuat && <p role="status" className="text-sm">Đang tải cuộc họp…</p>}
          {deXuat?.length === 0 && <p className="text-sm">Chưa có cuộc họp ở bước tổ chức.</p>}
          {!!deXuat?.length && (
            <label className="block text-sm font-semibold">Cuộc họp
              <select className={LOP_TRUONG} value={cuocHop ? cuocHopId : ''} onChange={(event) => setCuocHopId(event.target.value)}>
                <option value="">Chọn cuộc họp</option>
                {deXuat.map((muc) => <option key={muc.cuocHopId} value={muc.cuocHopId}>{muc.tieuDe}</option>)}
              </select>
            </label>
          )}
          {cuocHop && <FormDeXuatLich key={cuocHop.cuocHopId + '/' + (khungGio?.batDau ?? '') + '/' + (khungGio?.ketThuc ?? '')} {...cuocHop} token={token} ngayChon={ngayChon} khungGio={khungGio}
            onDaTao={(lich) => { capNhatLich(lich); setNgayChon(new Date(lich.thoiGianBatDau)) }} />}
        </section>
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
    xemTienDoDoiLich(lich.lichHopId, token, controller.signal).then((ketQua) => {
      if (!controller.signal.aborted) { setTienDo(ketQua); setLoiTienDo('') }
    }).catch((error) => {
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
      .then((duLieu) => { if (!controller.signal.aborted) setChiTiet(duLieu) })
      .catch((loi) => { if (!controller.signal.aborted) setLoi(loi.message) })
    return () => controller.abort()
  }, [lichHopId, token, phien])

  useEffect(() => {
    if (yeuCauId == null) return
    const controller = new AbortController()
    layTaiLieuLanTrinh(yeuCauId, token, controller.signal)
      .then((duLieu) => { if (!controller.signal.aborted) setTep(duLieu) })
      .catch((loi) => { if (!controller.signal.aborted) setLoiTep(loi.message) })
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
        if (!window.confirm('Hủy toàn bộ cuộc họp và các lịch liên quan? Người liên quan sẽ nhận thông báo hủy.')) return
        await huyCuocHop(lich.cuocHopId, lyDo.trim(), token)
        setDaHuyCuocHop(true)
        onDaXuLy({ ...lich, trangThai: 'DA_HUY' })
        setThongBao('Đã hủy cuộc họp và tạo thông báo cho người liên quan.')
        return
      }
      if (thaoTac === 'bo-lich') {
        if (!window.confirm(lich.trangThai === 'DA_HUY' ? 'Mở lại kế hoạch để đề xuất lịch mới?' : lich.trangThai === 'DA_XAC_NHAN' ? 'Hủy lịch đã xác nhận? Người liên quan sẽ nhận thông báo và chờ lịch mới. Cuộc họp không bị hủy.' : 'Hủy lịch đề xuất? Người phụ trách sẽ nhận thông báo.')) return
        const ketQua = await huyLichHop(lichHopId, lyDo.trim(), token)
        onDaXuLy(ketQua)
        setThongBao(lich.trangThai === 'DA_HUY' ? 'Đã mở lại kế hoạch.' : 'Đã hủy lịch và tạo thông báo cho người liên quan.')
        return
      }
      const ketQua = thaoTac === 'xac-nhan'
        ? await xacNhanLichHop(lichHopId, token)
        : await xuLyLichKhongDuyet(lichHopId, thaoTac, lyDo.trim(), token)
      onDaXuLy(ketQua)
      setThongBao({ 'xac-nhan': 'Đã xác nhận lịch.', 'tu-choi': lich.laLichDoi ? 'Đã giữ lịch họp cũ.' : 'Đã từ chối lịch.', 'tra-lai': 'Đã trả lại để thư ký đề xuất lịch mới.' }[thaoTac])
    } catch (loi) {
      setLoi(loi.message)
    } finally {
      setDangLuu(false)
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-bold">Chi tiết cuộc họp</h4>
        {chiTiet && onMoHoSo && (
          <button type="button" className={LOP_NUT_PHU} onClick={() => onMoHoSo(lich.cuocHopId)}>
            Mở lịch và kế hoạch
          </button>
        )}
      </div>
      {loi && <p role="alert" className="text-red-800">{loi}</p>}
      {thongBao && <p role="status" className="text-emerald-800">{thongBao}</p>}
      {!chiTiet && !loi && <p role="status">Đang tải chi tiết…</p>}
      {chiTiet && (
        <>
          {canhBaoPhongLich(chiTiet.lich) && <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950">
            {canhBaoPhongLich(chiTiet.lich)}. Cần đổi phòng hoặc dời lịch trước khi tổ chức.
          </p>}
          <dl className="grid gap-3 sm:grid-cols-2">
            {[
              ['Phòng họp', chiTiet.phong?.tenPhongHop || 'Trực tuyến'],
              ['Vị trí', chiTiet.phong?.viTri],
              ['Sức chứa', chiTiet.phong?.sucChua],
              ['Trạng thái phòng', TRANG_THAI_PHONG[chiTiet.phong?.trangThai] ?? chiTiet.phong?.trangThai],
              ['Mô tả phòng', chiTiet.phong?.moTa],
              ['Mục tiêu', chiTiet.mucTieu],
              ['Nội dung kế hoạch', chiTiet.noiDungDuKien],
              ['Ghi chú trình', chiTiet.ghiChuTrinh],
              ['Lý do xử lý lịch', lich.lyDoThayDoi],
            ].filter(([, giaTri]) => giaTri != null && giaTri !== '').map(([nhan, giaTri]) => (
              <div key={nhan}><dt className="font-semibold">{nhan}</dt><dd className="whitespace-pre-wrap break-words">{giaTri}</dd></div>
            ))}
          </dl>
          {yeuCauId != null && (
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <p className="font-semibold">Tài liệu đã trình</p>
              {loiTep ? <p role="alert" className="text-red-800">{loiTep}</p> : tep === null ? <p role="status">Đang tải tài liệu…</p> : !tep.length && <p>Không có tệp gửi kèm.</p>}
              <ul className="space-y-2">{tep?.map((muc) => (
                <li key={muc.taiLieuId}>
                  <TepHoSo token={token} ten={muc.tenFileGoc || muc.tenTaiLieu} dinhDang={muc.dinhDangFile}
                    tomTat={<span className="break-words font-semibold">{muc.tenFileGoc || muc.tenTaiLieu}</span>}
                    duongDan={duongDanTepKeHoach({ yeuCauId }, muc.taiLieuId, 'tai-xuong')} />
                </li>
              ))}</ul>
            </div>
          )}
          {(chiTiet.duocSuaLich || chiTiet.duocDoiLich || chiTiet.duocHuyLich) && (
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <div className="flex flex-wrap gap-2">
                {chiTiet.duocSuaLich && (
                  <button type="button" className={LOP_NUT_CHINH} onClick={() => setFormSua('sua')}>{lich.trangThai === 'DA_HUY' ? 'Đề xuất lịch mới' : 'Sửa lịch đề xuất'}</button>
                )}
                {chiTiet.duocDoiLich && (
                  <button type="button" className={LOP_NUT_CHINH} onClick={() => setFormSua('doi')}>Đổi phòng / dời lịch</button>
                )}
                {chiTiet.duocHuyLich && (
                  <button type="button" className={LOP_NUT_PHU}
                    onClick={() => setFormSua((hienTai) => hienTai === 'bo' ? null : 'bo')}>{lich.trangThai === 'DA_HUY' ? 'Mở lại kế hoạch' : 'Hủy lịch'}</button>
                )}
              </div>
              {formSua === 'bo' && (
                <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); xuLy('bo-lich') }}>
                  {lich.trangThai !== 'DA_HUY' && <p className="em-cancelled-notice">Thông báo sẽ được tạo cho {lich.trangThai === 'DA_XAC_NHAN' ? 'người được mời còn hiệu lực, người tổ chức và người phụ trách. Cuộc họp vẫn còn và cần lịch mới.' : 'người phụ trách lịch đề xuất.'}</p>}
                  <label className="block font-medium">Lý do hủy lịch
                    <textarea className={LOP_TRUONG} value={lyDo} onChange={(event) => setLyDo(event.target.value)}
                      rows={2} maxLength={500} required />
                  </label>
                  <button type="submit" className={LOP_NUT_PHU} disabled={dangLuu}>Xác nhận bỏ lịch</button>
                </form>
              )}
              {(formSua === 'sua' || formSua === 'doi') && (
                <FormDoiLich lich={lich} token={token} loaiHinh={chiTiet.loaiHinh ?? (lich.phongHopId ? 'TRUC_TIEP' : 'TRUC_TUYEN')}
                  laSuaLich={formSua === 'sua'} onDong={() => setFormSua(null)} onDaGui={(ketQua) => {
                    setFormSua(null)
                    setThongBao(formSua === 'sua' ? 'Đã lưu lịch. Mở Lịch và kế hoạch để trình lại.'
                      : 'Đã gửi đề xuất dời lịch.')
                    onDaXuLy(ketQua)
                  }} />
              )}
            </div>
          )}
          <details className="border-t border-slate-100 pt-3">
            <summary className="cursor-pointer font-semibold">Đối chiếu đề xuất gốc</summary>
            <DeXuatGoc key={lich.cuocHopId} cuocHopId={lich.cuocHopId} token={token} />
          </details>
          {loiTienDo && <p role="alert" className="text-rose-800">{loiTienDo}</p>}
          {tienDo && lich.trangThai === 'DE_XUAT' && !daHuyCuocHop && (
            <p className="rounded-lg bg-blue-50 p-3">Đồng ý {tienDo.dongY}/{tienDo.tong} · Không đồng ý {tienDo.tuChoi} · Chưa trả lời {tienDo.tong - tienDo.dongY - tienDo.tuChoi}
              {tienDo.tong > 0 && !tienDo.duocChot && ' · Chưa đủ điều kiện chốt lịch mới.'}</p>
          )}
          {!daHuyCuocHop && (chiTiet.duocXacNhan || (lich.laLichDoi && (chiTiet.duocHuyCuocHop || chiTiet.duocGiuLichCu || chiTiet.duocDeXuatLaiDoiLich))) && lich.trangThai === 'DE_XUAT' && (
            <div className="space-y-3 border-t border-slate-100 pt-3">
              <label className="block font-semibold">Lý do xử lý
                <textarea className={LOP_TRUONG} rows={2} maxLength={500} value={lyDo} onChange={(event) => setLyDo(event.target.value)} />
              </label>
              <div className="flex flex-wrap gap-2">
                {(lich.laLichDoi
                  ? [...(chiTiet.duocXacNhan ? [['xac-nhan', 'Chốt lịch mới']] : []),
                    ...(chiTiet.duocGiuLichCu ? [['tu-choi', 'Giữ lịch cũ']] : []),
                    ...(chiTiet.duocDeXuatLaiDoiLich ? [['tra-lai', 'Yêu cầu đề xuất lại']] : []),
                    ...(chiTiet.duocHuyCuocHop ? [['huy-cuoc-hop', 'Hủy cuộc họp']] : [])]
                  : [['xac-nhan', 'Xác nhận lịch'], ['tu-choi', 'Từ chối lịch'], ['tra-lai', 'Trả lại để chỉnh lịch']]
                ).map(([ma, ten]) => (
                  <button key={ma} type="button" disabled={dangLuu || (ma === 'xac-nhan' && (Boolean(canhBaoPhongLich(chiTiet.lich))
                    || (lich.laLichDoi && tienDo?.duocChot !== true)))} onClick={() => xuLy(ma)}
                    className={`rounded-lg border px-3 py-2 font-semibold disabled:opacity-60 ${ma === 'xac-nhan' ? 'bg-emerald-800 text-white' : 'border-slate-200'}`}>{ten}</button>
                ))}
              </div>
            </div>
          )}
          {chiTiet.duocXemThanhVien && <ThanhVienCuocHopThuKy cuocHopId={lich.cuocHopId} token={token} choPhepMoi={false} />}
        </>
      )}
    </section>
  )
}
