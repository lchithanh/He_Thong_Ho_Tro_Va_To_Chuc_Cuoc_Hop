import TepChinhThuc from './TepChinhThuc.jsx'
import SoSanhPhatHanh from './SoSanhPhatHanh.jsx'
import { useState } from 'react'
import { goiApi, docPhanHoiJson } from '../api/apiClient.js'
import { NoiDungSoanThao } from './SoanThaoVanBan.jsx'
import { LOP_TRUONG, LOP_NUT_CHINH, LOP_NUT_PHU } from './giaoDienPhongHop.js'

const TEN = { PHAT_HANH: 'Phát hành lần đầu', DINH_CHINH: 'Đính chính', THAY_THE: 'Thay thế', THU_HOI: 'Thu hồi' }

export function nhanHieuLuc(vanBan, macDinh = 'Đã phát hành') {
  const hl = vanBan?.hieuLuc
  if (!hl) return macDinh
  return hl.trangThai === 'DA_THU_HOI' ? 'Đã thu hồi' : `Hiện hành · Bản ${hl.phienBan}`
}

export default function HieuLucVanBan({ vanBan, loai, cuocHopId, token, choPhepDieuChinh = false, onDaXuLy }) {
  const hl = vanBan?.hieuLuc
  const [tuKhoa, setTuKhoa] = useState('')
  const [dangMo, setDangMo] = useState(false)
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
  const hanhDong = daThuHoi ? 'THAY_THE' : thaoTac
  async function gui(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (!window.confirm(`Xác nhận ${TEN[hanhDong].toLowerCase()} văn bản? Người được đọc văn bản sẽ nhận thông báo.`)) return
    setDangGui(true); setLoi(''); setThongBao('')
    try {
      const response = await goiApi(`/api/cuoc-hop/${cuocHopId}/van-ban/${loai}/sau-phat-hanh`, {
        token, method: 'POST', duLieu: { thaoTac: hanhDong, lyDo: form.get('lyDo'), tieuDe: form.get('tieuDe'),
          noiDung: form.get('noiDung'), phienBan: hl.phienBan },
      })
      const duLieu = await docPhanHoiJson(response, 'Không thể điều chỉnh văn bản')
      onDaXuLy?.(duLieu)
      setDangMo(false); setThongBao('Đã ghi nhận điều chỉnh và lưu lịch sử.')
    } catch (error) { setLoi(error.message) }
    finally { setDangGui(false) }
  }
  return <section className="space-y-3 rounded-xl border border-slate-200 p-3 phong-toi:border-phong-vien" aria-label="Hiệu lực và lịch sử văn bản">
    <div className="flex flex-wrap items-center gap-2">
      <strong>Hiệu lực văn bản</strong>
      <span className={`rounded-md px-2 py-1 text-xs font-semibold ${daThuHoi ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>{nhanHieuLuc(vanBan)}</span>
    </div>
    {daThuHoi && <p className="text-sm font-medium text-rose-700 phong-toi:text-phong-do">Văn bản đã thu hồi, không còn hiệu lực. Bản trước và tệp gốc chỉ dùng để tra cứu lịch sử.</p>}
    {!daThuHoi && hl.phienBan > 1 && <p className="text-sm">Tệp đính kèm ban đầu thuộc bản 1. PDF chính thức được lưu riêng theo từng phiên bản.</p>}
    {token && loai && cuocHopId && <TepChinhThuc key={JSON.stringify([cuocHopId, loai, hl.phienBan, token])}
      token={token} cuocHopId={cuocHopId} loai={loai} hl={hl}/>}
    {hl.lichSu?.length > 1 && <SoSanhPhatHanh key={hl.phienBan} lichSu={hl.lichSu}/>}
    {hl.lichSu?.length > 0 && <details className="rounded-lg border p-3 phong-toi:border-phong-vien">
      <summary className="cursor-pointer font-semibold">Lịch sử sau phát hành ({hl.lichSu.length} mốc)</summary>
      <input type="search" className={LOP_TRUONG} aria-label="Tìm trong lịch sử phát hành"
        placeholder="Tìm bản, thao tác, người xử lý, lý do…" value={tuKhoa} onChange={e=>setTuKhoa(e.target.value)}/>
      {!lichSu.length && <p role="status">Không có mốc phù hợp.</p>}
      <ol className="mt-3 space-y-3">
        {lichSu.reverse().map(lan => <li key={lan.phienBan} className="border-s-2 border-slate-300 ps-3">
          <p className="font-medium">Bản {lan.phienBan} · {TEN[lan.thaoTac] ?? lan.thaoTac} {lan.phienBan !== hl.phienBan && '· Lưu lịch sử'}</p>
          <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">{[lan.hoTen, lan.thoiDiem && new Date(lan.thoiDiem).toLocaleString('vi-VN')].filter(Boolean).join(' · ')}</p>
          {lan.lyDo && <p className="mt-1 text-sm">Lý do: {lan.lyDo}</p>}
          {lan.noiDung && <details className="mt-2 text-sm"><summary className="cursor-pointer">Xem nội dung phiên bản</summary>
            <p className="my-2 font-semibold">{lan.tieuDe}</p><NoiDungSoanThao noiDung={lan.noiDung} /></details>}
        </li>)}
      </ol>
    </details>}
    {choPhepDieuChinh && <>
      <button type="button" className={LOP_NUT_PHU} aria-expanded={dangMo} onClick={() => {setDangMo(v => !v); setLoi('')}}>{dangMo ? 'Đóng biểu mẫu' : 'Điều chỉnh sau phát hành'}</button>
      {dangMo && <form className="space-y-3" onSubmit={gui} key={hl.phienBan}>
        <label className="block text-sm font-medium">Thao tác
          <select className={LOP_TRUONG} value={hanhDong} onChange={e => setThaoTac(e.target.value)}>
            {!daThuHoi && <><option value="DINH_CHINH">Đính chính</option><option value="THU_HOI">Thu hồi</option></>}
            <option value="THAY_THE">Phát hành thay thế</option>
          </select>
        </label>
        <label className="block text-sm font-medium">Lý do bắt buộc<textarea name="lyDo" className={LOP_TRUONG} required maxLength={1000} rows={2}/></label>
        {hanhDong !== 'THU_HOI' && <>
          <label className="block text-sm font-medium">Tiêu đề bản mới<input className={LOP_TRUONG} name="tieuDe" defaultValue={hl.tieuDe} required maxLength={255}/></label>
          <label className="block text-sm font-medium">Toàn bộ nội dung hiện hành mới<textarea className={LOP_TRUONG} name="noiDung" defaultValue={hl.noiDung ?? hl.lichSu?.findLast(m => m.noiDung)?.noiDung ?? ''} required maxLength={200000} rows={8}/></label>
        </>}
        <p className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">Giữ bản gốc và tệp đính kèm. Không tự thay đổi văn bản khác của cuộc họp.</p>
        <button type="submit" disabled={dangGui} className={LOP_NUT_CHINH}>{dangGui ? 'Đang xử lý…' : 'Xác nhận điều chỉnh'}</button>
      </form>}
    </>}
    {loi && <p role="alert" className="text-sm text-rose-700">{loi}</p>}
    {thongBao && <p role="status" className="text-sm text-emerald-700">{thongBao}</p>}
  </section>
}
