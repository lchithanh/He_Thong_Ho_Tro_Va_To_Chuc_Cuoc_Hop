
// AI requests are scoped to a meeting; avoid global refresh while taking notes.
async function request(id, token, path, options = {}) {
  const headers = new Headers(options.headers)
  headers.set('Authorization', 'Bearer ' + token)
  let response
  try {
    response = await fetch('/api/ai/cuoc-hop/' + encodeURIComponent(id) + path, {...options, headers})
  } catch (cause) {
    if (cause?.name === 'AbortError') throw cause
    throw new Error('Không kết nối được máy chủ eMeeting. Kiểm tra mạng hoặc Backend. [EM_CONNECTION]')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const message = data?.detail || data?.message || 'Máy chủ không trả về thông tin lỗi AI. Kiểm tra Backend.'
    const codes = [data?.code, data?.providerStatus ? 'Gemini HTTP ' + data.providerStatus : 'HTTP ' + response.status].filter(Boolean)
    const error = new Error(message + ' [' + codes.join(' · ') + ']')
    error.status = response.status
    error.code = data?.code
    throw error
  }
  return data
}
const json = (method, data) => ({method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(data)})
export const aiApi = {
  startSummary: (id,t,nguon,taoLai=false) => request(id,t,'/tong-hop-ghi-chu/tac-vu',json('POST',{nguon,dongY:true,taoLai})),
  summaryJob: (id,t,signal) => request(id,t,'/tong-hop-ghi-chu/tac-vu',{signal}),
  startMinutes: (id,t,cheDo='NHANH',taoLai=false) => request(id,t,'/bien-ban/tac-vu',json('POST',{dongYGuiAI:cheDo!=='HE_THONG',cheDo,taoLai})),
  minutesJob: (id,t,signal) => request(id,t,'/bien-ban/tac-vu',{signal}),
  summarize: (id,t,nguon,taoLai=false) => request(id,t,'/tong-hop-ghi-chu',json('POST',{nguon,dongY:true,taoLai})),
  saveSummaryDraft: (id,t,k) => request(id,t,'/tong-hop-ghi-chu/'+encodeURIComponent(k)+'/nhap',{method:'POST'}),
  summaryDraft: (id,t) => request(id,t,'/tong-hop-ghi-chu/nhap'),
  minutesFromSummary: (id,t) => request(id,t,'/tong-hop-ghi-chu/nhap/soan-bien-ban',{method:'POST'}),
  summaryHistory: (id,t) => request(id,t,'/tong-hop-ghi-chu'),
  recordings: (id,t) => request(id,t,'/ghi-am'),
  transcripts: (id,t) => request(id,t,'/phien-am'),
  upload: (id,t,file) => { const body = new FormData(); body.append('file',file); body.append('dongYGuiAi','true'); return request(id,t,'/ghi-am',{method:'POST',body}) },
  transcribe: (id,t,g) => request(id,t,'/ghi-am/'+g+'/phien-am',{method:'POST'}),
  edit: (id,t,p,version,text) => request(id,t,'/phien-am/'+p,json('PUT',{phienBan:version,noiDungHieuChinh:text})),
  analyze: (id,t,p,version) => request(id,t,'/phan-tich',json('POST',{phienAmId:p,phienBan:version,dongYPhanTich:true})),
  history: (id,t,page=0) => request(id,t,'/phan-tich?page='+page),
  detail: (id,t,k) => request(id,t,'/phan-tich/'+k),
  createMinutesDraft: (id,t,cheDo='NHANH',taoLai=false) => request(id,t,'/bien-ban/du-thao',json('POST',{dongYGuiAI:cheDo!=='HE_THONG',cheDo,taoLai})),
  minutesDraftHistory: (id,t) => request(id,t,'/bien-ban/du-thao'),
}
