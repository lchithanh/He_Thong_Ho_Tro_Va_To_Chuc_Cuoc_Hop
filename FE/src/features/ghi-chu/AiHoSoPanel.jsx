import { useEffect, useRef, useState } from 'react'
import { aiApi } from '../../api/aiApi.js'
import GhiAmTrinhDuyet from './GhiAmTrinhDuyet.jsx'
import { buttons, field } from './styles.js'

export default function AiHoSoPanel({cuocHopId, token, hop}) {
  const [recordings,R]=useState([]), [transcripts,T]=useState([]), [history,H]=useState([])
  const [selected,S]=useState(null), [result,K]=useState(null), [draft,D]=useState('')
  const [file,F]=useState(null), [consent,C]=useState(false), [busy,B]=useState(''), [error,E]=useState('')
  const [editing,Edit]=useState(false), [original,O]=useState(false)
  const lock=useRef(false), alive=useRef(true)
  const p=transcripts.find(x=>x.phienAmId===selected)
  const run=async(label,fn)=>{if(lock.current)return;lock.current=true;B(label);E('');try{await fn()}catch(e){if(alive.current)E(e.message)}finally{lock.current=false;if(alive.current)B('')}}
  async function refresh(){const [r,t,h]=await Promise.all([aiApi.recordings(cuocHopId,token),aiApi.transcripts(cuocHopId,token),aiApi.history(cuocHopId,token)]);if(!alive.current)return;R(r);T(t);H(h);S(old=>t.some(x=>x.phienAmId===old)?old:t.at(-1)?.phienAmId??null)}
  useEffect(()=>{alive.current=true;run('Đang tải…',refresh);return()=>{alive.current=false}},[cuocHopId,token])
  const choose=id=>{S(id);Edit(false);O(false)}
  const section=(title,items)=> <section className="space-y-1"><h4 className="font-semibold">{title}</h4>{items?.length?items.map((x,i)=><p key={i} className="whitespace-pre-wrap text-sm">{x}</p>):<p className="text-xs text-slate-500">Không có nội dung</p>}</section>
  const hoSo=result?.hoSo, k=hoSo?.ketQua
  return <div className="space-y-4 text-sm">
    <div><h3 className="font-bold text-teal-700 phong-toi:text-phong-xanh">Trợ lý Gemini</h3><p className="text-xs text-slate-500">Dự thảo tham khảo, không thay thế văn bản chính thức.</p></div>
    {error&&<p role="alert" className="text-rose-700">{error}</p>}{busy&&<p role="status">{busy}</p>}
    <button type="button" className={buttons.secondary} disabled={!!busy} onClick={()=>run('Đang tải…',refresh)}>Tải lại hồ sơ</button>
    <section className="space-y-2 border-b pb-3"><h4 className="font-semibold">Bản ghi âm</h4>
      <GhiAmTrinhDuyet disabled={!!busy||hop?.trangThai!=='DANG_DIEN_RA'} onFile={f=>{F(f);C(false)}}/>
      {file&&<p className="text-xs break-all">Tệp đã chọn: {file.name}</p>}
      <input type="file" accept="audio/*,.m4a,.webm" disabled={!!busy} onChange={e=>{F(e.target.files?.[0]??null);C(false)}}/>
      <label className="flex gap-2"><input type="checkbox" checked={consent} onChange={e=>C(e.target.checked)}/> Tôi xác nhận có quyền và đồng ý gửi âm thanh đến Gemini.</label>
      <button type="button" className={buttons.primary} disabled={!!busy||!file||!consent||file.size>10485760} onClick={()=>run('Đang tải âm thanh…',async()=>{await aiApi.upload(cuocHopId,token,file);F(null);C(false);await refresh()})}>Tải bản ghi (tối đa 10 MB)</button>
      {file?.size>10485760&&<p role="alert">Tệp vượt quá 10 MB.</p>}
      {recordings.map(r=><div key={r.ghiAmId} className="flex flex-wrap items-center gap-2 border p-2"><span className="min-w-0 flex-1 break-all">{r.tenFile}</span><button type="button" className={buttons.secondary} disabled={!!busy||transcripts.some(t=>t.ghiAmId===r.ghiAmId)} onClick={()=>run('Gemini đang phiên âm…',async()=>{await aiApi.transcribe(cuocHopId,token,r.ghiAmId);await refresh()})}>{transcripts.some(t=>t.ghiAmId===r.ghiAmId)?'Đã phiên âm':'Phiên âm'}</button></div>)}
    </section>
    <section className="space-y-2 border-b pb-3"><h4 className="font-semibold">Phiên âm</h4>
      <select className={field} value={selected??''} disabled={!!busy||editing} onChange={e=>choose(Number(e.target.value))}><option value="" disabled>Chọn phiên âm</option>{transcripts.map(t=><option key={t.phienAmId} value={t.phienAmId}>#{t.phienAmId} · V{t.phienBan}</option>)}</select>
      {p&&<><div className="flex flex-wrap gap-2"><button type="button" className={buttons.secondary} disabled={editing} onClick={()=>O(true)}>Bản gốc</button><button type="button" className={buttons.secondary} disabled={editing} onClick={()=>O(false)}>Bản hiện tại</button></div>
      {editing?<><textarea className={field} rows={8} maxLength={200000} value={draft} onChange={e=>D(e.target.value)}/><button type="button" className={buttons.primary} disabled={!!busy||!draft.trim()} onClick={()=>run('Đang lưu…',async()=>{await aiApi.edit(cuocHopId,token,p.phienAmId,p.phienBan,draft);await refresh();Edit(false)})}>Lưu hiệu chỉnh</button><button type="button" disabled={!!busy} onClick={()=>Edit(false)}>Hủy</button></>:<><p className="max-h-72 overflow-auto whitespace-pre-wrap break-words border p-2">{original?p.noiDungGoc:p.noiDungHieuChinh||p.noiDungGoc}</p><button type="button" className={buttons.secondary} disabled={!!busy} onClick={()=>{D(p.noiDungHieuChinh||p.noiDungGoc);Edit(true)}}>Hiệu chỉnh</button></>}
      <button type="button" className={buttons.primary} disabled={!!busy||editing||hop?.trangThai!=='DA_KET_THUC'} onClick={()=>{if(window.confirm('Đồng ý gửi phiên âm đến Gemini để phân tích?'))run('Gemini đang phân tích…',async()=>{K(await aiApi.analyze(cuocHopId,token,p.phienAmId,p.phienBan));H(await aiApi.history(cuocHopId,token))})}}>Phân tích cuộc họp</button></>}
    </section>
    {k&&<div className="space-y-3"><p className="text-xs">{hoSo.model} · Phiên âm #{hoSo.phienAmId} V{hoSo.phienBan}</p>{transcripts.find(t=>t.phienAmId===hoSo.phienAmId)?.phienBan!==hoSo.phienBan&&<p className="text-amber-700">Kết quả không còn khớp phiên bản hiện tại.</p>}
      {section('Tóm tắt',[k.tomTat])}{section('Thảo luận',k.thaoLuan)}{section('Kết luận dự kiến',k.quyetDinhDuKien)}{section('Vấn đề tồn đọng',k.vanDeTonDong)}{section('Thông tin thiếu',k.thongTinThieu)}
      <h4 className="font-semibold">Nhiệm vụ</h4>{k.nhiemVu?.map((n,i)=><div key={i} className="border p-2">{n.noiDung}<p>{n.phuTrach||'Chưa xác định'} · {n.thoiHan||'Chưa xác định thời hạn'}</p></div>)}
      <h4 className="font-semibold">Đối chiếu nguồn dữ liệu</h4>{hoSo.doiChieu?.map((d,i)=><div key={i} className="border p-2 space-y-1"><strong>{d.truong} · {d.trangThai}</strong><p className="whitespace-pre-wrap">AI: {d.ai??'Chưa có'}</p><p className="whitespace-pre-wrap">Hệ thống: {d.heThong??'Chưa có'}</p></div>)}
    </div>}
    <section className="space-y-2"><h4 className="font-semibold">Lịch sử phân tích (20 gần nhất)</h4>{history.map(h=><button type="button" key={h.ketQuaAiId} className={buttons.secondary+' w-full'} disabled={!!busy} onClick={()=>run('Đang đọc hồ sơ…',async()=>K(await aiApi.detail(cuocHopId,token,h.ketQuaAiId)))}>#{h.ketQuaAiId} · {h.thoiGianKetThuc}</button>)}</section>
  </div>
}
