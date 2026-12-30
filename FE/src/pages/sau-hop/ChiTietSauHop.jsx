import { useEffect, useState } from 'react'
import DongHoSoCuocHop from '../../components/DongHoSoCuocHop.jsx'
import VanBanCuaHoSo from '../van-ban/VanBanCuaHoSo.jsx'
import CongCuHoSo from './CongCuHoSo.jsx'
import KhoTaiLieuSauHop from './KhoTaiLieuSauHop.jsx'
import PhanPhoiHoSo from './PhanPhoiHoSo.jsx'
import { VAN_BAN } from './phanPhoi.js'
import { chuaPhanPhoi, moTa } from './tienDoHoSo.js'
import TepHoSo from '../../components/TepHoSo.jsx'

const nut = 'rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-50'
const chinh = 'rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white'
const cacTab = ['Văn bản', 'Người nhận', 'Tài liệu họp', 'Lịch sử']

export default function ChiTietSauHop({ hop, token, dich, khoa, onMoVanBan }) {
  const [tab, setTab] = useState(() => {
    try { return dich ? 'Văn bản' : sessionStorage.getItem(khoa) || 'Văn bản' } catch { return 'Văn bản' }
  })
  const [xem, setXem] = useState(VAN_BAN[dich] ? dich : '')
  const [cap, setCap] = useState(dich?.startsWith('phan-phoi-') ? { loai: dich.slice(10) } : null)
  const ds = hop.vanBan
  const viec = hop.viec[0]
  const coBan = hop.coBienBan || hop.coKetLuan
  const buoc = coBan ? 3 : ds.some((v) => ['CHO_DUYET', 'DA_DUYET', 'DA_PHE_DUYET'].includes(v.trangThai)) ? 2 : 1
  useEffect(() => {
    try { sessionStorage.setItem(khoa, tab) } catch { /* Duyệt riêng tư */ }
  }, [khoa, tab])

  function mo(loai) {
    setTab('Văn bản')
    setXem(loai)
  }

  function xuLy() {
    if (viec.dich === 'soan') onMoVanBan(hop.id, viec.loai)
    else if (viec.dich.startsWith('phan-phoi-')) setCap({ loai: viec.loai })
    else mo(viec.loai)
  }

  return (
    <div className="space-y-4">
      <header className="space-y-4 rounded-xl border bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="mr-auto text-xl font-bold">{hop.tieuDe}</h1>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm">Đã kết thúc</span>
          <CongCuHoSo hop={hop} token={token} thaoTacNhanh />
        </div>
        {hop.dieuHanh && <ol className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          {['Soạn', 'Duyệt', 'Phát hành', 'Phân phối'].map((ten, i) => (
            <li key={ten} className={'border-t-4 pt-2 ' + (i < buoc || (i === 3 && ds.some((v) => v.daCap > 0))
              ? 'border-teal-600 font-semibold text-teal-800' : 'border-slate-200 text-slate-500')}>{i + 1}. {ten}</li>
          ))}
        </ol>}
        {viec && <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-teal-50 p-3">
          <div><p className="text-xs font-bold uppercase text-teal-800">Việc tiếp theo</p>{viec.noiDung}</div>
          <button type="button" className={chinh} onClick={xuLy}>{viec.nut}</button>
        </div>}
      </header>
      <nav className="flex flex-wrap gap-2 border-b" aria-label="Nội dung hồ sơ">
        {cacTab.filter((ten) => hop.dieuHanh || ['Văn bản', 'Tài liệu họp'].includes(ten)).map((ten) => (
          <button key={ten} type="button" aria-pressed={tab === ten} onClick={() => setTab(ten)}
            className="border-b-2 border-transparent px-3 py-3 font-semibold aria-pressed:border-teal-700 aria-pressed:text-teal-800">{ten}</button>
        ))}
      </nav>
      {tab === 'Văn bản' && <>
        <ul className="divide-y rounded-xl border bg-white px-4">
          {ds.map((v) => (
            <li key={v.loai} className="flex flex-wrap items-center gap-3 py-4 text-sm">
              <button type="button" className="w-32 text-left font-bold hover:underline" onClick={() => mo(v.loai)}>
                {VAN_BAN[v.loai]} {v.ban > 0 && 'v' + v.ban}
              </button>
              <span>{moTa(v)}</span>
              {v.trangThai === 'DA_PHAT_HANH' && hop.dieuHanh && (
                <button type="button" className="text-teal-800 underline" onClick={() => setCap({ loai: v.loai, daCap: true })}>
                  Đã cấp {v.daCap}/{v.tong}
                </button>
              )}
              <div className="ml-auto flex flex-wrap gap-2">
                {hop.viec.some((t) => t.loai === v.loai && t.dich === 'soan') &&
                  <button type="button" className={nut} onClick={() => onMoVanBan(hop.id, v.loai)}>Xử lý</button>}
                {v.trangThai !== 'CHUA_SOAN' && <button type="button" className={nut}
                  onClick={() => mo(v.loai)}>{xem === v.loai ? 'Đang xem' : 'Xem'}</button>}
                {v.pdf && v.trangThai === 'DA_PHAT_HANH' && <TepHoSo token={token}
                  duongDan={'/api/cuoc-hop/' + hop.id + '/van-ban/' + v.loai + '/tep-chinh-thuc/' + v.ban}
                  ten={VAN_BAN[v.loai] + '.pdf'} dinhDang="pdf" />}
                {hop.dieuHanh && v.trangThai === 'DA_PHAT_HANH' && <button type="button" className={nut}
                  onClick={() => setCap({ loai: v.loai })}>Phân phối</button>}
              </div>
            </li>
          ))}
        </ul>
        {xem && (ds.some((v) => v.loai === xem && v.trangThai !== 'CHUA_SOAN')
          ? <VanBanCuaHoSo key={xem} loai={xem} cuocHopId={hop.id} token={token} tenChuTri={hop.chuTri}
              tenThuKy={hop.thuKy} choPhepXuLy={!!hop.laChuTri} choPhepDieuChinh={hop.dieuHanh} />
          : <p>Văn bản chưa có hoặc bạn chưa được cấp quyền xem.</p>)}
      </>}
      {tab === 'Người nhận' && hop.dieuHanh && <div className="space-y-3 rounded-xl border bg-white p-4">
        {!coBan && <p>Chưa có văn bản còn hiệu lực.</p>}
        {ds.filter((v) => v.trangThai === 'DA_PHAT_HANH').map((v) => (
          <div key={v.loai} className="flex flex-wrap items-center gap-3">
            <strong className="mr-auto">{VAN_BAN[v.loai]} v{v.ban} · Đã cấp {v.daCap}/{v.tong}</strong>
            <button type="button" className={nut} onClick={() => setCap({ loai: v.loai, daCap: true })}>Xem người nhận</button>
            <button type="button" className={chinh} onClick={() => setCap({ loai: v.loai })}>Phân phối</button>
          </div>
        ))}
      </div>}
      {tab === 'Tài liệu họp' && <KhoTaiLieuSauHop hop={hop.id} token={token} />}
      {tab === 'Lịch sử' && hop.dieuHanh && <DongHoSoCuocHop cuocHopId={hop.id} token={token}
        chuaPhanPhoi={ds.some(chuaPhanPhoi)} />}
      {cap && hop.dieuHanh && <PhanPhoiHoSo hop={hop} token={token} {...cap} onDong={() => setCap(null)} />}
    </div>
  )
}
