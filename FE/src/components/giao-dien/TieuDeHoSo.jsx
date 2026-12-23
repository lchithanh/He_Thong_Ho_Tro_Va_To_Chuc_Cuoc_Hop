import { dauGiaoDien } from '../../utils/dauGiaoDien.js'
export default function TieuDeHoSo({ Icon, children, phu, thaoTac, cap: TieuDe = 'h3' }) {
  return (
    <div {...dauGiaoDien(import.meta.url)} className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-1 basis-44 items-start gap-3">
        <span className="em-flow-icon grid size-9 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-900 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh">
          <Icon size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <TieuDe className="em-flow-title wrap-anywhere font-bold">{children}</TieuDe>
          {phu != null && <div className="mt-1 text-xs text-slate-600 phong-toi:text-phong-chu-phu">{phu}</div>}
        </div>
      </div>
      {thaoTac && <div className="flex max-w-full flex-wrap items-center gap-2">{thaoTac}</div>}
    </div>
  )
}
