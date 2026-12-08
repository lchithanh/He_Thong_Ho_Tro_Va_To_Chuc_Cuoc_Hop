import { useState } from 'react'
import { MUC_BIEN_BAN, MUC_KET_LUAN, themKhung, capNhatOThemNoiDung, chenVaoMuc } from './boCucVanBan.js'

export default function GoiYBoCucVanBan({ loai, tenTruong, noiDung, onChen, disabled, thongTin = [] }) {
  const cacMuc = loai === 'bien-ban' ? MUC_BIEN_BAN : MUC_KET_LUAN
  const [thongBao, setThongBao] = useState('')
  const ds = (noiDung ?? '').split(/\r?\n/)
  const daCo = cacMuc.filter(muc => ds.includes('## ' + muc.tieuDe)).length

  function them(event, muc) {
    const form = event.currentTarget.form
    const o = form?.elements.namedItem(tenTruong)
    if (!o) return
    if (capNhatOThemNoiDung(o, themKhung(o.value, muc, cacMuc))) {
      onChen?.(form)
      setThongBao('Đã thêm tiêu đề mục còn thiếu; nội dung cũ được giữ nguyên.')
    } else setThongBao('Không thể chèn vào nội dung hiện tại.')
  }

  function chenThongTin(event) {
    const form = event.currentTarget.form
    const o = form?.elements.namedItem(tenTruong)
    if (!o) return
    const nguon = thongTin.join('\n')
    const noiDungMoi = chenVaoMuc(o.value, cacMuc[0], nguon)
    if (capNhatOThemNoiDung(o, noiDungMoi)) {
      onChen?.(form)
      setThongBao('Đã chèn dữ liệu cuộc họp từ hồ sơ.')
    } else setThongBao('Không thể chèn vào nội dung hiện tại.')
  }
  return <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Khung soạn thảo</p>
        <h4 className="font-semibold">Gợi ý bố cục {loai === 'bien-ban' ? 'biên bản' : 'kết luận'}</h4>
        <p className="text-xs text-slate-600">Gợi ý tham khảo · {daCo}/{cacMuc.length} tiêu đề mục đã có</p>
      </div>
      <button type="button" disabled={disabled || daCo === cacMuc.length}
        onClick={event => them(event, cacMuc)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-brand-action disabled:opacity-50">
        Thêm khung nội dung
      </button>
    </div>
    <details className="rounded-lg border border-slate-200 bg-white p-3 phong-toi:bg-phong-mat phong-toi:border-phong-vien" open>
      <summary className="cursor-pointer text-sm font-semibold">Đề cương và hướng dẫn từng mục</summary>
      <ol className="mt-2 divide-y divide-slate-100">
        {cacMuc.map(muc => <li key={muc.tieuDe} className="flex items-start justify-between gap-3 py-2.5">
          <div className="min-w-0">
            <p className="text-sm font-medium">{muc.tieuDe}</p>
            <p className="mt-0.5 text-xs text-slate-600 phong-toi:text-phong-chu-phu">{muc.goiY}</p>
          </div>
          {ds.includes('## ' + muc.tieuDe) ? <span className="shrink-0 text-xs font-semibold text-brand-action">Đã có</span>
            : <button type="button" disabled={disabled} onClick={event => them(event, [muc])}
              className="shrink-0 rounded border px-2 py-1 text-xs font-semibold disabled:opacity-50">+ Thêm</button>}
        </li>)}
      </ol>
    </details>
    {thongTin.length > 0 && <div className="rounded-lg border border-slate-200 bg-white p-3 phong-toi:bg-phong-mat phong-toi:border-phong-vien">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h5 className="text-sm font-semibold">Thông tin từ hồ sơ cuộc họp</h5>
        <button type="button" disabled={disabled || (noiDung ?? '').includes(thongTin.join('\n'))}
          onClick={chenThongTin} className="rounded border px-2 py-1 text-xs font-semibold text-brand-action disabled:opacity-50">+ Chèn thông tin</button>
      </div>
      <ul className="mt-2 space-y-1 text-xs text-slate-600 phong-toi:text-phong-chu-phu">
        {thongTin.map(dong => <li key={dong}>{dong}</li>)}
      </ul>
    </div>}
    {thongBao && <p role="status" className="text-xs text-brand-action">{thongBao}</p>}
    <p className="text-xs text-slate-500">Chỉ thêm đề mục, không tự sinh nội dung hoặc xác nhận văn bản đã được thông qua.</p>
  </section>
}
