import DoiChieuLichHop from './DoiChieuLichHop.jsx'
import { canhBaoPhongLich } from '../../lichhop/lichHopHienThi.js'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import { HopThoaiHoSo, NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU, LOP_NOI, LOP_NUT_CHINH, LOP_NUT_PHU, LOP_NUT_XOA, LOP_THE, LOP_TRUONG } from '../../components/giaoDienPhongHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { doiLichHop, guiLaiEmailDoiLich, layEmailDoiLich, xemTienDoDoiLich } from '../../api/nghiepVuCuocHopApi.js'
import {
  capNhatLichHop, huyCuocHop, layChiTietLichCalendar, layLichTheoCuocHop, layPhongHopDeXuat,
  trinhLaiLichSauHuy, xacNhanLichHop, xuLyLichKhongDuyet,
} from '../../api/cuocHopApi.js'
import { dinhDangNgayGio, soPhutGiuaHaiMoc } from '../../utils/thoiGianCuocHop.js'

const TEN_TRANG_THAI = {
  DA_XAC_NHAN: 'Đã xác nhận',
  DE_XUAT: 'Đang đề xuất',
  TU_CHOI: 'Đã từ chối',
  DA_HUY: 'Đã hủy',
  THAY_THE: 'Đã thay thế',
}

function dinhDangThoiGian(thoiGian) {
  return thoiGian ? new Date(thoiGian).toLocaleString('vi-VN') : 'Chưa có thông tin'
}

