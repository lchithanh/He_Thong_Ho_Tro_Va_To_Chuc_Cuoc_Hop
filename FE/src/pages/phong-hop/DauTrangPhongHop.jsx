import { ThoiLuong } from './DieuHanhTrucTiep.jsx'
import HopThongBao from '../../components/HopThongBao.jsx'
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left.mjs'

export default function DauTrangPhongHop({
  cheDoSoTay,
  onQuayLai,
  hop,
  LOP_NHAN,
  dangHop,
  chiXemHoSo,
  token,
  onMoThongBao,
  nguoiDung,
  vaiTro,
}) {
  const lopDauTrang = cheDoSoTay ? 'text-slate-900' : 'em-live-header'
  const lopKhung = cheDoSoTay ? '' : 'max-w-[124rem] sm:px-6 lg:px-8'
  return (
    <header
      className={`${lopDauTrang} border-b border-slate-200 bg-white phong-toi:bg-phong-mat phong-toi:text-phong-chu phong-toi:border-phong-vien`}
    >
      <div
        className={`mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 ${lopKhung}`}
      >
        {cheDoSoTay && onQuayLai && (
          <button
            type="button"
            onClick={onQuayLai}
            className="flex shrink-0 items-center gap-2 border-r border-slate-200 phong-toi:border-phong-vien pr-3 text-sm font-medium text-slate-500 phong-toi:text-phong-chu-phu"
          >
            <ArrowLeft size={18} /> Danh sách cuộc họp
          </button>
        )}
        <div className="flex min-w-0 grow flex-wrap items-center gap-x-3 gap-y-1 sm:basis-64">
          <h1 className="wrap-anywhere text-lg font-bold leading-snug tracking-tight">
            {hop?.tieuDe || 'Phòng họp'}
          </h1>
          {hop && (
            <p
              className={`${LOP_NHAN} ${dangHop ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-700'}`}
            >
              <span aria-hidden="true" className="size-2 rounded-full bg-current" />
              {dangHop ? 'Đang diễn ra' : 'Đã kết thúc'}
            </p>
          )}
        </div>
        {dangHop && !chiXemHoSo && (
          <div className="em-live-elapsed flex items-center gap-2 text-sm">
            <span className="text-xs">Đã họp</span>
            <ThoiLuong batDau={hop.thoiGianBatDau} />
          </div>
        )}
        <div className="flex min-w-0 items-center gap-2.5">
          {token && (
            <HopThongBao
              token={token}
              onMoLienQuan={onMoThongBao}
              hienThongBaoBauChon={!chiXemHoSo}
            />
          )}
          <span
            className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-100 phong-toi:bg-phong-nhan-xanh text-sm font-bold text-blue-900 phong-toi:text-phong-xanh"
            aria-hidden="true"
          >
            {nguoiDung.hoTen?.trim().split(/\s+/).at(-1)?.slice(0, 1).toLocaleUpperCase('vi')}
          </span>
          <div className="min-w-0">
            <p className="break-words text-sm font-semibold">{nguoiDung.hoTen}</p>
            {hop && <p className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">{vaiTro}</p>}
          </div>
        </div>
      </div>
    </header>
  )
}
