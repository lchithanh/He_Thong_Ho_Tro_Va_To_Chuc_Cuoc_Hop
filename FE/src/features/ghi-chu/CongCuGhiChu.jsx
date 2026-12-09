import { buttons } from '../../components/ui/styles.js'

const TEN = { 'bieu-quyet':'Biểu quyết', 'bau-chon':'Bầu chọn', 'bien-ban':'Biên bản' }

export default function CongCuGhiChu({ muc, mucDuocMo, onChon, onDong, congCu, duThao, onMoTrang }) {
  return <aside aria-label="Công cụ cuộc họp bên cạnh ghi chú"
    className="flex min-h-0 min-w-0 flex-col border-t border-app-border bg-app-surface xl:w-[clamp(19rem,30%,30rem)] xl:shrink-0 xl:border-l xl:border-t-0">
    <header className="shrink-0 border-b border-app-border bg-app-surface p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Công cụ cuộc họp</h3>
        <div className="flex gap-1">
          {muc !== 'bien-ban' && onMoTrang && <button type="button" className={buttons.secondary+' !min-h-8 !py-1 !text-xs'} onClick={()=>onMoTrang(muc)}>Mở toàn trang</button>}
          <button type="button" aria-label="Thu gọn công cụ" className={buttons.secondary+' !min-h-8 !py-1 !text-xs'} onClick={onDong}>Thu gọn</button>
        </div>
      </div>
      <div role="group" aria-label="Chọn công cụ cuộc họp" className="mt-2 flex flex-wrap border-b border-app-border">
        {mucDuocMo.map(id=><button key={id} type="button" aria-pressed={id===muc} onClick={()=>onChon(id)}
          className={'min-h-10 flex-1 border-b-2 px-1 text-sm font-semibold transition-colors '+(id===muc?'border-brand text-brand-action phong-toi:text-phong-xanh':'border-transparent text-app-muted hover:bg-app-bg')}>{TEN[id]}</button>)}
      </div>
    </header>
    <div className="min-h-0 flex-1 overflow-auto overscroll-contain p-2 sm:p-3 xl:[scrollbar-gutter:stable] max-xl:max-h-[36rem]">
      {muc==='bien-ban' ? duThao : congCu[muc]}
    </div>
  </aside>
}
