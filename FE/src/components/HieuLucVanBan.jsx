import TepChinhThuc from './TepChinhThuc.jsx'
import TepHoSo from './TepHoSo.jsx'
import DeNghiSauPhatHanh from './DeNghiSauPhatHanh.jsx'
import FilePen from 'lucide-react/dist/esm/icons/file-pen.mjs'
import FilePlus from 'lucide-react/dist/esm/icons/file-plus.mjs'
import FileX from 'lucide-react/dist/esm/icons/file-x.mjs'
import SoSanhPhatHanh from './SoSanhPhatHanh.jsx'
import { useEffect, useRef, useState } from 'react'
import { useDongBoDuLieu } from '../services/useDongBoDuLieu.js'
import { goiApi, docPhanHoiJson } from '../api/apiClient.js'
import { NoiDungSoanThao } from './SoanThaoVanBan.jsx'
import { LOP_TRUONG, LOP_NUT_CHINH, LOP_NUT_PHU } from './giaoDienPhongHop.js'

const TAC_VU = {
  DINH_CHINH: { icon: FilePen, moTa: 'Sửa sai sót, lưu phiên bản mới.' },
  THAY_THE: { icon: FilePlus, moTa: 'Phát hành bản thay thế, giữ lịch sử.' },
  THU_HOI: { icon: FileX, moTa: 'Ngừng hiệu lực, không xóa bản gốc.' },
}

const TEN = { PHAT_HANH: 'Phát hành lần đầu', DINH_CHINH: 'Đính chính', THAY_THE: 'Thay thế', THU_HOI: 'Thu hồi' }

export function nhanHieuLuc(vanBan, macDinh = 'Đã phát hành') {
  const hl = vanBan?.hieuLuc
  if (!hl) return macDinh
  return hl.trangThai === 'DA_THU_HOI' ? 'Đã thu hồi' : `Hiện hành · Bản ${hl.phienBan}`
}

