import SongGhiAm from './SongGhiAm.jsx'
import { useEffect, useRef, useState } from 'react'
import { buttons } from './styles.js'
const LIMIT=10*1024*1024
export default function GhiAmTrinhDuyet({disabled,onFile,onStatusChange}){
 const [status,S]=useState('idle'),[consent,C]=useState(false),[error,E]=useState(''),[preview,P]=useState('')
 const [mic,setMic]=useState(null)
 useEffect(()=>{onStatusChange?.(status)},[status,onStatusChange])
 const rec=useRef(null),stream=useRef(null),alive=useRef(true),url=useRef(''),timer=useRef(null)
 const release=()=>{clearTimeout(timer.current);stream.current?.getTracks().forEach(t=>t.stop());stream.current=null}
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;const r=rec.current;if(r&&r.state!=='inactive'){r.onstop=null;r.stop()}release();if(url.current)URL.revokeObjectURL(url.current)}},[])
 useEffect(()=>{if(status==='idle')return;const warn=e=>{e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[status])
 async function start(){
  if(disabled||!consent||status!=='idle')return
  E('');S('requesting')
  try{
   if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Cần trình duyệt hỗ trợ microphone trên HTTPS hoặc localhost.')
   const s=await navigator.mediaDevices.getUserMedia({audio:true})
   if(!alive.current){s.getTracks().forEach(t=>t.stop());return}
   stream.current=s
   const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg;codecs=opus'].find(x=>MediaRecorder.isTypeSupported(x))
   if(!mime)throw Error('Không có định dạng ghi âm tương thích.')
   const r=new MediaRecorder(s,{mimeType:mime,audioBitsPerSecond:64000});rec.current=r
   const chunks=[];let size=0,failed=false
   r.ondataavailable=e=>{if(e.data.size){size+=e.data.size;if(size<=LIMIT)chunks.push(e.data);else{failed=true;if(r.state!=='inactive')r.stop()}}}
   r.onerror=()=>{failed=true;if(r.state!=='inactive')r.stop();else{release();if(alive.current){S('idle');E('Ghi âm bị gián đoạn.')}}}
   r.onstop=()=>{release();if(!alive.current)return;S('idle');if(failed||!size||size>LIMIT){E('Bản ghi lỗi hoặc vượt 10 MB. Hãy ghi đoạn ngắn hơn.');return}
    const type=r.mimeType.split(';')[0],ext=type==='audio/mp4'?'m4a':type==='audio/ogg'?'ogg':'webm'
    const file=new File(chunks,'ghi-am-'+Date.now()+'.'+ext,{type})
    if(url.current)URL.revokeObjectURL(url.current)
    url.current=URL.createObjectURL(file);P(url.current);onFile(file)
   }
   r.start(1000);setMic(s);S('recording');timer.current=setTimeout(()=>{if(r.state!=='inactive')r.stop()},600000)
  }catch(e){release();if(alive.current){E(e.message);S('idle')}}
 }
 return <div className="space-y-2 rounded-lg border p-3">
  <h4 className="font-semibold">Ghi âm trực tiếp</h4>
  <label className="flex gap-2"><input type="checkbox" checked={consent} disabled={status!=='idle'} onChange={e=>C(e.target.checked)}/> Tôi có quyền ghi âm và đã thông báo cho người tham dự.</label>
  <div className="flex flex-wrap gap-2">
   {status==='idle'?<button type="button" className={buttons.primary} disabled={disabled||!consent} onClick={start}>Bắt đầu ghi âm</button>:status==='requesting'?<span>Đang xin quyền microphone…</span>:<>
   <SongGhiAm stream={mic} tamDung={status==='paused'}/>
   <span role="status">{status==='paused'?'Tạm dừng':'● Đang ghi âm'}</span>
   <button type="button" className={buttons.secondary} onClick={()=>{const r=rec.current;if(r?.state==='recording'){r.pause();S('paused')}else if(r?.state==='paused'){r.resume();S('recording')}}}>{status==='paused'?'Tiếp tục':'Tạm dừng'}</button>
   <button type="button" className={buttons.secondary} onClick={()=>{if(rec.current&&rec.current.state!=='inactive')rec.current.stop()}}>Kết thúc</button></>}
  </div>
  <p className="text-xs text-slate-500">Tự dừng sau 10 phút kể cả thời gian tạm dừng, tối đa 10 MB. Không đóng panel khi đang ghi hoặc trước khi tải bản ghi. Nghe lại và xác nhận gửi Gemini sau khi dừng.</p>
  {preview&&<audio controls src={preview} className="w-full"/>}
  {error&&<p role="alert" className="text-rose-700">{error}</p>}
 </div>
}