function DanhSachLich({ lich, loaiHinh, onTrinhLai, dangTrinh, thoiDiemTai }) {
  return (
    <ul className="divide-y divide-slate-100">
      {lich.map((muc) => (
        <li key={muc.lichHopId} className="space-y-1.5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <strong>{muc.laLichDoi && muc.trangThai === 'DE_XUAT' ? 'Chờ xác nhận dời lịch' : TEN_TRANG_THAI[muc.trangThai] || muc.trangThai}</strong>
            {canhBaoPhongLich(muc) && <NhanHoSo mau="do">{canhBaoPhongLich(muc)}</NhanHoSo>}
            {onTrinhLai && !muc.laLichDoi && muc.trangThai === 'DE_XUAT' && Date.parse(muc.thoiGianBatDau) > thoiDiemTai && (
              <button type="button" disabled={dangTrinh != null}
                className="rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                onClick={() => onTrinhLai(muc.lichHopId)}>
                {dangTrinh === muc.lichHopId ? 'Đang trình…' : 'Trình duyệt lại lịch'}
              </button>
            )}
          </div>
          <dl className="grid gap-x-3 gap-y-1.5 sm:grid-cols-2">
            {[
              ['Bắt đầu', dinhDangThoiGian(muc.thoiGianBatDau)],
              ['Kết thúc', dinhDangThoiGian(muc.thoiGianKetThuc)],
              ['Địa điểm', muc.tenPhongHop || (loaiHinh === 'TRUC_TUYEN' ? 'Trực tuyến' : 'Chưa có thông tin phòng')],
              ['Người đề xuất lịch', muc.tenNguoiDeXuat],
              ['Người xác nhận lịch', muc.tenNguoiXacNhan],
              ['Thời điểm xác nhận', muc.thoiGianXacNhan && dinhDangThoiGian(muc.thoiGianXacNhan)],
              ['Lý do thay đổi', muc.lyDoThayDoi],
            ].filter(([, giaTri]) => giaTri).map(([nhan, giaTri]) => (
              <div key={nhan} className="min-w-0">
                <dt className="text-xs text-slate-500">{nhan}</dt>
                <dd className="whitespace-pre-wrap break-words">{giaTri}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  )
}

export default function LichCuaHoSo({
  cuocHopId, loaiHinh, token, lichHopIdKeHoachDaDuyet, coQuyenTrinhLai, onDaTrinhLai, onTrangThaiDoiLich,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [duLieuLich, setDuLieuLich] = useState(null)
  const lich = duLieuLich?.danhSach
  const [lanTai, setLanTai] = useState(0)
  const [loi, setLoi] = useState('')
  const [moFormDoiLich, setMoFormDoiLich] = useState(false)
  const [thongBaoDoiLich, setThongBaoDoiLich] = useState('')
  const [dangTrinh, setDangTrinh] = useState(null)
  const [loiTrinh, setLoiTrinh] = useState('')
  const [lyDoTrinhLai, setLyDoTrinhLai] = useState('')

  async function trinhLai(lichHopId) {
    if (dangTrinh != null) return
    const lyDo = lyDoTrinhLai.trim()
    if (!lyDo) {
      setLoiTrinh('Nhập lý do chọn lịch thay thế trước khi trình.')
      return
    }
    setDangTrinh(lichHopId)
    setLoiTrinh('')
    try {
      const ketQua = await trinhLaiLichSauHuy(cuocHopId, lichHopId, token, lyDo)
      setLyDoTrinhLai('')
      onDaTrinhLai?.(ketQua)
    } catch (error) {
      setLoiTrinh(error.message)
    } finally {
      setDangTrinh(null)
    }
  }
  useEffect(() => {
    const controller = new AbortController()
    layLichTheoCuocHop(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setDuLieuLich({ danhSach: duLieu, thoiDiemTai: Date.now() })
          onTrangThaiDoiLich?.(duLieu.some((muc) => muc.laLichDoi && muc.trangThai === 'DE_XUAT'))
          setLoi('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoi(error.status === 403 ? 'Bạn không có quyền xem lịch của cuộc họp này.' : error.message)
          onTrangThaiDoiLich?.(null)
        }
      })
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo, lanTai, onTrangThaiDoiLich])

  const hienTai = lich?.filter((muc) => ['DA_XAC_NHAN', 'DE_XUAT'].includes(muc.trangThai))
  const choXacNhanLich = !loi && hienTai?.some(
    (muc) => muc.lichHopId === lichHopIdKeHoachDaDuyet && muc.trangThai === 'DE_XUAT',
  )

  const lichDaXacNhan = hienTai?.find((muc) => muc.trangThai === 'DA_XAC_NHAN')
  const lichDangDoi = hienTai?.find((muc) => muc.laLichDoi && muc.trangThai === 'DE_XUAT')
  const lichSu = lich?.filter((muc) => !hienTai.includes(muc))
  const hienNutTrinhLai = !loi && coQuyenTrinhLai && !hienTai?.some((muc) => muc.trangThai === 'DA_XAC_NHAN')
    && lichSu?.some((muc) => (muc.lichHopId === lichHopIdKeHoachDaDuyet || muc.laLichDoi)
      && muc.thoiGianXacNhan && muc.trangThai === 'DA_HUY')
  const lichCu = hienTai?.find((muc) => muc.lichHopId === lichDangDoi?.lichThayTheId) ?? lichDaXacNhan
  const lichConLai = lichDangDoi
    ? hienTai.filter((muc) => muc !== lichDangDoi && muc !== lichCu)
    : hienTai

  function nhanLichMoi(lichMoi) {
    setMoFormDoiLich(false)
    setDuLieuLich((hienTai) => hienTai && ({
      ...hienTai,
      danhSach: [lichMoi, ...hienTai.danhSach.filter((muc) => muc.lichHopId !== lichMoi.lichHopId)],
    }))
    onTrangThaiDoiLich?.(true)
    setThongBaoDoiLich('Đã gửi đề xuất đổi lịch để lấy phản hồi.')
    setLanTai((lan) => lan + 1)
  }

  return (
    <section className={LOP_THE + ' space-y-3 text-sm'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold">Lịch họp</h2>
          {choXacNhanLich && <NhanHoSo mau="vang">Hồ sơ cũ chờ xác nhận lịch</NhanHoSo>}
        </div>
        {!loi && coQuyenTrinhLai && lichDaXacNhan && !lichDangDoi && (
          <button type="button" className={LOP_NUT_CHINH} onClick={() => {
            setThongBaoDoiLich('')
            setMoFormDoiLich(true)
          }}>
            <CalendarDays size={16} aria-hidden="true" /> {canhBaoPhongLich(lichDaXacNhan) ? 'Đổi phòng / dời lịch' : 'Dời lịch'}
          </button>
        )}
      </div>
      {loi ? <p role="alert" className="text-red-800 phong-toi:text-phong-do">{loi}</p>
        : !duLieuLich ? <p role="status">Đang tải lịch…</p>
          : hienTai.length === 0 && <p className={LOP_CHU_PHU}>Chưa có lịch hiện hành.</p>}
      {canhBaoPhongLich(lichDaXacNhan) && <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950">
        {canhBaoPhongLich(lichDaXacNhan)}. Không thể bắt đầu tại phòng này. Nếu giờ họp còn hiệu lực, thư ký có thể giữ nguyên giờ và chọn phòng khác.
      </p>}
      {loiTrinh && <p role="alert" className="text-red-800 phong-toi:text-phong-do">{loiTrinh}</p>}
      {thongBaoDoiLich && <p role="status" className={LOP_CHU_PHU}>{thongBaoDoiLich}</p>}
      {moFormDoiLich && !loi && coQuyenTrinhLai && lichDaXacNhan && !lichDangDoi && (
        <FormDoiLich key={lichDaXacNhan.lichHopId} lich={lichDaXacNhan} loaiHinh={loaiHinh} token={token}
          onDong={() => setMoFormDoiLich(false)} onDaGui={nhanLichMoi} />
      )}
      {lichDangDoi && !loi && (
        <ChoPhanHoiLich key={lichDangDoi.lichHopId} lich={lichDangDoi} lichCu={lichCu} loaiHinh={loaiHinh} quanLyEmail={coQuyenTrinhLai}
          token={token} phienDongBo={phienDongBo} onDaXuLy={(thongBao) => {
            setThongBaoDoiLich(thongBao)
            setLanTai((lan) => lan + 1)
          }} />
      )}
      {hienNutTrinhLai && (
        <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <p className="text-amber-950">Lịch đã duyệt bị hủy. Lần trình mới sẽ dùng tài liệu của kế hoạch đã duyệt.</p>
          <label className="block font-medium text-slate-800">
            Lý do đề xuất lịch thay thế
            <textarea value={lyDoTrinhLai} onChange={(event) => setLyDoTrinhLai(event.target.value)}
              disabled={dangTrinh != null} rows={2}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
          </label>
        </div>
      )}
      {lichConLai?.length > 0 && <DanhSachLich lich={lichConLai} loaiHinh={loaiHinh}
        onTrinhLai={hienNutTrinhLai ? trinhLai : undefined} dangTrinh={dangTrinh}
        thoiDiemTai={duLieuLich.thoiDiemTai} />}
      {lichSu?.length > 0 && (
        <details className="border-t border-slate-100 pt-2">
          <summary className="cursor-pointer font-medium text-slate-700">Lịch sử thay đổi lịch ({lichSu.length})</summary>
          <DanhSachLich lich={lichSu} loaiHinh={loaiHinh} />
        </details>
      )}
    </section>
  )
}

function KhungGio({ nhan, lich, loaiHinh }) {
  return (
    <div className={LOP_NOI}>
      <p className="text-xs font-semibold">{nhan}</p>
      {lich ? (
        <>
          <p className="mt-1 font-semibold">
            {dinhDangNgayGio(lich.thoiGianBatDau)} – {dinhDangNgayGio(lich.thoiGianKetThuc)}
          </p>
          <p className={LOP_CHU_PHU}>{lich.tenPhongHop || (loaiHinh === 'TRUC_TUYEN' ? 'Trực tuyến' : 'Chưa có thông tin phòng')}</p>
          {canhBaoPhongLich(lich) && <NhanHoSo mau="do">{canhBaoPhongLich(lich)}</NhanHoSo>}
        </>
      ) : <p className={LOP_CHU_PHU}>Chưa có thông tin lịch.</p>}
    </div>
  )
}

function mocNhap(ngay) {
  const buGio = ngay.getTimezoneOffset() * 60_000
  return new Date(ngay.getTime() - buGio).toISOString().slice(0, 16)
}

export function FormDoiLich({ lich, loaiHinh, token, onDong, onDaGui, laSuaLich = false }) {
  const [batDau, setBatDau] = useState(() => lich.thoiGianBatDau?.slice(0, 16) ?? '')
  const [ketThuc, setKetThuc] = useState(() => lich.thoiGianKetThuc?.slice(0, 16) ?? '')
  const [phongId, setPhongId] = useState(() => canhBaoPhongLich(lich) ? '' : String(lich.phongHopId ?? ''))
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
      .then((ds) => { if (!controller.signal.aborted) setKetQuaPhong({ khoa, ds }) })
      .catch((error) => { if (!controller.signal.aborted) setKetQuaPhong({ khoa, loi: error.message }) })
    return () => controller.abort()
  }, [coPhong, hopLe, lich.cuocHopId, token, batDau, ketThuc, khoa, phienDongBoPhong])


  function doiBatDau(giaTri) {
    setBatDau(giaTri)
    if (!daChinhKetThuc) {
      const mocMoi = new Date(giaTri)
      setKetThuc(thoiLuongPhut > 0 && Number.isFinite(mocMoi.getTime())
        ? mocNhap(new Date(mocMoi.getTime() + thoiLuongPhut * 60_000))
        : '')
    }
  }

  async function gui(event) {
    event.preventDefault()
    if (dangGui) return
    const form = new FormData(event.currentTarget)
    const lyDo = String(form.get('lyDoThayDoi') ?? '').trim()
    const hanPhanHoi = String(form.get('hanPhanHoi') ?? '')
    if (!(Date.parse(batDau) > Date.now())) return setLoi('Giờ bắt đầu phải ở sau thời điểm hiện tại.')
    if (!(Date.parse(ketThuc) > Date.parse(batDau))) return setLoi('Giờ kết thúc phải sau giờ bắt đầu.')
    if (coPhong && !phongHopLe) return setLoi('Chọn phòng sẵn sàng và còn trống.')
    if (!laSuaLich && String(lich.phongHopId ?? '') === phongId
      && batDau === lich.thoiGianBatDau?.slice(0, 16)
      && ketThuc === lich.thoiGianKetThuc?.slice(0, 16)) return setLoi('Đổi giờ hoặc chọn một phòng khác.')
    if (!laSuaLich && !lyDo) return setLoi('Nhập lý do dời lịch.')
    if (!laSuaLich && hanPhanHoi && !(Date.parse(hanPhanHoi) > Date.now()
      && Date.parse(hanPhanHoi) < Math.min(Date.parse(batDau), Date.parse(lich.thoiGianBatDau) > Date.now() ? Date.parse(lich.thoiGianBatDau) : Infinity))) {
      return setLoi('Hạn phản hồi phải sau hiện tại và trước giờ bắt đầu của lịch còn hiệu lực.')
    }
    setLoi('')
    setDangGui(true)
    try {
      const duLieu = {
        thoiGianBatDau: batDau, thoiGianKetThuc: ketThuc, lyDoThayDoi: lyDo || null,
        phongHopId: coPhong ? Number(phongId) : null,
        ...(!laSuaLich && { chiThongBaoThanhVien: form.get('chiThongBaoThanhVien') === 'true', hanPhanHoi: hanPhanHoi || null }),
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
    <HopThoaiHoSo tieuDe={laSuaLich ? 'Cập nhật lịch đề xuất' : 'Đổi phòng / dời lịch họp'} Icon={CalendarDays} onDong={onDong} dangLuu={dangGui} rong={moLich}
      thaoTac={<button type="button" className={LOP_NUT_PHU} aria-expanded={moLich} aria-controls="doi-chieu-lich-hop"
        onClick={() => setMoLich((cu) => !cu)}><CalendarDays size={16} aria-hidden="true" />
        {moLich ? 'Ẩn lịch đối chiếu' : 'Mở lịch họp'}
      </button>}>
      <div className={moLich ? 'grid items-start gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(20rem,1fr)]' : undefined}>
      <form onSubmit={gui} className="space-y-4">
        <KhungGio nhan="Lịch hiện tại" lich={lich} loaiHinh={loaiHinh} />
        <p className={LOP_CHU_PHU}>{laSuaLich
          ? 'Có thể giữ nguyên giờ và chọn phòng khác. Lưu xong, vào Lịch và kế hoạch để trình lại.'
          : 'Có thể đổi giờ hoặc phòng. Người được mời sẽ nhận đề xuất để phản hồi.'}</p>
        <fieldset disabled={dangGui} className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 font-medium">
            <span>Giờ bắt đầu mới</span>
            <input type="datetime-local" name="thoiGianBatDau" value={batDau} required
              onChange={(event) => doiBatDau(event.target.value)} className={LOP_TRUONG} />
          </label>
          <label className="space-y-1 font-medium">
            <span>Giờ kết thúc mới</span>
            <input type="datetime-local" name="thoiGianKetThuc" value={ketThuc} required className={LOP_TRUONG}
              onChange={(event) => {
                setDaChinhKetThuc(Boolean(event.target.value))
                setKetThuc(event.target.value)
              }} />
          </label>
          {coPhong && (
            <div className="space-y-1 sm:col-span-2">
              <label className="block space-y-1 font-medium">
                <span>Phòng họp</span>
                <select value={phongId} required disabled={!dsPhong} className={LOP_TRUONG}
                  onChange={(event) => setPhongId(event.target.value)}>
                  <option value="">Chọn phòng</option>
                  {!dsPhong && phongId && <option value={phongId}>{lich.tenPhongHop || 'Phòng đã chọn'}</option>}
                  {dsPhong?.map((phong) => (
                    <option key={phong.phongHopId} value={phong.phongHopId}
                      disabled={phong.trangThai !== 'SAN_SANG' || phong.trungLich !== false}>
                      {phong.tenPhongHop}{phong.viTri ? ` · ${phong.viTri}` : ''}
                      {phong.trungLich ? ' · Trùng lịch đã xác nhận' : phong.trangThai === 'SAN_SANG' ? ' · Còn trống' : ' · Không sẵn sàng'}
                    </option>
                  ))}
                </select>
              </label>
              {loiPhong ? <p role="alert" className="text-red-800 phong-toi:text-phong-do">{loiPhong}</p>
                : !hopLe ? <p className={LOP_CHU_PHU}>Chọn khoảng giờ còn hiệu lực để kiểm tra phòng.</p>
                  : !dsPhong ? <p role="status" className={LOP_CHU_PHU}>Đang kiểm tra lịch phòng…</p>
                    : phongChon?.trungLich ? <p role="status" className={LOP_CHU_PHU}>Phòng đã có lịch xác nhận trong khoảng giờ này.</p>
                      : null}
            </div>
          )}
          {!laSuaLich && (
            <label className="space-y-1 font-medium sm:col-span-2">
              <span>Hạn phản hồi</span>
              <input type="datetime-local" name="hanPhanHoi" className={LOP_TRUONG} />
              <span className="block text-sm font-normal text-slate-600">
                Bỏ trống để hệ thống tự chọn hạn. Nếu giờ cũ đã qua, hạn được tính theo lịch mới.
              </span>
            </label>
          )}
          {!laSuaLich && (
            <fieldset className="em-reschedule-audience sm:col-span-2">
              <legend className="font-semibold text-sm">Phản hồi lịch mới theo loại tham dự</legend>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="radio" name="chiThongBaoThanhVien" value="false" defaultChecked />
                <span><strong>Người chưa phân loại cũng cần phản hồi</strong><small>Chủ trì, khách ngoài và thành viên bắt buộc cần phản hồi. Thư ký tạo đề xuất chỉ theo dõi tiến độ.</small></span>
              </label>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="radio" name="chiThongBaoThanhVien" value="true" />
                <span><strong>Người chưa phân loại chỉ nhận thông báo</strong><small>Chỉ áp dụng với lời mời cũ chưa phân loại; chủ trì, khách ngoài và người bắt buộc vẫn phản hồi. Thư ký tạo đề xuất không cần phản hồi.</small></span>
              </label>
            </fieldset>
          )}
          <label className="space-y-1 font-medium sm:col-span-2">
            <span>{laSuaLich ? 'Ghi chú cập nhật' : 'Lý do dời lịch'}</span>
            <textarea name="lyDoThayDoi" rows={2} maxLength={500} required={!laSuaLich} className={LOP_TRUONG}
              defaultValue={canhBaoPhongLich(lich) ? `${canhBaoPhongLich(lich)}. Cần bố trí phòng hoặc thời gian thay thế.` : ''} />
          </label>
        </fieldset>
        {loi && <p role="alert" className="text-red-800 phong-toi:text-phong-do">{loi}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" onClick={onDong} disabled={dangGui} className={LOP_NUT_PHU}>Đóng</button>
          <button type="submit" disabled={dangGui || !hopLe || (coPhong && !phongHopLe)} className={LOP_NUT_CHINH}>
            {dangGui ? 'Đang lưu…' : laSuaLich ? 'Lưu lịch đề xuất' : 'Gửi lấy phản hồi'}
          </button>
        </div>
      </form>
      {moLich && <div id="doi-chieu-lich-hop" className="min-w-0">
        <DoiChieuLichHop cuocHopId={lich.cuocHopId} token={token} coPhong={coPhong} phongId={phongId}
          batDau={batDau} ketThuc={ketThuc} phongDangChon={phongChon} />
      </div>}
      </div>
    </HopThoaiHoSo>
  )
}

const THAO_TAC_DOI_LICH = {
  chot: { ten: 'Chốt lịch mới', thongBao: 'Đã chốt lịch mới.' },
  giu: { ten: 'Giữ lịch cũ', thongBao: 'Đã giữ lịch cũ.' },
  lamLai: { ten: 'Yêu cầu đề xuất lại', thongBao: 'Đã trả lại đề xuất. Thư ký có thể chọn lịch khác.' },
  huy: { ten: 'Hủy cuộc họp', thongBao: 'Đã hủy cuộc họp và tạo thông báo cho người liên quan.' },
}

const NHAN_EMAIL_DOI_LICH = { CHO_GUI: 'Chờ gửi', DA_GUI: 'Đã gửi', LOI: 'Chưa gửi được' }

function EmailDoiLich({ lichHopId, token }) {
  const [mo, setMo] = useState(false)
  const [ketQua, setKetQua] = useState(null)
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [lanTai, setLanTai] = useState(0)

  useEffect(() => {
    if (!mo) return undefined
    const controller = new AbortController()
    layEmailDoiLich(lichHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setKetQua(duLieu)
          setLoi('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [mo, lichHopId, token, lanTai])

  async function guiLai() {
    if (dangGui) return
    setDangGui(true)
    setLoi('')
    try {
      setKetQua(await guiLaiEmailDoiLich(lichHopId, token))
    } catch (error) {
      setLoi(error.message)
    } finally {
      setDangGui(false)
    }
  }

  const coLoiGui = ketQua?.email.some((muc) => muc.trangThai === 'LOI')
  return (
    <details className="rounded-lg border border-slate-200 p-3" onToggle={(event) => setMo(event.currentTarget.open)}>
      <summary className="cursor-pointer font-semibold">Email thông báo đề xuất dời lịch</summary>
      {mo && <div className="mt-2 space-y-2 text-sm">
        {loi && <p role="alert" className="text-rose-800">{loi}</p>}
        {!ketQua && !loi && <p role="status">Đang tải trạng thái gửi email…</p>}
        {ketQua?.email.length === 0 && <p>Chưa ghi nhận email gửi cho đề xuất này.</p>}
        {ketQua?.email.length > 0 && <ul className="divide-y divide-slate-200">
          {ketQua.email.map((muc) => (
            <li key={`${muc.loai}-${muc.nguoiNhanId}`} className="flex flex-wrap items-center justify-between gap-1 py-2">
              <span>{muc.hoTen || 'Người nhận'}{muc.loai === 'KHACH' && ' · Khách ngoài'}</span>
              <NhanHoSo mau={muc.trangThai === 'LOI' ? 'do' : muc.trangThai === 'DA_GUI' ? 'luc' : 'vang'}>
                {NHAN_EMAIL_DOI_LICH[muc.trangThai]}
              </NhanHoSo>
            </li>
          ))}
        </ul>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={LOP_NUT_PHU} disabled={dangGui} onClick={() => setLanTai((lan) => lan + 1)}>Làm mới</button>
          {coLoiGui && ketQua.duocGuiLai && <button type="button" className={LOP_NUT_CHINH} disabled={dangGui} onClick={guiLai}>
            {dangGui ? 'Đang gửi lại…' : 'Gửi lại email lỗi'}
          </button>}
        </div>
      </div>}
    </details>
  )
}

function ChoPhanHoiLich({ lich, lichCu, loaiHinh, token, phienDongBo, onDaXuLy, quanLyEmail }) {
  const [quyen, setQuyen] = useState(null)
  const [tienDo, setTienDo] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [thaoTac, setThaoTac] = useState(null)
  const [dangLuu, setDangLuu] = useState(false)
  const [daXuLy, setDaXuLy] = useState(false)
  const [loiXuLy, setLoiXuLy] = useState('')
  const lichHopId = lich.lichHopId

  useEffect(() => {
    const controller = new AbortController()
    Promise.allSettled([
      layChiTietLichCalendar(lichHopId, token, controller.signal),
      xemTienDoDoiLich(lichHopId, token, controller.signal),
    ]).then(([chiTiet, phanHoi]) => {
      if (controller.signal.aborted) return
      setQuyen(chiTiet.status === 'fulfilled' ? chiTiet.value : null)
      setTienDo(phanHoi.status === 'fulfilled' ? phanHoi.value : null)
      const loi = [chiTiet, phanHoi].find((muc) => muc.status === 'rejected' && muc.reason?.status !== 403)
      setLoiTai(loi?.reason?.message ?? '')
    })
    return () => controller.abort()
  }, [lichHopId, token, phienDongBo, lanTai])

  const dangChoXuLy = quyen?.lich?.trangThai === 'DE_XUAT'
  const coTheChot = dangChoXuLy && quyen.duocXacNhan && tienDo?.duocChot === true
  const coTheXuLy = {
    chot: coTheChot,
    giu: dangChoXuLy && quyen.duocGiuLichCu,
    lamLai: dangChoXuLy && quyen.duocDeXuatLaiDoiLich,
    huy: dangChoXuLy && quyen.duocHuyCuocHop,
  }

  async function xuLy(event) {
    event.preventDefault()
    if (!coTheXuLy[thaoTac] || dangLuu || daXuLy) return
    const lyDo = String(new FormData(event.currentTarget).get('lyDo') ?? '').trim()
    if (thaoTac !== 'chot' && !lyDo) return setLoiXuLy('Nhập lý do trước khi xác nhận.')
    setLoiXuLy('')
    setDangLuu(true)
    try {
      if (thaoTac === 'chot') await xacNhanLichHop(lichHopId, token)
      if (thaoTac === 'giu') await xuLyLichKhongDuyet(lichHopId, 'tu-choi', lyDo, token)
      if (thaoTac === 'lamLai') await xuLyLichKhongDuyet(lichHopId, 'tra-lai', lyDo, token)
      if (thaoTac === 'huy') await huyCuocHop(lich.cuocHopId, lyDo, token)
      setDaXuLy(true)
      setThaoTac(null)
      onDaXuLy(THAO_TAC_DOI_LICH[thaoTac].thongBao)
    } catch (error) {
      setLoiXuLy(error.message)
      setLanTai((lan) => lan + 1)
    } finally {
      setDangLuu(false)
    }
  }

  function moThaoTac(ma) {
    setLoiXuLy('')
    setThaoTac(ma)
  }

  return (
    <section aria-label="Tiến độ dời lịch" className={LOP_THE + ' space-y-3'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Đề xuất dời lịch</h3>
        <NhanHoSo mau={daXuLy ? 'luc' : 'vang'}>{daXuLy ? 'Đã xử lý' : tienDo?.conHan === false ? 'Hết hạn phản hồi · Chờ xử lý' : 'Chờ chốt'}</NhanHoSo>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <KhungGio nhan="Lịch hiện tại" lich={lichCu} loaiHinh={loaiHinh} />
        <KhungGio nhan="Lịch đề xuất" lich={lich} loaiHinh={loaiHinh} />
      </div>
      {lich.lyDoThayDoi && (
        <p className="whitespace-pre-wrap break-words"><strong>Lý do</strong> · {lich.lyDoThayDoi}</p>
      )}
      {tienDo && !daXuLy && (
        <div role="status" className="space-y-2">
          {tienDo.tong > 0 ? (
            <div className="flex flex-wrap gap-2">
              <NhanHoSo mau="luc">{tienDo.dongY}/{tienDo.tong} đồng ý</NhanHoSo>
              <NhanHoSo mau="do">{tienDo.tuChoi} không đồng ý</NhanHoSo>
              <NhanHoSo>{tienDo.tong - tienDo.dongY - tienDo.tuChoi} chưa phản hồi</NhanHoSo>
              {!!tienDo.chiThongBao?.length && <NhanHoSo mau="xanh">{tienDo.chiThongBao.length} chỉ nắm thông tin</NhanHoSo>}
            </div>
          ) : <p className={LOP_CHU_PHU}>Không có người cần phản hồi.</p>}
          <p className={LOP_CHU_PHU}>Hạn phản hồi {dinhDangThoiGian(tienDo.hanPhanHoi)}.</p>
          {!tienDo.conHan && dangChoXuLy && (
            <p className={LOP_CHU_PHU}>
              Đã hết hạn phản hồi. Kiểm tra các thao tác đang có để quyết định lịch họp.
            </p>
          )}
          {!tienDo.duocChot && (
            <p className={LOP_CHU_PHU}>
              {tienDo.tuChoi > 0 ? 'Có người bắt buộc không đồng ý với lịch mới.'
                : tienDo.dongY < tienDo.tong ? 'Đang thiếu phản hồi đồng ý của người bắt buộc.'
                  : 'Lịch mới đã qua giờ bắt đầu.'}
            </p>
          )}
          {!!tienDo.chiThongBao?.length && <details className="rounded-lg border border-slate-200 p-3 phong-toi:border-phong-vien"><summary className="cursor-pointer font-semibold">Người chỉ nắm bắt thông tin ({tienDo.chiThongBao.length})</summary><ul className="mt-2 divide-y divide-slate-200 text-sm phong-toi:divide-phong-vien">{tienDo.chiThongBao.map(muc => <li key={muc.nguoiDungId} className="flex flex-wrap items-center justify-between gap-2 py-2"><span>{muc.hoTen}</span><NhanHoSo mau="xanh">Không cần phản hồi</NhanHoSo></li>)}</ul></details>}
          {tienDo.phanHoiBatBuoc?.length > 0 && (
            <details className="rounded-lg border border-slate-200 p-3">
              <summary className="cursor-pointer font-semibold">Người bắt buộc xác nhận</summary>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {[['Nội bộ', false], ['Khách ngoài', true]].map(([ten, laKhach]) => {
                  const danhSach = tienDo.phanHoiBatBuoc.filter((muc) => (muc.khachMoiCuocHopId != null) === laKhach)
                  return danhSach.length > 0 && (
                    <section key={ten}>
                      <h4 className="text-sm font-semibold">{ten}</h4>
                      <ul className="divide-y divide-slate-200 text-sm">
                        {danhSach.map((muc) => (
                          <li key={muc.khachMoiCuocHopId ?? muc.nguoiDungId}
                            className="flex flex-wrap items-center justify-between gap-1 py-2">
                            <span>{muc.hoTen}</span>
                            <NhanHoSo mau={muc.dongY === true ? 'luc' : muc.dongY === false ? 'do' : 'vang'}>
                              {muc.dongY === true ? 'Đồng ý' : muc.dongY === false ? 'Không đồng ý' : 'Chưa phản hồi'}
                            </NhanHoSo>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )
                })}
              </div>
            </details>
          )}
        </div>
      )}
      {quanLyEmail && !daXuLy && <EmailDoiLich lichHopId={lichHopId} token={token} />}
      {loiTai && (
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-red-800 phong-toi:text-phong-do">{loiTai}</p>
          <button type="button" className={LOP_NUT_PHU} onClick={() => setLanTai((lan) => lan + 1)}>Tải lại</button>
        </div>
      )}
      {dangChoXuLy && !daXuLy && !quyen.duocXacNhan && !quyen.duocGiuLichCu && !quyen.duocDeXuatLaiDoiLich && !quyen.duocHuyCuocHop && (
        <p className={LOP_CHU_PHU}>Hồ sơ đang chờ người có thẩm quyền quyết định lịch họp.</p>
      )}
      {dangChoXuLy && !daXuLy && (quyen.duocXacNhan || quyen.duocGiuLichCu || quyen.duocDeXuatLaiDoiLich || quyen.duocHuyCuocHop) && (
        <div className="flex flex-wrap gap-2">
          {quyen.duocXacNhan && <button type="button" className={LOP_NUT_CHINH} disabled={!coTheChot}
            onClick={() => moThaoTac('chot')}>Chốt lịch mới</button>}
          {quyen.duocGiuLichCu && <button type="button" className={LOP_NUT_PHU}
            onClick={() => moThaoTac('giu')}>Giữ lịch cũ</button>}
          {quyen.duocDeXuatLaiDoiLich && <button type="button" className={LOP_NUT_PHU}
            onClick={() => moThaoTac('lamLai')}>Yêu cầu đề xuất lại</button>}
          {quyen.duocHuyCuocHop && <button type="button" className={LOP_NUT_XOA}
            onClick={() => moThaoTac('huy')}>Hủy cuộc họp</button>}
        </div>
      )}
      {thaoTac && (
        <HopThoaiHoSo tieuDe={THAO_TAC_DOI_LICH[thaoTac].ten} Icon={CalendarDays}
          onDong={() => setThaoTac(null)} dangLuu={dangLuu}>
          <form onSubmit={xuLy} className="space-y-3">
            {thaoTac === 'chot' ? <KhungGio nhan="Lịch sẽ áp dụng" lich={lich} loaiHinh={loaiHinh} /> : (
              <>
                <p className={LOP_CHU_PHU}>
                  {thaoTac === 'giu' ? 'Lịch hiện tại tiếp tục có hiệu lực.'
                    : thaoTac === 'lamLai' ? 'Giữ hồ sơ cuộc họp, kết thúc đề xuất chưa chốt để thư ký bố trí lịch khác. Người liên quan sẽ nhận thông báo.'
                      : 'Cuộc họp và các lịch liên quan sẽ bị hủy. Người liên quan sẽ nhận thông báo kèm lý do.'}
                </p>
                <label className="block space-y-1 font-medium">
                  <span>Lý do</span>
                  <textarea name="lyDo" rows={2} maxLength={500} required disabled={dangLuu} className={LOP_TRUONG} />
                </label>
              </>
            )}
            {loiXuLy && <p role="alert" className="text-red-800 phong-toi:text-phong-do">{loiXuLy}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" disabled={dangLuu} className={LOP_NUT_PHU} onClick={() => setThaoTac(null)}>Quay lại</button>
              <button type="submit" disabled={dangLuu || !coTheXuLy[thaoTac]}
                className={thaoTac === 'huy' ? LOP_NUT_XOA : LOP_NUT_CHINH}>
                {dangLuu ? 'Đang xử lý…' : THAO_TAC_DOI_LICH[thaoTac].ten}
              </button>
            </div>
          </form>
        </HopThoaiHoSo>
      )}
    </section>
  )
}