export default function HieuLucVanBan({ vanBan, loai, cuocHopId, token, onDaXuLy }) {
  const phienDongBo = useDongBoDuLieu()
  const hl = vanBan?.hieuLuc
  const [tuKhoa, setTuKhoa] = useState('')
  const [dangMo, setDangMo] = useState(false)
  const [phienMo, setPhienMo] = useState(null)
  const [quyen, setQuyen] = useState(null)
  const [loiQuyen, setLoiQuyen] = useState('')
  const [lanQuyen, setLanQuyen] = useState(0)
  const khoaGui = useRef(false)
  const coHieuLuc = Boolean(hl)
  const url = `/api/cuoc-hop/${cuocHopId}/van-ban/${loai}/sau-phat-hanh`
  useEffect(()=>{setQuyen(null);setDangMo(false);setPhienMo(null);setLoi('');setThongBao('')},[url,token])
  useEffect(() => {
    setLoiQuyen('')
    if (!coHieuLuc || !token || !cuocHopId || !loai) return
    const c = new AbortController()
    goiApi(url + '/quyen', { token, signal: c.signal })
      .then(r => docPhanHoiJson(r, 'Không kiểm tra được quyền điều chỉnh.'))
      .then(q => { if (!c.signal.aborted) setQuyen(q) })
      .catch(e => { if (!c.signal.aborted) { setQuyen(null);setLoiQuyen(e.message) } })
    return () => c.abort()
  }, [url, token, coHieuLuc, lanQuyen, phienDongBo])
  const [thaoTac, setThaoTac] = useState('DINH_CHINH')
  const [dangGui, setDangGui] = useState(false)
  const [loi, setLoi] = useState('')
  const [thongBao, setThongBao] = useState('')
  if (!hl) return null
  const loc = tuKhoa.trim().toLocaleLowerCase('vi')
  const lichSu = (hl.lichSu ?? []).filter(m =>
    !loc || ['Bản ' + m.phienBan, TEN[m.thaoTac], m.hoTen, m.lyDo, m.tieuDe, m.thoiDiem]
      .join(' ').toLocaleLowerCase('vi').includes(loc))
  const daThuHoi = hl.trangThai === 'DA_THU_HOI'
  const hanhDong = thaoTac
  const deNghi = !quyen?.dieuChinh && quyen?.deNghi
  const duocThaoTac = quyen?.dieuChinh || deNghi
  const phienCu = dangMo && phienMo !== hl.phienBan
  const moBieuMau = tacVu => {
    setThaoTac(tacVu); setPhienMo(hl.phienBan); setDangMo(true); setLoi(''); setThongBao('')
  }
  async function gui(event) {
    event.preventDefault()
    if (khoaGui.current || phienCu || !duocThaoTac) return
    const form = new FormData(event.currentTarget)
    if (!String(form.get('lyDo') || '').trim()) { setLoi('Nhập lý do điều chỉnh.'); return }
    const tep = deNghi ? null : form.get('tep')
    const coTep = Boolean(tep?.name)
    if (coTep && (!/\.(pdf|docx)$/i.test(tep.name) || tep.size <= 0 || tep.size > 10 * 1024 * 1024 || tep.name.length > 180)) {
      setLoi('Chọn tệp PDF hoặc Word (.docx) tối đa 10 MB, tên tối đa 180 ký tự.'); return
    }
    if (!window.confirm(deNghi ? 'Gửi đề nghị riêng cho chủ trì? Văn bản chưa thay đổi hiệu lực.' :
      `Xác nhận ${TEN[hanhDong].toLowerCase()} bản ${hl.phienBan}? Người được đọc văn bản sẽ nhận thông báo. Hồ sơ đã đóng sẽ cần được xác nhận lại.`)) return
    khoaGui.current = true
    setDangGui(true); setLoi(''); setThongBao('')
    try {
      const yeuCau = { thaoTac: hanhDong, lyDo: form.get('lyDo'), tieuDe: form.get('tieuDe'),
        noiDung: form.get('noiDung'), phienBan: phienMo }
      const payload = { token, method: 'POST' }
      if (coTep) {
        const body = new FormData()
        body.append('yeuCau', new Blob([JSON.stringify(yeuCau)], {type: 'application/json'}))
        body.append('tep', tep)
        payload.body = body
      } else payload.duLieu = yeuCau
      const response = await goiApi(url + (deNghi ? '/de-nghi' : ''), payload)
      const duLieu = await docPhanHoiJson(response, 'Không thể điều chỉnh văn bản')
      if (!deNghi) onDaXuLy?.(duLieu)
      setDangMo(false)
      setThongBao(deNghi ? 'Đã gửi đề nghị cho chủ trì. Văn bản vẫn giữ nguyên hiệu lực.' : 'Đã ghi nhận điều chỉnh và lưu lịch sử.')
    } catch (error) { setLoi(error.message + (error.status ? ' (HTTP ' + error.status + ')' : '')) }
    finally { khoaGui.current = false; setDangGui(false) }
  }
  const mocHienTai = hl.lichSu?.find(lan=>lan.phienBan===hl.phienBan)
  const nhanTep = lan => lan.thaoTac === 'THU_HOI' ? 'Thông báo / quyết định thu hồi' : 'Tệp văn bản phiên bản ' + lan.phienBan
  const hienTep = lan => <TepHoSo
    duongDan={url + '/tep/' + lan.phienBan} token={token}
    ten={lan.tep.tenTep} dinhDang={lan.tep.tenTep.split('.').at(-1).toLowerCase()}
    tomTat={<div data-giao-dien={import.meta.env.DEV ? 'components/HieuLucVanBan.jsx' : undefined} className="min-w-0 flex-1"><p className="font-medium text-sm">{nhanTep(lan)}</p><p className="text-xs break-all opacity-75">{lan.tep.tenTep}</p></div>}/>
  return <section data-giao-dien={import.meta.env.DEV ? 'components/HieuLucVanBan.jsx' : undefined} className="space-y-4 rounded-xl border border-slate-200 p-3 phong-toi:border-phong-vien" aria-label="Hiệu lực và lịch sử văn bản">
    <div className="flex flex-wrap items-center gap-2">
      <strong className="text-base">Quản lý sau phát hành</strong>
      <span className={`rounded-md px-2 py-1 text-xs font-semibold ${daThuHoi ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>{nhanHieuLuc(vanBan)}</span>
    </div>
    {daThuHoi && <p className="text-sm font-medium text-rose-700 phong-toi:text-phong-do">Văn bản đã thu hồi, không còn hiệu lực. Bản trước và tệp gốc chỉ dùng để tra cứu lịch sử.</p>}
    {!daThuHoi && hl.phienBan > 1 && <p className="text-sm">Tệp đính kèm ban đầu thuộc bản 1; không phải tài liệu của phiên bản mới.</p>}
    {loiQuyen && <p role="status" className="text-sm">{loiQuyen} <button type="button" className="underline" onClick={()=>setLanQuyen(n=>n+1)}>Kiểm tra lại quyền</button></p>}
    {token && loai && cuocHopId && <TepChinhThuc key={JSON.stringify([cuocHopId, loai, hl.phienBan, token])}
      token={token} cuocHopId={cuocHopId} loai={loai} hl={hl}/>}
    {mocHienTai?.tep && <div className="space-y-2 rounded-lg border border-slate-200 p-3">
      {hienTep(mocHienTai)}
      <p className="text-xs opacity-75">Tệp đính kèm quyết định; chưa xác minh chữ ký hoặc đối chiếu nội dung tự động.</p>
    </div>}
    {thongBao && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{thongBao}</p>}
    {quyen?.dieuChinh && <DeNghiSauPhatHanh key={url + token} url={url} token={token}/>}
    {duocThaoTac && <div className="space-y-3 rounded-lg border border-slate-200 p-3">
      <h4 className="font-semibold">{deNghi ? 'Gửi yêu cầu điều chỉnh / thu hồi' : 'Quyết định điều chỉnh / thu hồi'}</h4>
      <p className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">{deNghi ? 'Đề nghị gửi đến chủ trì qua thông báo nội bộ, không tự thay đổi văn bản.' : 'Kiểm tra nội dung, ghi chú gốc và kết quả đã chốt. Không thay đổi kết quả bầu chọn hoặc biểu quyết.'}</p>
      <div className="grid gap-2">
        {(daThuHoi ? ['THAY_THE'] : ['DINH_CHINH','THAY_THE','THU_HOI']).map(t => {
          const Icon = TAC_VU[t].icon
          const selected = dangMo && hanhDong===t && !phienCu
          return <button key={t} type="button" disabled={dangGui}
            aria-pressed={selected} className={`flex items-start gap-3 rounded-lg border p-3 text-left transition disabled:opacity-50 ${selected?'border-teal-600 ring-1 ring-teal-600':'border-slate-200 hover:border-teal-500 phong-toi:border-phong-vien'} ${t==='THU_HOI'?'text-rose-700 phong-toi:text-phong-do':''}`}
            onClick={()=>{if(selected) return; if(dangMo && !window.confirm('Bỏ nội dung biểu mẫu đang nhập để chọn thao tác khác?')) return; moBieuMau(t)}}>
            <Icon size={19} className="shrink-0 mt-0.5" aria-hidden="true"/>
            <span><strong className="block text-sm">{deNghi?'Yêu cầu ':''}{TEN[t].toLowerCase()}</strong>
              <span className="block mt-1 text-xs opacity-75">{TAC_VU[t].moTa}</span></span>
          </button>
        })}
      </div>
      {dangMo && <form className="space-y-3" onSubmit={gui} key={phienMo + ':' + hanhDong}>
        <p className="font-medium">{deNghi ? 'Đề nghị ' : ''}{TEN[hanhDong]} · Bản {phienMo}</p>
        {phienCu && <p role="alert" className="text-rose-700">Văn bản đã thay đổi phiên bản. Đóng biểu mẫu và chọn lại sau khi đối chiếu bản mới.</p>}
        <fieldset disabled={dangGui || phienCu} className="space-y-3">
          <label className="block text-sm font-medium">{deNghi ? 'Nội dung cần xử lý và lý do (bắt buộc)' : 'Lý do bắt buộc'}<textarea name="lyDo" className={LOP_TRUONG} placeholder={deNghi?'Ghi rõ mục cần sửa, lý do và nội dung mong muốn…':'Ghi rõ căn cứ điều chỉnh…'} required maxLength={1000} rows={3}/></label>
          {!deNghi && hanhDong !== 'THU_HOI' && <>
            <label className="block text-sm font-medium">Tiêu đề bản mới<input className={LOP_TRUONG} name="tieuDe" defaultValue={hl.tieuDe} required maxLength={255}/></label>
            <label className="block text-sm font-medium">Toàn bộ nội dung hiện hành mới<textarea className={LOP_TRUONG} name="noiDung" defaultValue={hl.noiDung ?? hl.lichSu?.findLast(m => m.noiDung)?.noiDung ?? ''} required maxLength={200000} rows={12}/></label>
          </>}
          {!deNghi && <label className="block rounded-lg border border-slate-200 p-3 text-sm font-medium">
            {hanhDong==='THU_HOI' ? 'Tệp thông báo / quyết định thu hồi' : 'Tệp văn bản mới đính kèm'} (không bắt buộc)
            <input name="tep" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="mt-2 block w-full text-sm"/>
            <span className="mt-1 block text-xs font-normal text-slate-600">PDF hoặc Word (.docx), tối đa 10 MB. Tệp gắn với phiên bản này, không ghi đè bản trước. {hanhDong!=='THU_HOI' && 'Nội dung bên trên vẫn phải được kiểm tra và khớp văn bản tải lên.'}</span>
          </label>}
          {!deNghi && hanhDong==='THU_HOI' && <p className="text-sm text-rose-700">Văn bản ngừng hiệu lực. Bản gốc vẫn được giữ để tra cứu; muốn sử dụng lại phải phát hành bản thay thế.</p>}
          <button type="submit" disabled={dangGui || phienCu} className={LOP_NUT_CHINH}>{dangGui ? 'Đang xử lý…' : deNghi ? 'Gửi đề nghị cho chủ trì' : 'Xác nhận ' + TEN[hanhDong].toLowerCase()}</button>
        </fieldset>
        {loi && <p role="alert" className="text-sm text-rose-700">{loi}</p>}
        <button type="button" disabled={dangGui} className={LOP_NUT_PHU} onClick={()=>{setDangMo(false);setLoi('')}}>Đóng biểu mẫu</button>
      </form>}
    </div>}
    {!hl.lichSu?.length && <p className="text-xs text-slate-600">Bản 1 · Phát hành lần đầu. Chưa có điều chỉnh.</p>}
    {hl.lichSu?.length > 1 && <SoSanhPhatHanh key={hl.phienBan} lichSu={hl.lichSu}/>}
    {hl.lichSu?.length > 0 && <details className="rounded-lg border p-3 phong-toi:border-phong-vien" open>
      <summary className="cursor-pointer font-semibold">Lịch sử sau phát hành ({hl.lichSu.length} mốc)</summary>
      <input type="search" className={LOP_TRUONG} aria-label="Tìm trong lịch sử phát hành"
        placeholder="Tìm bản, thao tác, người xử lý, lý do…" value={tuKhoa} onChange={e=>setTuKhoa(e.target.value)}/>
      {!lichSu.length && <p role="status">Không có mốc phù hợp.</p>}
      <ol className="mt-3 space-y-3">
        {lichSu.reverse().map(lan => <li key={lan.phienBan} className="border-s-2 border-slate-300 ps-3">
          <p className="font-medium">Bản {lan.phienBan} · {TEN[lan.thaoTac] ?? lan.thaoTac} {lan.phienBan !== hl.phienBan && '· Lưu lịch sử'}</p>
          <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">{[lan.hoTen, lan.thoiDiem && new Date(lan.thoiDiem).toLocaleString('vi-VN')].filter(Boolean).join(' · ')}</p>
          {lan.lyDo && <p className="mt-1 text-sm">Lý do: {lan.lyDo}</p>}
          {lan.tep && lan.phienBan !== hl.phienBan && <div className="mt-2 text-sm">
            {hienTep(lan)}
            <details className="text-xs"><summary>Mã kiểm tra SHA-256</summary><code className="break-all">{lan.tep.sha256}</code></details>
          </div>}
          {lan.noiDung && <details className="mt-2 text-sm"><summary className="cursor-pointer">Xem nội dung phiên bản</summary>
            <p className="my-2 font-semibold">{lan.tieuDe}</p><NoiDungSoanThao noiDung={lan.noiDung} /></details>}
        </li>)}
      </ol>
    </details>}
    {loi && !dangMo && <p role="alert" className="text-sm text-rose-700">{loi}</p>}
  </section>
}
