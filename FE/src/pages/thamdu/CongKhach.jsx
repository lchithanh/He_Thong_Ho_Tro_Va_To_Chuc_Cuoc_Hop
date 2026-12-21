import { useEffect, useState } from 'react'
import { docPhanHoiJson, goiApi } from '../../api/apiClient.js'
import LoiMoiKhachNgoai from './LoiMoiKhachNgoai.jsx'

const nut = 'rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50'
const nhap = 'mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base'
const ten = { DONG_Y:'Đã xác nhận', TU_CHOI:'Đã từ chối', CHO_PHAN_HOI:'Chờ phản hồi' }
async function api(path, token, duLieu) {
  const res = await goiApi('/api/loi-moi-khach/'+path, {
    cache:'no-store', method:duLieu ? 'POST':'GET', duLieu,
    headers:token ? {'X-Ma-Loi-Moi':token} : {},
  })
  return docPhanHoiJson(res, 'Không thể kết nối cổng khách mời.')
}

export default function CongKhach() {
  const [token, setToken] = useState('')
  const [doi, setDoi] = useState(false)
  const [ds, setDs] = useState([])
  const [id, setId] = useState(null)
  const [loi, setLoi] = useState('')
  const [ban, setBan] = useState(false)
  useEffect(() => {
    if (location.hash) history.replaceState(null,'','/khach')
    if (!token) return
    const timer = setTimeout(() => window.location.replace('/khach'),3600000)
    return () => clearTimeout(timer)
  }, [token])

  async function vao(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setLoi('')
    setBan(true)
    try {
      if (doi && form.get('matKhauMoi') !== form.get('xacNhan')) throw new Error('Mật khẩu nhập lại chưa khớp.')
      const ketQua = await api('dang-nhap',null,Object.fromEntries(['email','matKhau','matKhauMoi'].map(k=>[k,form.get(k)])))
      if (ketQua.doiMatKhau) { setDoi(true); return }
      setDoi(false)
      setDs(await api('danh-sach',ketQua.phien))
      setToken(ketQua.phien)
    } catch (err) { setLoi(err.status===401 ? 'Sai thông tin, mật khẩu tạm hết hạn hoặc tài khoản đang tạm khóa.' : err.message) }
    finally { setBan(false) }
  }
  async function tai() {
    setLoi('')
    setId(null)
    setDs([])
    setBan(true)
    try { setDs(await api('danh-sach',token)) }
    catch(err) { if(err.status===401) setToken(''); setLoi(err.message) }
    finally { setBan(false) }
  }
  async function thoat() {
    setId(null)
    setDs([])
    setToken('')
    setLoi('')
    try { await api('dang-xuat',token,{}) }
    catch { setLoi('Đã đóng giao diện. Không thể xác nhận đăng xuất trên máy chủ.') }
  }
  return <div className="min-h-screen bg-slate-50 text-slate-900">
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-6 py-4">
        <strong className="text-xl text-emerald-900">eMeeting</strong>
        <span className="text-sm text-slate-600">Cổng khách mời</span>
        <div className="ml-auto flex gap-4 text-sm font-semibold text-emerald-800">
          {token ? <><button onClick={tai} disabled={ban}>{id ? '← Danh sách cuộc họp':'Tải lại'}</button>
            <button onClick={thoat}>Đăng xuất</button></> : <a href="/">Đăng nhập nội bộ</a>}
        </div>
      </div>
    </header>
    {!token ? <form onSubmit={vao} className="mx-auto mt-14 max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
      <h1 className="text-2xl font-bold">{doi ? 'Đặt mật khẩu cá nhân':'Đăng nhập khách mời'}</h1>
      <p className="text-sm text-slate-600">{doi ? 'Đổi mật khẩu tạm trước khi xem cuộc họp. Dùng ít nhất 12 ký tự.' : 'Lần đầu đăng nhập, dùng mật khẩu tạm trong thư mời mới nhất. Nếu đã hết 24 giờ, liên hệ thư ký để gửi lại.'}</p>
      <label className="block text-sm font-medium">Email nhận thư mời<input required readOnly={doi} className={nhap} name="email" type="email" autoComplete="username"/></label>
      <label className="block text-sm font-medium">Mật khẩu<input required readOnly={doi} className={nhap} name="matKhau" type="password" autoComplete="current-password"/></label>
      {doi && <>{['matKhauMoi','xacNhan'].map((k,i)=><label key={k} className="block text-sm font-medium">{i?'Nhập lại mật khẩu':'Mật khẩu mới'}<input className={nhap} type="password" name={k} required minLength={12} autoComplete="new-password"/></label>)}
        <button type="button" onClick={()=>setDoi(false)}>Quay lại</button></>}
      {loi && <p role="alert" className="text-sm text-red-700">{loi}</p>}
      <button disabled={ban} className={nut+' w-full'}>{ban?'Đang kiểm tra…':doi?'Lưu và vào cổng khách':'Đăng nhập'}</button>
    </form> : id ? <LoiMoiKhachNgoai key={id} ma={token+':'+id}/> :
      <main className="mx-auto max-w-4xl space-y-4 px-5 py-9">
        <h1 className="text-2xl font-bold">Cuộc họp của tôi</h1>
        {loi && <p role="alert">{loi}</p>}
        {!ds.length && !loi && <p>{ban?'Đang tải…':'Không có lời mời còn quyền truy cập.'}</p>}
        {ds.map(m=><button className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-emerald-600" key={m.id} onClick={()=>setId(m.id)}>
          <span><strong className="block">{m.tieuDe}</strong><span className="text-sm text-slate-600">{m.loaiKhach==='BAT_BUOC'?'Bắt buộc':m.loaiKhach==='DU_THINH'?'Dự thính':'Khách mời thông thường'}</span></span>
          <span className="text-sm font-semibold text-emerald-800">{ten[m.trangThai] || m.trangThai} →</span>
        </button>)}
      </main>}
  </div>
}
