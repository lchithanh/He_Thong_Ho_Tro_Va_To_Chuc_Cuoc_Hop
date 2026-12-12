import { useState } from 'react'
import ChartColumn from 'lucide-react/dist/esm/icons/chart-column.mjs'
import { khoang, phong, tongHop } from './baoCao.js'
import { baoKetQua } from '../services/thongBaoThaoTac.js'

const lop = 'rounded-lg border border-slate-300 bg-transparent px-3 py-2 max-w-full'
const ngayVN = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' })

function BieuDo({ ten, ds, tong, mau }) {
  return <section className="min-w-0">
    <h3 className="mb-3 font-semibold">{ten}</h3>
    <div className="max-h-60 space-y-3 overflow-y-auto pr-2">
      {ds.map(([nhan, so]) => <div key={nhan}>
        <div className="mb-1 flex justify-between gap-2"><span>{nhan}</span><strong>{so}</strong></div>
        <div className="h-2 rounded-full bg-slate-100" aria-hidden="true">
          <div className={'h-full rounded-full ' + mau} style={{ width: so / tong * 100 + '%' }} />
        </div>
      </div>)}
    </div>
  </section>
}

export default function BaoCaoCuocHop(props) {
  const [mo, setMo] = useState(false)
  return <section className="em-dashboard-card">
    <button type="button" aria-expanded={mo} onClick={() => setMo(!mo)}
      className="flex w-full items-center gap-2 p-4 text-left text-sm font-semibold">
      <ChartColumn size={18} className="text-teal-700" /> Báo cáo cuộc họp
      <span className="ml-auto text-xs text-teal-700">{mo ? 'Thu gọn' : 'Xem thống kê và xuất báo cáo'}</span>
    </button>
    {mo && <NoiDung {...props} />}
  </section>
}

function NoiDung({ danhSach, lich, nguoiDung }) {
  const [ky, setKy] = useState('thang')
  const [ngay, setNgay] = useState(ngayVN)
  const [pb, setPb] = useState('')
  const [vai, setVai] = useState('')
  const [xuat, setXuat] = useState('')
  const luaChon = { '': 'Tất cả hồ sơ được xem', nguoiDeXuatId: 'Tôi đề xuất', nguoiChuTriId: 'Tôi chủ trì',
    thuKyCuocHopId: 'Tôi làm thư ký', nguoiDangXuLyId: 'Chờ tôi xử lý' }
  const khoangNgay = khoang(ngay, ky)
  const bc = tongHop(danhSach, lich, khoangNgay, pb, vai, nguoiDung?.nguoiDungId, nguoiDung?.maVaiTro)
  const nhan = [ky === 'tat' ? 'Mọi ngày tạo' : 'Ngày tạo từ ' + khoangNgay.join(' đến '), pb || 'Mọi phòng ban', luaChon[vai]].join(' · ')
  async function tai(kieu) {
    if (xuat || !bc.dong.length) return
    setXuat(kieu)
    try {
      const { taiBaoCao } = await import('./xuatBaoCao.js')
      await taiBaoCao(bc, nhan, kieu)
      baoKetQua('Đã tạo báo cáo ' + kieu)
    } catch {
      baoKetQua('Không tạo được báo cáo. Hãy thử lại với khoảng thời gian ngắn hơn.', false)
    } finally {
      setXuat('')
    }
  }

  return <div className="space-y-4 border-t border-slate-200 p-4 text-sm">
    <fieldset disabled={!!xuat} className="flex min-w-0 flex-wrap items-center gap-2">
      <label>Ngày tạo hồ sơ <select className={lop} value={ky} onChange={e => setKy(e.target.value)}>
        <option value="ngay">Ngày</option><option value="thang">Tháng</option><option value="quy">Quý</option>
        <option value="nam">Năm</option><option value="tat">Tất cả</option>
      </select></label>
      {ky !== 'tat' && <input type="date" aria-label="Ngày trong kỳ" className={lop} value={ngay}
        onChange={e => { if (e.target.value && e.target.value.length === 10) setNgay(e.target.value) }} />}
      <select className={lop} aria-label="Phòng chủ trì" value={pb} onChange={e => setPb(e.target.value)}>
        <option value="">Mọi phòng ban</option>
        {[...new Set(danhSach.map(phong))].sort().map(p => <option key={p}>{p}</option>)}
      </select>
      <select className={lop} aria-label="Vai trò trong hồ sơ" value={vai} onChange={e => setVai(e.target.value)}>
        {Object.entries(luaChon).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      <div className="ml-auto flex gap-2">{['Excel', 'PDF'].map(k =>
        <button key={k} type="button" disabled={!bc.dong.length || !!xuat} aria-busy={xuat === k}
          className="rounded-lg bg-teal-700 px-3 py-2 font-semibold text-white disabled:opacity-50" onClick={() => tai(k)}>
          {xuat === k ? 'Đang tạo…' : 'Xuất ' + k}
        </button>)}</div>
    </fieldset>
    <p className="text-xs opacity-80">{nhan}</p>
    {!bc.dong.length ? <p role="status">Không có hồ sơ trong phạm vi đã chọn.</p> : <>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-8">
        {bc.so.map(([ten, so]) => <div key={ten} className="rounded-lg bg-teal-500/5 p-3">
          <span className="text-xs">{ten}</span><strong className="block text-xl tabular-nums">{so}</strong>
        </div>)}
      </div>
      <p className="text-xs opacity-80">{bc.ghiChu}</p>
      <div className="grid gap-6 md:grid-cols-2">
        <BieuDo ten="Trạng thái hồ sơ" ds={bc.trangThai} tong={bc.dong.length} mau="bg-teal-600" />
        <BieuDo ten="Phòng ban chủ trì" ds={bc.phongBan} tong={bc.dong.length} mau="bg-sky-600" />
      </div>
    </>}
  </div>
}
