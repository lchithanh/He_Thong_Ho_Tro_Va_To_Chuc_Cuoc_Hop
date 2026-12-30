import { useEffect, useState } from 'react'
import DongHoSoCuocHop from '../../components/DongHoSoCuocHop.jsx'
import VanBanCuaHoSo from '../van-ban/VanBanCuaHoSo.jsx'
import CongCuHoSo from './CongCuHoSo.jsx'
import KhoTaiLieuSauHop from './KhoTaiLieuSauHop.jsx'
import BangPhanPhoi from './BangPhanPhoi.jsx'
import PhanPhoiHoSo from './PhanPhoiHoSo.jsx'
import { VAN_BAN } from './phanPhoi.js'
import { chuaPhanPhoi, moTa } from './tienDoHoSo.js'
import TepHoSo from '../../components/TepHoSo.jsx'

const nut = 'rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-50'
const chinh = 'rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white'
const cacTab = ['Văn bản', 'Phân phối', 'Tài liệu họp', 'Lịch sử']

export default function ChiTietSauHop({ hop, token, dich, khoa, onMoVanBan }) {
  const [tab, setTab] = useState(() => {
    if (dich) return 'Văn bản'
    try {
      const cu = sessionStorage.getItem(khoa)
      if (cu === 'Tài liệu họp') return cu
      if (hop.dieuHanh && cu === 'Người nhận') return 'Phân phối'
      if (hop.dieuHanh && cacTab.includes(cu)) return cu
    } catch { /* Không lưu trạng thái khi trình duyệt chặn lưu trữ */ }
    return 'Văn bản'
  })
  const [locBanDau, setLocBanDau] = useState('')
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
        {viec && tab !== 'Phân phối' && <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-teal-50 p-3">
          <div><p className="text-xs font-bold uppercase text-teal-800">Việc tiếp theo</p>{viec.noiDung}</div>
          <button type="button" className={chinh} onClick={xuLy}>{viec.nut}</button>
        </div>}
      </header>
      <nav className="flex flex-wrap gap-2 border-b" aria-label="Nội dung hồ sơ">
        {cacTab.filter((ten) => hop.dieuHanh || ['Văn bản', 'Tài liệu họp'].includes(ten)).map((ten) => (
          <button key={ten} type="button" aria-pressed={tab === ten} onClick={() => { setLocBanDau(''); setTab(ten) }}
            className="border-b-2 border-transparent px-3 py-3 font-semibold aria-pressed:border-teal-700 aria-pressed:text-teal-800">{ten}</button>
        ))}
      </nav>
      {tab === 'Văn bản' && <>
        {!hop.dieuHanh && (
          <p className="text-sm text-slate-600">
            Khi được phân phối, bạn có thể tải ZIP gồm các văn bản được cấp và bảng điểm danh Excel.
          </p>
        )}
        <ul className="divide-y rounded-xl border bg-white px-4">
          {ds.map((v) => (
            <li key={v.loai} className="flex flex-wrap items-center gap-3 py-4 text-sm">
              <button type="button" className="w-32 text-left font-bold hover:underline" onClick={() => mo(v.loai)}>
                {VAN_BAN[v.loai]} {v.ban > 0 && 'v' + v.ban}
              </button>
              <span>{moTa(v)}</span>
              {!hop.dieuHanh && v.duocTaiZip && (
                <span className="rounded-md bg-teal-50 px-2 py-1 text-teal-800">Có trong ZIP</span>
              )}
              {v.trangThai === 'DA_PHAT_HANH' && hop.dieuHanh && (
                <button type="button" className="text-teal-800 underline" onClick={() => {
                  setLocBanDau(v.loai)
                  setTab('Phân phối')
                }}>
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
          : <p>Văn bản chưa được phát hành, đã bị thu hồi hoặc bạn không có quyền xem.</p>)}
      </>}
      {tab === 'Phân phối' && hop.dieuHanh && (
        coBan ? <BangPhanPhoi hop={hop} token={token} locBanDau={locBanDau} />
          : <p className="rounded-xl border bg-white p-4">Chưa có văn bản đã phát hành còn hiệu lực để phân phối.</p>
      )}
      {tab === 'Tài liệu họp' && <KhoTaiLieuSauHop hop={hop.id} token={token} />}
      {tab === 'Lịch sử' && hop.dieuHanh && <DongHoSoCuocHop cuocHopId={hop.id} token={token}
        chuaPhanPhoi={ds.some(chuaPhanPhoi)} />}
      {cap && hop.dieuHanh && <PhanPhoiHoSo hop={hop} token={token} {...cap} onDong={() => setCap(null)} />}
    </div>
  )
}
