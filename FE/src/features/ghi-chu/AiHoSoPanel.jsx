import { useCallback, useEffect, useRef, useState } from 'react'
import { aiApi } from '../../api/aiApi.js'
import PhienAmHieuChinh from './PhienAmHieuChinh.jsx'
import GhiAmTrinhDuyet from './GhiAmTrinhDuyet.jsx'
import { buttons, field } from './styles.js'

export default function AiHoSoPanel({cuocHopId, token, hop, thanhVien = [], onChenGhiChu}) {
  const [recordings,R]=useState([]), [transcripts,T]=useState([]), [history,H]=useState([])
  const [selected,S]=useState(null), [result,K]=useState(null), [draft,D]=useState('')
  const [file,F]=useState(null), [consent,C]=useState(false), [busy,B]=useState(''), [error,E]=useState('')
  const [notice,N]=useState('')
  const [insert,I]=useState(null)
  const nhan = new Set((insert?.text ?? '').split(/\r?\n/).filter(d=>d.includes(':'))
    .map(d=>d.split(':',1)[0].trim().toLocaleLowerCase('vi')))
  const goiYTen = [...new Set(thanhVien.map(n=>n.hoTen).filter(ten=>ten && nhan.has(ten.toLocaleLowerCase('vi'))))]
  const openInsert=(text,source,metadata)=>I({text,source,metadata})
  const [elapsed,Elapsed]=useState(0)
  useEffect(()=>{if(!busy){Elapsed(0);return}const start=Date.now();Elapsed(0);const timer=setInterval(()=>Elapsed(Math.floor((Date.now()-start)/1000)),1000);return()=>clearInterval(timer)},[busy])
  useEffect(()=>{if(!notice)return;const t=setTimeout(()=>N(''),5000);return()=>clearTimeout(t)},[notice])
  const [editing,Edit]=useState(false), [original,O]=useState(false)
  const lock=useRef(false), alive=useRef(true)
  const p=transcripts.find(x=>x.phienAmId===selected)
  const run=async(label,fn)=>{if(lock.current)return;lock.current=true;B(label);E('');N('');try{await fn()}catch(e){if(alive.current)E(e.message)}finally{lock.current=false;if(alive.current)B('')}}
  const refresh = useCallback(async () => {
    const [r, t, h] = await Promise.all([
      aiApi.recordings(cuocHopId, token),
      aiApi.transcripts(cuocHopId, token),
      aiApi.history(cuocHopId, token),
    ])
    if (!alive.current) return
    R(r)
    T(t)
    H(h)
    S(old => t.some(x => x.phienAmId === old) ? old : t.at(-1)?.phienAmId ?? null)
  }, [cuocHopId, token])
  useEffect(() => {
    alive.current = true
    run('Đang tải…', refresh)
    return () => { alive.current = false }
  }, [cuocHopId, token, refresh])
  const choose=id=>{S(id);Edit(false);O(false)}
  const section=(title,items)=> <section className="space-y-1"><h4 className="font-semibold">{title}</h4>{items?.length?items.map((x,i)=><p key={i} className="whitespace-pre-wrap text-sm">{x}</p>):<p className="text-xs text-slate-500">Không có nội dung</p>}</section>
  const hoSo=result?.hoSo, k=hoSo?.ketQua
  const canhBao=(k?.thongTinThieu||[]).filter(x=>x.startsWith("[CAN_RA_SOAT]"))
  return <div className="space-y-4 text-sm">
    <div><h3 className="font-bold text-teal-700 phong-toi:text-phong-xanh">Trợ lý Gemini</h3><p className="text-xs text-slate-500">Dự thảo tham khảo, không thay thế văn bản chính thức.</p></div>
    {notice&&<div role="status" className="fixed right-5 top-20 z-50 max-w-sm rounded-lg border border-teal-200 bg-white p-4 text-teal-800 shadow-lg"><strong>{notice}</strong><button type="button" className="ml-3" aria-label="Đóng thông báo" onClick={()=>N('')}>×</button></div>}
    {error&&<p role="alert" className="text-rose-700">{error}</p>}{busy&&<div role="status" className="sticky top-0 z-10 rounded-lg border border-teal-300 bg-white phong-toi:bg-phong-nen p-3 shadow-sm space-y-2">
      <div className="flex items-center gap-2"><span aria-hidden="true" className="h-5 w-5 shrink-0 rounded-full border-2 border-teal-200 border-t-teal-600 motion-safe:animate-spin"/><strong className="flex-1">{busy}</strong><span className="tabular-nums text-xs">{Math.floor(elapsed/60)}:{String(elapsed%60).padStart(2,'0')}</span></div>
      <div aria-hidden="true" className="em-wait-track"/>
      <p className="text-xs text-slate-500">{busy.includes('Gemini')?'Đang chờ phản hồi Gemini. Vui lòng không đóng panel.':'Đang xử lý yêu cầu, vui lòng chờ.'}</p>
    </div>}
    <button type="button" className={buttons.secondary} disabled={!!busy} onClick={()=>run('Đang tải…',refresh)}>Tải lại hồ sơ</button>
    <section className="space-y-2 border-b pb-3"><h4 className="font-semibold">Bản ghi âm</h4>
      <GhiAmTrinhDuyet disabled={!!busy||hop?.trangThai!=='DANG_DIEN_RA'} onFile={f=>{F(f);C(false)}}/>
      {file&&<p className="text-xs break-all">Tệp đã chọn: {file.name}</p>}
      <input type="file" accept="audio/*,.m4a,.webm" disabled={!!busy} onChange={e=>{F(e.target.files?.[0]??null);C(false)}}/>
      <label className="flex gap-2"><input type="checkbox" checked={consent} onChange={e=>C(e.target.checked)}/> Tôi xác nhận có quyền và đồng ý gửi âm thanh đến Gemini.</label>
      <button type="button" className={buttons.primary} disabled={!!busy||!file||!consent||file.size>10485760} onClick={()=>run('Đang tải âm thanh…',async()=>{await aiApi.upload(cuocHopId,token,file);F(null);C(false);await refresh();N('Đã tải bản ghi âm')})}>Tải bản ghi (tối đa 10 MB)</button>
      {file?.size>10485760&&<p role="alert">Tệp vượt quá 10 MB.</p>}
      {recordings.map(r=><div key={r.ghiAmId} className="flex flex-wrap items-center gap-2 border p-2"><span className="min-w-0 flex-1 break-all">{r.tenFile}</span><button type="button" className={buttons.secondary} disabled={!!busy||transcripts.some(t=>t.ghiAmId===r.ghiAmId)} onClick={()=>run('Gemini đang phiên âm…',async()=>{await aiApi.transcribe(cuocHopId,token,r.ghiAmId);await refresh();const list=await aiApi.transcripts(cuocHopId,token);const next=list.find(t=>t.ghiAmId===r.ghiAmId);if(next)choose(next.phienAmId);N('Phiên âm thành công. Hãy kiểm tra nội dung.')})}>{transcripts.some(t=>t.ghiAmId===r.ghiAmId)?'Đã phiên âm':'Phiên âm'}</button></div>)}
    </section>
    <section className="space-y-2 border-b pb-3"><h4 className="font-semibold">Phiên âm</h4>
      <select className={field} value={selected??''} disabled={!!busy||editing} onChange={e=>choose(Number(e.target.value))}><option value="" disabled>Chọn phiên âm</option>{transcripts.map(t=><option key={t.phienAmId} value={t.phienAmId}>#{t.phienAmId} · V{t.phienBan}</option>)}</select>
      {p&&<><p className="text-xs text-teal-700">Phiên âm #{p.phienAmId} · V{p.phienBan} · Đã lưu</p><div className="flex flex-wrap gap-2"><button type="button" className={buttons.secondary} disabled={editing} onClick={()=>O(true)}>Bản gốc</button><button type="button" className={buttons.secondary} disabled={editing} onClick={()=>O(false)}>Bản hiện tại</button></div>
      {editing?<><textarea className={field} rows={8} maxLength={200000} value={draft} onChange={e=>D(e.target.value)}/><div className="space-y-1"><h5 className="text-xs font-semibold">Xem trước phần hiệu chỉnh</h5><PhienAmHieuChinh goc={p.noiDungGoc} hienTai={draft}/></div><button type="button" className={buttons.primary} disabled={!!busy||!draft.trim()} onClick={()=>run('Đang lưu…',async()=>{await aiApi.edit(cuocHopId,token,p.phienAmId,p.phienBan,draft);await refresh();Edit(false);O(false);N('Đã lưu hiệu chỉnh')})}>Lưu hiệu chỉnh</button><button type="button" disabled={!!busy} onClick={()=>Edit(false)}>Hủy</button></>:<>{!original&&p.noiDungHieuChinh?<PhienAmHieuChinh goc={p.noiDungGoc} hienTai={p.noiDungHieuChinh}/>:<p className="max-h-72 overflow-auto whitespace-pre-wrap break-words border p-2">{p.noiDungGoc}</p>}<button type="button" className={buttons.secondary} disabled={!!busy} onClick={()=>{D(p.noiDungHieuChinh||p.noiDungGoc);Edit(true)}}>Hiệu chỉnh</button>
      <button type="button" className={buttons.secondary} disabled={!!busy} onClick={()=>run('Đang sao chép…',async()=>{await navigator.clipboard.writeText(original?p.noiDungGoc:p.noiDungHieuChinh||p.noiDungGoc);N('Đã sao chép phiên âm')})}>Sao chép</button>
      {onChenGhiChu&&<button type="button" className={buttons.secondary} disabled={!!busy} onClick={()=>{openInsert(original?p.noiDungGoc:p.noiDungHieuChinh||p.noiDungGoc,`Phiên âm #${p.phienAmId} · ${original?'Bản gốc':'V'+p.phienBan}`,{phienAmId:p.phienAmId,phienBan:original?1:p.phienBan,ketQuaAiId:null,loai:original?'BAN_GOC':'PHIEN_AM'})}}>Chèn vào ghi chú</button>}</>}
      <button type="button" className={buttons.primary} disabled={!!busy||editing||!['DA_KET_THUC','DANG_DIEN_RA'].includes(hop?.trangThai)} onClick={()=>{if(window.confirm('Đồng ý gửi phiên âm đến Gemini để phân tích?'))run('Gemini đang phân tích…',async()=>{K(await aiApi.analyze(cuocHopId,token,p.phienAmId,p.phienBan));H(await aiApi.history(cuocHopId,token));N('Phân tích hoàn tất')})}}>{hop?.trangThai==='DANG_DIEN_RA'?'Phân tích tạm thời':'Phân tích cuộc họp'}</button></>}
    </section>
    {k&&<div className="space-y-3"><div className="rounded-md border p-2 text-sm font-semibold">{hoSo.cheDoPhanTich==="TAM_THOI"?"Phân tích tạm thời · Trong cuộc họp":hoSo.cheDoPhanTich==="SAU_HOP"?"Phân tích sau cuộc họp":"Phân tích cũ · Chưa lưu chế độ"}</div>{canhBao.length>0&&<div role="alert" className="rounded-md border border-amber-400 bg-amber-50 p-3 text-amber-950 space-y-1"><strong>Nội dung cần rà soát</strong>{canhBao.map((x,i)=><p key={i} className="text-sm">{x.replace(/^\[CAN_RA_SOAT\]\s*/,"")}</p>)}<p className="text-xs">Đây là cảnh báo gợi ý, không tự động loại bỏ dữ liệu.</p></div>}<p className="text-xs text-amber-700">Kết quả tham khảo từ phiên âm đã chọn, không phải kết luận chính thức. Kiểm tra nội dung và nguồn trước khi sử dụng.</p><p className="text-xs">{hoSo.model} · Phiên âm #{hoSo.phienAmId} V{hoSo.phienBan}</p>{transcripts.find(t=>t.phienAmId===hoSo.phienAmId)?.phienBan!==hoSo.phienBan&&<p className="text-amber-700">Kết quả không còn khớp phiên bản hiện tại.</p>}
      {onChenGhiChu&&<div className="flex flex-wrap gap-2">{[['Tóm tắt',k.tomTat],['Thảo luận',k.thaoLuan?.join('\n')],['Kết luận dự kiến',k.quyetDinhDuKien?.join('\n')],['Nhiệm vụ',k.nhiemVu?.map(n=>[n.noiDung,n.phuTrach,n.thoiHan].filter(Boolean).join(' · ')).join('\n')]].filter(([,v])=>v?.trim()).map(([label,value])=><button key={label} type="button" className={buttons.secondary} disabled={!!busy||editing} onClick={()=>openInsert(value,'AI · '+label+' · Phiên âm #'+hoSo.phienAmId+' V'+hoSo.phienBan,{phienAmId:hoSo.phienAmId,phienBan:hoSo.phienBan,ketQuaAiId:result.ketQuaAiId,loai:({'Tóm tắt':'TOM_TAT','Thảo luận':'THAO_LUAN','Kết luận dự kiến':'KET_LUAN_DU_KIEN','Nhiệm vụ':'NHIEM_VU'})[label]})}>Chèn {label.toLowerCase()}</button>)}</div>}
      {section('Tóm tắt',[k.tomTat])}{section('Thảo luận',k.thaoLuan)}{section('Kết luận dự kiến',k.quyetDinhDuKien)}{section('Vấn đề tồn đọng',k.vanDeTonDong)}{section('Thông tin thiếu',k.thongTinThieu)}
      <h4 className="font-semibold">Nhiệm vụ</h4>{k.nhiemVu?.map((n,i)=><div key={i} className="border p-2">{n.noiDung}<p>{n.phuTrach||'Chưa xác định'} · {n.thoiHan||'Chưa xác định thời hạn'}</p></div>)}
      <h4 className="font-semibold">Đối chiếu nguồn dữ liệu</h4>{hoSo.doiChieu?.map((d,i)=><div key={i} className="border p-2 space-y-1"><strong>{d.truong} · {d.trangThai}</strong><p className="whitespace-pre-wrap">AI: {d.ai??'Chưa có'}</p><p className="whitespace-pre-wrap">Hệ thống: {d.heThong??'Chưa có'}</p></div>)}
    </div>}
    {insert&&<div role="dialog" aria-label="Chọn nội dung chèn" className="rounded-lg border border-teal-400 p-3 space-y-2">
      <h4 className="font-semibold">Chọn nội dung chèn vào ghi chú</h4><p className="text-xs">{insert.source}</p>
      <p className="text-xs text-amber-700">Kiểm tra và xóa phần không liên quan. Nội dung AI không tự động trở thành kết luận của chủ trì.</p>
      <textarea className={field} rows={6} value={insert.text} onChange={e=>I(old=>({...old,text:e.target.value}))}/>
      {!!goiYTen.length && <label className="block text-xs">Người phát biểu theo nhãn trong văn bản
        <select className={field} value={goiYTen.includes(insert.ten)?insert.ten:''} onChange={e=>I(old=>({...old,ten:e.target.value}))}>
          <option value="">Giữ người đang chọn</option>
          {goiYTen.map(ten=><option key={ten}>{ten}</option>)}
        </select>
      </label>}
      <p className="text-xs">{insert.text.length}/4000 ký tự tối đa mỗi ghi chú</p>
      <div className="flex flex-wrap gap-2"><button type="button" className={buttons.primary} disabled={!!busy||!insert.text.trim()||insert.text.length>4000||!onChenGhiChu} onClick={()=>{if(onChenGhiChu(insert.text.trim(),insert.metadata,goiYTen.includes(insert.ten)?insert.ten:'')===false){E('Nội dung sau khi chèn vượt 4000 ký tự. Hãy rút gọn hoặc lưu ghi chú đang soạn trước.');return}I(null);E('');N('Đã chèn vào ô ghi chú. Kiểm tra trước khi lưu.')}}>Xác nhận chèn</button><button type="button" className={buttons.secondary} onClick={()=>I(null)}>Hủy</button></div>
    </div>}
    <section className="space-y-2"><h4 className="font-semibold">Lịch sử phân tích (20 gần nhất)</h4>{history.map(h=><button type="button" key={h.ketQuaAiId} className={buttons.secondary+' w-full'} disabled={!!busy} onClick={()=>run('Đang đọc hồ sơ…',async()=>K(await aiApi.detail(cuocHopId,token,h.ketQuaAiId)))}>#{h.ketQuaAiId} · {h.thoiGianKetThuc}</button>)}</section>
  </div>
}
