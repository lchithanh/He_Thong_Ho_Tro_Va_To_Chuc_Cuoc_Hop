import { useLayoutEffect, useRef, useState } from 'react'
import { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import { buttons, field } from '../../components/ui/styles.js'
import { dongNhatKy, locNhatKy, phimGhi } from './soTay.js'

export default function NhatKyGhiChu({ danhSach, kichHoat, dangXuLy, banXoa, onSua, onXoa, onHoanTac, cuonLan, thanhVien = [], onTaiLai }) {
  const khung = useRef(null)
  const ganCuoi = useRef(true)
  const [sua, setSua] = useState(null)
  const [noiDung, setNoiDung] = useState(null)
  const [hienCuoi, setHienCuoi] = useState(false)
  const [tuKhoa, setTuKhoa] = useState('')
  const [loai, setLoai] = useState('tat-ca')
  const dangSua = sua !== null
  const tatCa = dongNhatKy(danhSach ?? [])
  const dong = locNhatKy(tatCa, loai, tuKhoa)
  const cacLoai = [
    ['tat-ca','Tất cả',tatCa.length],
    ['y-kien','Ý kiến',tatCa.filter(n=>n.yKienChinh?.trim()).length],
    ['chot','Chủ trì chốt',tatCa.filter(n=>n.noiDungChot?.trim()).length],
  ]
  const refCuon = useRef(cuonLan)

  function cuonCuoi() {
    if (!khung.current) return
    khung.current.scrollTop = khung.current.scrollHeight
    ganCuoi.current = true
    setHienCuoi(false)
  }
  useLayoutEffect(() => {
    const moi = cuonLan !== refCuon.current
    refCuon.current = cuonLan
    if (kichHoat && (ganCuoi.current || moi) && !dangSua) cuonCuoi()
  }, [danhSach, kichHoat, dangSua, cuonLan])

  function batDauSua(n) {
    if (dangSua && sua.ghiChuId !== n.ghiChuId && !window.confirm('Bỏ chỉnh sửa chưa lưu?')) return
    setSua(n)
    setNoiDung({ chuDe:n.chuDe ?? '', nguoiPhatBieu:n.nguoiPhatBieu ?? '', yKienChinh:n.yKienChinh ?? '', noiDungChot:n.noiDungChot ?? '', phienBan:n.phienBan })
  }
  async function luuSua() {
    if (!noiDung || !(noiDung.yKienChinh.trim() || noiDung.noiDungChot.trim())) return
    if (await onSua(sua.ghiChuId, noiDung)) { setSua(null); setNoiDung(null) }
  }
  const huy = () => { setSua(null); setNoiDung(null) }
  return <div className="relative flex min-h-0 flex-1 flex-col">
    <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-slate-200 px-3 phong-toi:border-phong-vien sm:px-4">
      <div role="group" aria-label="Lọc ghi chú" className="flex flex-wrap items-center gap-3">
        {cacLoai.map(([id,ten,dem])=><button key={id} type="button" aria-pressed={loai===id} onClick={()=>setLoai(id)}
          className={'border-b-2 py-2 text-xs font-semibold '+(loai===id?'border-teal-600 text-teal-800 phong-toi:text-phong-xanh':'border-transparent text-slate-500 phong-toi:text-phong-chu-phu')}>{ten} <span className="tabular-nums opacity-75">{dem}</span></button>)}
      </div>
      <input type="search" aria-label="Tìm ghi chú" className={field+' !min-h-8 !w-auto min-w-0 flex-1 !py-1 !text-xs'} value={tuKhoa} onChange={e=>setTuKhoa(e.target.value)} placeholder="Tìm ghi chú…"/>
      {onTaiLai && <button type="button" className="py-1 text-xs font-semibold text-brand-action phong-toi:text-phong-xanh" disabled={dangXuLy} onClick={onTaiLai}>Tải lại</button>}
    </div>
    <div ref={khung} onScroll={e => { const el=e.currentTarget; ganCuoi.current=el.scrollHeight-el.scrollTop-el.clientHeight<80; setHienCuoi(!ganCuoi.current) }}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-1 sm:px-4 [scrollbar-gutter:stable]" aria-label="Nhật ký ghi chú">
      {danhSach?.length === 0 && <div className="py-12 text-center text-sm text-slate-500 phong-toi:text-phong-chu-phu">Chưa có ghi chú. Gõ nội dung bên dưới và nhấn Enter để bắt đầu.</div>}
      {tatCa.length>0 && dong.length===0 && <p className="py-8 text-center text-sm text-slate-500 phong-toi:text-phong-chu-phu">Không tìm thấy ghi chú phù hợp.</p>}
      {dong.map(n => <div key={n.ghiChuId}>
        {n.doiChuDe && <div className="my-2 flex items-center gap-3 text-xs font-semibold text-slate-500 phong-toi:text-phong-chu-phu"><span className="h-px flex-1 bg-slate-200 phong-toi:bg-phong-vien"/><span className="max-w-[80%] break-words px-1 py-1 text-center phong-toi:bg-phong-mat-noi">{n.chuDe || 'Nội dung chung'}</span><span className="h-px flex-1 bg-slate-200 phong-toi:bg-phong-vien"/></div>}
        <article className={'group grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-2 border-b border-slate-100 phong-toi:border-phong-vien px-1 py-1.5 sm:gap-2 '+(banXoa?.ghiChuId===n.ghiChuId?'opacity-60 bg-slate-100 phong-toi:bg-phong-mat-noi':'')}>
          <span title="Thứ tự ghi chú" className="pt-1 text-xs tabular-nums text-slate-500 phong-toi:text-phong-chu-phu">#{n.thuTu}</span>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              {n.hienNguoi && <strong className="min-w-0 break-words text-sm">{n.nguoiPhatBieu || 'Không chỉ định'}</strong>}
              <div className="ml-auto flex gap-3 text-xs font-semibold">
                {banXoa?.ghiChuId === n.ghiChuId ? <button type="button" onClick={onHoanTac} className="text-brand-action phong-toi:text-phong-xanh">Hoàn tác</button> : <>
                  <button type="button" aria-label={'Sửa ghi chú '+n.thuTu} disabled={dangXuLy || !!banXoa} className="text-brand-action phong-toi:text-phong-xanh disabled:opacity-50" onClick={()=>batDauSua(n)}>Sửa</button>
                  <button type="button" aria-label={'Xóa ghi chú '+n.thuTu} disabled={dangXuLy || !!banXoa || dangSua} className="text-rose-700 phong-toi:text-phong-do disabled:opacity-50" onClick={()=>onXoa(n)}>Xóa</button>
                </>}
              </div>
            </div>
            {sua?.ghiChuId===n.ghiChuId ? <div className="space-y-2 rounded-lg border border-teal-300 p-2">
              <details className="text-xs">
                <summary className="cursor-pointer font-semibold">Đổi người phát biểu hoặc chủ đề</summary>
                <label className="mt-2 block">Người phát biểu<select aria-label="Sửa người phát biểu" className={field} value={noiDung.nguoiPhatBieu} disabled={dangXuLy} onChange={e=>setNoiDung(old=>({...old,nguoiPhatBieu:e.target.value}))}><option value="">Không chỉ định</option>{noiDung.nguoiPhatBieu && !thanhVien.some(m=>m.hoTen===noiDung.nguoiPhatBieu) && <option value={noiDung.nguoiPhatBieu}>{noiDung.nguoiPhatBieu}</option>}{thanhVien.map(m=><option key={m.nguoiDungId ?? m.hoTen} value={m.hoTen}>{m.hoTen}</option>)}</select></label>
                <label className="mt-2 block">Chủ đề<input className={field} maxLength={255} value={noiDung.chuDe} disabled={dangXuLy} onChange={e=>setNoiDung(old=>({...old,chuDe:e.target.value}))}/></label>
              </details>
              {['yKienChinh','noiDungChot'].filter(k=>noiDung[k] || !noiDung[k==='yKienChinh'?'noiDungChot':'yKienChinh'] || sua[k]).map((k,i)=><label key={k} className="block text-xs font-semibold">{k==='yKienChinh'?'Ý kiến':'Chủ trì chốt'}
                <textarea autoFocus={i===0} className={field+' mt-1 resize-y'} maxLength={4000} rows={3} disabled={dangXuLy} value={noiDung[k]} onChange={e=>setNoiDung(old=>({...old,[k]:e.target.value}))}
                  onKeyDown={e=>{if(phimGhi(e)){e.preventDefault();luuSua()}else if(e.key==='Escape'){e.stopPropagation();huy()}}}/></label>)}
              <div className="flex gap-2"><button type="button" className={buttons.primary} disabled={dangXuLy || !(noiDung.yKienChinh.trim()||noiDung.noiDungChot.trim())} onClick={luuSua}>Lưu chỉnh sửa</button><button type="button" className={buttons.secondary} disabled={dangXuLy} onClick={huy}>Hủy</button></div>
            </div> : <>
              {n.yKienChinh && <NoiDungSoanThao className="text-sm leading-6" noiDung={n.yKienChinh}/>}
              {n.noiDungChot && <div className="border-l-2 border-emerald-500 bg-emerald-50 px-2 py-1 text-sm phong-toi:bg-phong-nhan-luc phong-toi:text-phong-chu"><strong className="mb-1 block text-xs text-emerald-800 phong-toi:text-phong-luc">✓ CHỦ TRÌ CHỐT</strong><NoiDungSoanThao noiDung={n.noiDungChot}/></div>}
            </>}
          </div>
        </article>
      </div>)}
    </div>
    {hienCuoi && <button type="button" className={buttons.secondary+' absolute bottom-2 right-3 '} onClick={cuonCuoi}>↓ Ghi chú mới nhất</button>}
  </div>
}
