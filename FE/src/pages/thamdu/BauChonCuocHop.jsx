import { NhacVongBau } from './DieuHanhTrucTiep.jsx'
import { useEffect, useState } from 'react'
import TienDoBoPhieu from '../../components/TienDoBoPhieu.jsx'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import Award from 'lucide-react/dist/esm/icons/award.mjs'
import { HopThoaiHoSo, LocHoSo, NhanHoSo, NutTaoHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopTuKhoa, LOP_CHU_PHU, LOP_NOI, LOP_NUT_CHINH, LOP_NUT_PHU, LOP_THE, LOP_TRUONG } from '../../components/giaoDienPhongHop.js'
import { goiBauChon } from '../../api/nghiepVuCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'

const NUT = LOP_NUT_CHINH
const TEN_CHE_DO = { CONG_KHAI: 'Công khai', AN_DANH: 'Bỏ phiếu kín', LICH_SU: 'Lịch sử · Không công khai phiếu' }
const MAU_TRANG_THAI = { DANG_MO: 'vang', DA_CHOT: 'luc', CHO_PHAN_DINH: 'vang', DA_HUY: 'do' }
const MAU_KET_QUA = { DUOC_CHON: 'luc', DONG_PHIEU: 'vang' }
const BO_LOC = [['', 'Tất cả'], ['DANG_DE_CU', 'Đang đề cử'], ['DANG_MO', 'Đang nhận phiếu'], ['NHAP', 'Chưa mở'], ['CHO_PHAN_DINH', 'Chờ bầu phụ'], ['da-chot', 'Đã kết thúc']]
const KET_QUA = { DUOC_CHON: 'Được chọn', DONG_PHIEU: 'Đồng phiếu', LOAI: 'Dừng ở vòng này' }
const TRANG_THAI = { NHAP: 'Chưa mở', DANG_MO: 'Đang nhận phiếu', DA_CHOT: 'Đã chốt', CHO_PHAN_DINH: 'Chờ bầu phụ', DA_HUY: 'Đã dừng chưa hoàn tất' }

function DanhSachChon({ danhSach, gioiHan, daChon, setDaChon, theUngVien = false }) {
  return (
    <ul className={theUngVien ? 'grid gap-2 sm:grid-cols-2' : 'grid max-h-64 gap-1 overflow-auto rounded-lg border border-slate-200 p-2 phong-toi:border-phong-vien sm:grid-cols-2'}>
      {danhSach.map(({ nguoiDungId, hoTen }) => (
        <li key={nguoiDungId}>
          <label className={`flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 has-checked:border-blue-500
            has-checked:bg-blue-50 has-disabled:cursor-default has-disabled:opacity-60 phong-toi:border-phong-vien
            phong-toi:has-checked:border-phong-focus phong-toi:has-checked:bg-phong-nhan-xanh ${theUngVien ? 'min-h-16 p-3' : 'min-h-10 p-2'}`}>
            <input type="checkbox" checked={daChon.includes(nguoiDungId)}
              className="mt-0.5 shrink-0 accent-blue-700 phong-toi:accent-phong-focus"
              disabled={daChon.length === gioiHan && !daChon.includes(nguoiDungId)}
              onChange={(event) => setDaChon(event.target.checked
                ? [...daChon, nguoiDungId] : daChon.filter((id) => id !== nguoiDungId))} />
            {theUngVien && <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-100 font-bold text-blue-900">
              {hoTen?.trim().split(/\s+/).at(-1)?.[0]?.toLocaleUpperCase('vi') || '?'}
            </span>}
            <span className={`min-w-0 wrap-anywhere ${theUngVien ? 'font-semibold' : ''}`}>{hoTen}</span>
          </label>
        </li>
      ))}
    </ul>
  )
}


function TongHopBauChon({ ketQua }) {
  if (!ketQua.cacVong?.length) return null
  const dung = ketQua.cacVong.some(v => v.trangThai === 'DA_HUY')
  return <section className={LOP_NOI + ' space-y-2'} aria-label="Kết quả tổng hợp cuộc bầu">
    <h5 className="font-semibold">Kết quả tổng hợp</h5>
    {ketQua.loi ? <p role="alert" className="text-rose-800">Chưa xác minh được kết quả: {ketQua.loi}</p> :
      ketQua.daHoanTat ? <div><p className="font-semibold">Kết quả chung cuộc</p><ul className="list-disc pl-5">
        {ketQua.ketQuaCuoi.map(u => <li key={u.ungVienId}>{u.hoTen}</li>)}</ul></div> :
      <p className={LOP_CHU_PHU}>{dung ? 'Cuộc bầu đã dừng, không có kết quả chung cuộc.' : 'Cuộc bầu chưa hoàn tất; chưa công bố kết quả chung cuộc.'}</p>}
    {!ketQua.loi && ketQua.cacVong.filter(v => v.trangThai === 'DA_CHOT').map(v => <div key={v.vongGocId}>
      <p className="font-medium">Vòng {v.soVong} · Đã chốt{v.luotIds.length > 1 ? ' sau phân định' : ''}</p>
      <p>{v.nguoiDuocChon.map(u => u.hoTen).join(', ')}</p>
    </div>)}
  </section>
}

function VongBau({ muc, thanhVien, laChuTri, lanBauPhu, vongPhuId, dangGui, gui, chiXem, cheDo }) {
  const [daChon, setDaChon] = useState([])
  const [xacNhan, setXacNhan] = useState(false)
  const [daGuiTaiCho, setDaGuiTaiCho] = useState(false)
  const [cuTriIds, setCuTriIds] = useState([])
  const [lyDoDung, setLyDoDung] = useState('')
  const cuTriConCoMat = lanBauPhu ? (muc.cuTriBauPhu ?? []) : cuTriIds.filter((id) => thanhVien.some((nguoi) => nguoi.nguoiDungId === id))
  const { vong, ungVien, duocBoPhieu, daBoPhieu } = muc
  const { vongBauId, soVong, soNguoiDuocChon, soLuaChonMoiPhieu, trangThai } = vong
  const gioiHan = vong.kieuLuaChon === "FREE" ? ungVien.length : soLuaChonMoiPhieu
  const phieuHopLe = daChon.length > 0 && daChon.length <= gioiHan && (vong.kieuLuaChon === "FREE" || vong.kieuLuaChon === "MAX_N" || daChon.length === gioiHan)
  const coTheBoPhieu = !chiXem && trangThai === 'DANG_MO' && duocBoPhieu && !daBoPhieu && !daGuiTaiCho
  const hienKetQua = ['DA_CHOT', 'CHO_PHAN_DINH'].includes(trangThai) || (trangThai === 'DA_HUY' && muc.thongKe?.soDaBoPhieu > 0)
  const danhSachPhieu = new Map()
  if (cheDo === 'CONG_KHAI' && ['DA_CHOT', 'CHO_PHAN_DINH'].includes(trangThai)) {
    for (const p of muc.phieuCongKhai ?? []) {
      const row = danhSachPhieu.get(p.nguoiDungId) ?? { hoTen: p.hoTen, luaChon: [] }
      row.luaChon.push(ungVien.find(u => u.ungVienId === p.ungVienId)?.hoTen ?? 'Ứng viên không còn thông tin')
      danhSachPhieu.set(p.nguoiDungId, row)
    }
  }
  const soCuTri = muc.thongKe?.soCuTri
  const soDaBoPhieu = muc.thongKe?.soDaBoPhieu
  const soPhieu = soDaBoPhieu ?? Math.max(0, ...ungVien.map((muc) => muc.soLuotChon ?? 0))
  return (
    <section id={`bau-chon-${vongBauId}`} tabIndex={-1} className="em-flow-card em-ballot scroll-mt-32 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold">{lanBauPhu ? `Bầu phụ vòng ${soVong} · Lượt ${lanBauPhu}` : `Vòng ${soVong}`}</h4>
        <NhanHoSo mau={MAU_TRANG_THAI[trangThai]}>{TRANG_THAI[trangThai]}</NhanHoSo>
      </div>
      <p className={LOP_CHU_PHU}>{TEN_CHE_DO[cheDo] ?? TEN_CHE_DO.LICH_SU}{cheDo === 'AN_DANH' ? ' · Không hiển thị danh tính gắn với lựa chọn.' : cheDo === 'CONG_KHAI' ? ' · Xem phiếu từng người sau khi đóng vòng.' : ''}</p>
      {vong.lyDoDung && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Dừng khi chưa hoàn tất · Lý do: {vong.lyDoDung}</p>}
      {trangThai === 'CHO_PHAN_DINH' && <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
        <strong>Cần bầu phụ · {Math.max(0,soNguoiDuocChon-ungVien.filter(u=>u.ketQua==='DUOC_CHON').length)} suất còn lại</strong>
        <p>Chỉ các ứng viên đồng phiếu ở vị trí quyết định: {ungVien.filter(u=>u.ketQua==='DONG_PHIEU').map(u=>u.hoTen).join(', ')}</p>
        {vongPhuId && <button type="button" className="mt-1 underline" onClick={()=>{const el=document.getElementById('bau-chon-'+vongPhuId);el?.scrollIntoView({block:'start'});el?.focus()}}>Đến vòng bầu phụ</button>}
      </div>}
      {vongPhuId && trangThai === 'DA_CHOT' && <p className={LOP_CHU_PHU}>Đã phân định. Số phiếu và trạng thái bên dưới thuộc lượt này; xem kết quả hợp nhất ở đầu cuộc bầu.</p>}
      {laChuTri && !chiXem && trangThai==='DANG_MO' && <NhacVongBau/>}
      <dl className="em-flow-facts grid grid-cols-2 gap-3">
        <div><dt>Số suất</dt><dd>{soNguoiDuocChon}</dd></div>
        <div><dt>Lựa chọn mỗi phiếu</dt><dd>{vong.kieuLuaChon === "FREE" ? "Tự do" : vong.kieuLuaChon === "MAX_N" ? "Tối đa " + gioiHan : "Đúng " + gioiHan}</dd></div>
      </dl>
      {(coTheBoPhieu || hienKetQua || (trangThai === 'DANG_MO' && soCuTri != null)) && (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(14rem,1fr)]">
          {coTheBoPhieu && <form className="space-y-3" onSubmit={(event) => {
            event.preventDefault()
            if (!phieuHopLe || dangGui) return
            if (!xacNhan) { setXacNhan(true); return }
            gui(`/vong/${vongBauId}/phieu`, { ungVienIds: daChon }).then(ok => { if (ok) setDaGuiTaiCho(true) })
          }}>
            <fieldset disabled={dangGui} className="space-y-3">
              <legend className="mb-2 font-bold">Danh sách ứng viên</legend>
              {vong.kieuLuaChon === "FREE" && <button type="button" className="underline" onClick={() => { setDaChon(daChon.length === ungVien.length ? [] : ungVien.map(u => u.ungVienId)); setXacNhan(false) }}>{daChon.length === ungVien.length ? "Bỏ chọn tất cả" : "Chọn tất cả"}</button>}
              <DanhSachChon danhSach={ungVien.map(u => ({ ...u, nguoiDungId: u.ungVienId }))} gioiHan={gioiHan} daChon={daChon} setDaChon={ids => { setDaChon(ids); setXacNhan(false) }} theUngVien />
              <div className="em-ballot-confirm space-y-2">
                <p aria-live="polite" className="font-semibold">Đã chọn {daChon.length}/{gioiHan} ứng viên</p>
                {xacNhan && <><p>Kiểm tra danh sách ứng viên bạn chọn trước khi gửi:</p><ul className="list-disc ps-5">{ungVien.filter(u => daChon.includes(u.ungVienId)).map(u => <li key={u.ungVienId}>{u.hoTen}</li>)}</ul><p className={LOP_CHU_PHU}>Không thể thay đổi phiếu sau khi gửi.</p></>}
                <div className="flex flex-wrap gap-2">{xacNhan && <button type="button" className={LOP_NUT_PHU} onClick={() => setXacNhan(false)}>Kiểm tra lại</button>}<button type="submit" className={NUT} disabled={!phieuHopLe || dangGui}>{dangGui ? 'Đang gửi…' : xacNhan ? 'Xác nhận gửi phiếu' : 'Kiểm tra phiếu'}</button></div>
              </div>
            </fieldset>
          </form>}
          {hienKetQua && <section aria-label="Kết quả vòng bầu" className="min-w-0 space-y-3">
            <h5 className="font-bold">{trangThai === 'DA_HUY' ? 'Thống kê phiếu đã nhận (không công bố người thắng)' : 'Kết quả vòng bầu'}</h5>
            <ul className="space-y-2">
              {ungVien.map((u) => <li className="rounded-lg border border-slate-200 p-2.5 phong-toi:border-phong-vien" key={u.ungVienId}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="wrap-anywhere">{u.hoTen}</strong>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className={LOP_CHU_PHU + ' tabular-nums'}>{u.soLuotChon} lượt chọn</span>
                    {u.ketQua && <NhanHoSo mau={MAU_KET_QUA[u.ketQua]}>{KET_QUA[u.ketQua]}</NhanHoSo>}
                  </span>
                </div>
                {soPhieu > 0 && <progress aria-label={`Lượt chọn của ${u.hoTen}`} value={u.soLuotChon} max={soPhieu}
                  className={`mt-2 block h-2 w-full ${u.ketQua === 'DUOC_CHON' ? 'accent-emerald-700' : 'accent-blue-700'}`} />}
              </li>)}
            </ul>
          </section>}
          <aside className={LOP_NOI + ' space-y-3'}>
            <h5 className="font-bold">Theo dõi vòng bầu</h5>
            {soCuTri > 0 && <TienDoBoPhieu nhan="Đã bỏ phiếu" daChon={soDaBoPhieu ?? 0} tong={soCuTri} mau="luc" />}
            {coTheBoPhieu && <>
              <TienDoBoPhieu nhan="Đã chọn" daChon={daChon.length} tong={gioiHan} />
              <p className={LOP_CHU_PHU}>{vong.kieuLuaChon === "FREE" ? "Chọn tự do" : vong.kieuLuaChon === "MAX_N" ? "Chọn tối đa " + gioiHan : "Chọn đúng " + gioiHan} ứng viên để gửi phiếu.</p>
            </>}
            {trangThai === 'DANG_MO' && <p className={LOP_CHU_PHU}>Số lượt chọn từng ứng viên hiện sau khi đóng vòng.</p>}
          </aside>
        </div>
      )}
      {cheDo === 'CONG_KHAI' && ['DA_CHOT', 'CHO_PHAN_DINH'].includes(trangThai) && <details className="rounded-lg border border-slate-200 p-3 phong-toi:border-phong-vien">
        <summary className="cursor-pointer font-semibold">Chi tiết phiếu công khai ({danhSachPhieu.size} cử tri)</summary>
        {danhSachPhieu.size === 0 ? <p className={LOP_CHU_PHU}>Không có phiếu công khai.</p> : <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="p-2">Cử tri</th><th className="p-2">Ứng viên đã chọn</th></tr></thead><tbody>{[...danhSachPhieu].map(([id, p]) => <tr key={id} className="border-t border-slate-200 phong-toi:border-phong-vien"><td className="p-2">{p.hoTen}</td><td className="p-2">{p.luaChon.join(', ')}</td></tr>)}</tbody></table></div>}
      </details>}
      {(daBoPhieu || daGuiTaiCho) && trangThai === 'DANG_MO' && <p role="status" className="em-ballot-receipt">Đã gửi phiếu. Chờ kết quả sau khi đóng vòng.</p>}
      {!chiXem && laChuTri && trangThai === 'NHAP' && (
        <fieldset className="space-y-2" disabled={dangGui}>
          <legend>Cử tri được bỏ phiếu ({cuTriConCoMat.length})</legend>
          {lanBauPhu ? <div className="space-y-1">
            <p className={LOP_CHU_PHU}>Bầu phụ dùng toàn bộ cử tri vòng trước còn có mặt, không bổ sung người mới.</p>
            {cuTriConCoMat.length ? <ul className="list-disc ps-5">{thanhVien.filter(n=>cuTriConCoMat.includes(n.nguoiDungId)).map(n=><li key={n.nguoiDungId}>{n.hoTen}</li>)}</ul> : <p>Không còn cử tri hợp lệ. Chờ cử tri trở lại hoặc dừng có lý do.</p>}
          </div> : thanhVien.length > 0 ? (
            <>
              <button type="button" className="underline"
                onClick={() => setCuTriIds(thanhVien.map((nguoi) => nguoi.nguoiDungId))}>Chọn tất cả người có mặt</button>
              <DanhSachChon danhSach={thanhVien} daChon={cuTriConCoMat} setDaChon={setCuTriIds} />
            </>
          ) : <p>Chưa có thành viên được điểm danh có mặt.</p>}
          <button type="button" className={NUT} disabled={cuTriConCoMat.length === 0}
            onClick={() => gui(`/vong/${vongBauId}/mo`, { cuTriIds: cuTriConCoMat })}>Mở vòng bầu</button>
        </fieldset>
      )}
      {!chiXem && laChuTri && ['NHAP', 'DANG_MO', 'CHO_PHAN_DINH'].includes(trangThai) && (
        <details className="rounded-lg border border-amber-200 p-3">
          <summary className="cursor-pointer text-sm font-semibold text-amber-800">Dừng cuộc bầu chưa hoàn tất</summary>
          <p className={LOP_CHU_PHU}>Dừng các vòng còn dang dở. Phiếu và vòng đã chốt vẫn được lưu; không công bố người thắng chung cuộc.</p>
          <textarea aria-label="Lý do dừng cuộc bầu" className={LOP_TRUONG} maxLength={500} rows={2} value={lyDoDung} onChange={e => setLyDoDung(e.target.value)} />
          <button type="button" className={LOP_NUT_PHU} disabled={dangGui || !lyDoDung.trim()} onClick={() => {
            if (window.confirm('Dừng cuộc bầu này? Không thể mở lại các vòng đã dừng.')) gui(`/vong/${vongBauId}/dung`, { lyDo: lyDoDung.trim() })
          }}>Xác nhận dừng cuộc bầu</button>
        </details>
      )}
      {!chiXem && laChuTri && trangThai === 'DANG_MO' && soDaBoPhieu === 0 && <p role="status" className="text-sm text-amber-800">Chưa có phiếu — tiếp tục nhận phiếu hoặc dừng cuộc bầu có lý do.</p>}
      {!chiXem && laChuTri && trangThai === 'DANG_MO' && <button type="button" className={LOP_NUT_PHU}
        disabled={dangGui || soDaBoPhieu === 0} onClick={() => { if (window.confirm('Đóng vòng bầu? Hệ thống sẽ ngừng nhận phiếu và công bố kết quả theo quy định.')) gui(`/vong/${vongBauId}/dong`) }}>Đóng vòng và kiểm phiếu</button>}
    </section>
  )
}

function DeCuMo({ muc, danhSach, laChuTri, chiXem, dangGui, gui }) {
  const { cuocBau, deCu = [], duocDeCu } = muc
  const [kieu, setKieu] = useState(cuocBau.kieuDeCu === 'MANUAL' ? 'MANUAL' : 'ACCOUNT')
  const [nguoi, setNguoi] = useState('')
  const [tim, setTim] = useState('')
  const [ten, setTen] = useState('')
  const [donVi, setDonVi] = useState('')
  const [chucVu, setChucVu] = useState('')
  const [lyDo, setLyDo] = useState({})
  const [lyDoHuy,setLyDoHuy] = useState('')
  const goc = '/' + cuocBau.cuocBauId
  const choDuyet = deCu.filter(u => u.trangThai === 'CHO_DUYET')
  const daDeCu = deCu.filter(u => u.doToiDeCu).length
  const dangMo = cuocBau.trangThaiDeCu === 'DANG_DE_CU'
  if (!cuocBau.choDeCu) return null
  return <section id={'de-cu-'+cuocBau.cuocBauId} tabIndex={-1} className={LOP_NOI + ' space-y-3'}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h4 className="font-semibold">Danh sách đề cử</h4>
      <NhanHoSo mau={dangMo ? 'vang' : 'luc'}>{dangMo ? 'Đang đề cử' : cuocBau.trangThaiDeCu === 'DA_HUY' ? 'Đã hủy' : 'Đã chốt danh sách'}</NhanHoSo>
    </div>
    <ul className="space-y-2">
      {deCu.map(u => <li key={u.ungVienId} className="rounded-lg border border-slate-200 p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><strong>{u.hoTen}</strong><p className={LOP_CHU_PHU}>{[u.donVi,u.chucVu].filter(Boolean).join(' · ')}{u.nguoiDungId == null ? ' · Ngoài hệ thống' : ''}</p></div>
          <NhanHoSo mau={u.trangThai === 'DA_DUYET' ? 'luc' : u.trangThai === 'TU_CHOI' ? 'do' : 'vang'}>{({DA_DUYET:'Chấp nhận',TU_CHOI:'Từ chối',CHO_DUYET:'Chờ duyệt'})[u.trangThai]}</NhanHoSo>
        </div>
        <p className={LOP_CHU_PHU}>{u.soNguoiDeCu ? u.soNguoiDeCu + ' lượt đề cử' : 'Chủ trì chỉ định'}{u.doToiDeCu ? ' · Bạn đã đề cử' : ''}</p>
        {u.lyDo && <p>Lý do: {u.lyDo}</p>}
        {laChuTri && !chiXem && dangMo && u.trangThai === 'CHO_DUYET' && <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={NUT} disabled={dangGui} onClick={() => gui(goc+'/de-cu/'+u.ungVienId+'/duyet',{dongY:true})}>Chấp nhận</button>
          <input className={LOP_TRUONG} placeholder="Lý do từ chối" maxLength={500} value={lyDo[u.ungVienId] ?? ''} onChange={e => setLyDo(old => ({...old,[u.ungVienId]:e.target.value}))}/>
          <button type="button" className={LOP_NUT_PHU} disabled={dangGui || !lyDo[u.ungVienId]?.trim()} onClick={() => gui(goc+'/de-cu/'+u.ungVienId+'/duyet',{dongY:false,lyDo:lyDo[u.ungVienId]})}>Từ chối</button>
        </div>}
      </li>)}
    </ul>
    {!deCu.length && <p>Chưa có ứng viên.</p>}
    {cuocBau.lyDoHuyDeCu && <p>Lý do hủy: {cuocBau.lyDoHuyDeCu}</p>}
    {!chiXem && dangMo && duocDeCu && <form className="space-y-2" onSubmit={async e => {
      e.preventDefault()
      const ok = await gui(goc+'/de-cu', kieu === 'ACCOUNT' ? {nguoiDungId:Number(nguoi)} : {hoTen:ten,donVi,chucVu})
      if (ok) {setNguoi('');setTen('');setDonVi('');setChucVu('')}
    }}>
      <fieldset disabled={dangGui || daDeCu >= cuocBau.gioiHanDeCu} className="space-y-2">
        <legend className="font-semibold">Đề cử thêm ({daDeCu}/{cuocBau.gioiHanDeCu})</legend>
        {cuocBau.kieuDeCu === 'BOTH' && <select className={LOP_TRUONG} value={kieu} onChange={e=>setKieu(e.target.value)}><option value="ACCOUNT">Chọn cán bộ</option><option value="MANUAL">Nhập tự do</option></select>}
        {kieu === 'ACCOUNT' ? <>
          <input className={LOP_TRUONG} placeholder="Tìm cán bộ" value={tim} onChange={e=>setTim(e.target.value)}/>
          <select className={LOP_TRUONG} required value={nguoi} onChange={e=>setNguoi(e.target.value)}>
            <option value="">Chọn người được đề cử</option>
            {danhSach.filter(n=>khopTuKhoa(n.hoTen,tim)).map(n=><option key={n.nguoiDungId} value={n.nguoiDungId}>{n.hoTen}</option>)}
          </select>
        </> : <>
          <input className={LOP_TRUONG} required maxLength={120} placeholder="Họ tên ứng viên" value={ten} onChange={e=>setTen(e.target.value)}/>
          <input className={LOP_TRUONG} required maxLength={100} placeholder="Đơn vị công tác" value={donVi} onChange={e=>setDonVi(e.target.value)}/>
          <input className={LOP_TRUONG} maxLength={60} placeholder="Chức vụ (không bắt buộc)" value={chucVu} onChange={e=>setChucVu(e.target.value)}/>
        </>}
        <button className={NUT}>Gửi đề cử</button>
      </fieldset>
    </form>}
    {dangMo && laChuTri && !chiXem && <button type="button" className={NUT} disabled={dangGui || choDuyet.length>0 || !deCu.some(u=>u.trangThai==='DA_DUYET')} onClick={()=>gui(goc+'/chot-de-cu')}>Chốt danh sách và tạo vòng 1</button>}
    {dangMo && laChuTri && !chiXem && <div className="flex flex-wrap gap-2"><input className={LOP_TRUONG} placeholder="Lý do hủy lượt đề cử" maxLength={500} value={lyDoHuy} onChange={e=>setLyDoHuy(e.target.value)}/><button type="button" className={LOP_NUT_PHU} disabled={dangGui || !lyDoHuy.trim()} onClick={()=>gui(goc+'/huy-de-cu',{lyDo:lyDoHuy})}>Hủy đề cử</button></div>}
    {dangMo && laChuTri && choDuyet.length>0 && <p className={LOP_CHU_PHU}>Cần xử lý {choDuyet.length} đề cử trước khi chốt.</p>}
  </section>
}

export default function BauChonCuocHop({ cuocHopId, token, chiXem = false, hienTieuDe = true, phienCanMo }) {
  const phien = useDongBoDuLieu()
  const [duLieu, setDuLieu] = useState(null)
  const [lanTai, setLanTai] = useState(0)
  const [ungVienIds, setUngVienIds] = useState([])
  const [nguonUngVien, setNguonUngVien] = useState("inside")
  const [timUngVien, setTimUngVien] = useState("")
  const [cacVong, setCacVong] = useState([{}])
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [moForm, setMoForm] = useState(false)
  const [choDeCu,setChoDeCu] = useState(false)
  const [cheDoBauChon, setCheDoBauChon] = useState('AN_DANH')
  const [gioiHanDeCu,setGioiHanDeCu] = useState(1)
  const [kieuDeCu,setKieuDeCu] = useState('BOTH')
  const [cuTriDeCu,setCuTriDeCu] = useState([])
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState('')
  const khopVong = ({ cuocBau, cacVong }, loc) => {
    if (loc === 'CHO_PHAN_DINH' && cacVong.some(({vong}) => vong.trangThai === 'CHO_PHAN_DINH')) return true
    const trangThai = ["DANG_DE_CU","DA_HUY"].includes(cuocBau.trangThaiDeCu) ? cuocBau.trangThaiDeCu : cacVong.at(-1)?.vong.trangThai
    return !loc || (loc === 'da-chot' ? ['DA_CHOT', 'DA_HUY'].includes(trangThai) : trangThai === loc)
  }
  const locNen = duLieu?.cuocBau.filter(({ cuocBau }) => khopTuKhoa(cuocBau.tieuDe, tuKhoa))
  const hienThi = locNen?.filter((muc) => khopVong(muc, boLoc))
  const moDungPhien = phienCanMo?.startsWith('bau-chon-') || phienCanMo?.startsWith('de-cu-')
  useEffect(() => {
    if (moDungPhien) { setTuKhoa(''); setBoLoc('') }
  }, [phienCanMo, moDungPhien])
  const chiMucCanMo = moDungPhien ? hienThi?.findIndex(muc =>
    phienCanMo === 'de-cu-' + muc.cuocBau.cuocBauId
    || muc.cacVong.some(({vong}) => phienCanMo === 'bau-chon-' + vong.vongBauId)) : -1

  function dongForm() {
    setMoForm(false)
    setUngVienIds([])
    setCacVong([{}])
    setCheDoBauChon('AN_DANH')
    setChoDeCu(false); setCuTriDeCu([]); setGioiHanDeCu(1); setKieuDeCu("BOTH")
    setLoi('')
  }

  useEffect(() => {
    const controller = new AbortController()
    goiBauChon(cuocHopId, token, '', { signal: controller.signal })
      .then((ketQua) => { if (!controller.signal.aborted) setDuLieu(ketQua) })
      .catch((error) => { if (!controller.signal.aborted) setLoi(error.message) })
    return () => controller.abort()
  }, [cuocHopId, token, phien, lanTai])

  const danhSachUngVien = (duLieu?.ungVienCoTheChon ?? duLieu?.thanhVien ?? []).filter(n => {
    const trongHop = duLieu?.thanhVien.some(tv => tv.nguoiDungId === n.nguoiDungId)
    return nguonUngVien === "all" || (nguonUngVien === "inside" ? trongHop : !trongHop)
  })
  const ungVienHienThi = danhSachUngVien.filter(n => khopTuKhoa(n.hoTen, timUngVien))
  const ungVienDaChon = ungVienIds.filter(id => (duLieu?.ungVienCoTheChon ?? []).some(n => n.nguoiDungId === id))

  async function gui(duongDan, duLieuGui) {
    if (dangGui) return false
    setDangGui(true)
    setLoi('')
    try {
      await goiBauChon(cuocHopId, token, duongDan, { method: 'POST', duLieu: duLieuGui })
      setLanTai((lan) => lan + 1)
      return true
    } catch (error) {
      setLoi(error.message)
      return false
    } finally {
      setDangGui(false)
    }
  }

  return (
    <div className="space-y-4 text-sm">
      <div className={LOP_THE + ' space-y-4'}>
        <TieuDeHoSo Icon={Award} cap={hienTieuDe ? 'h2' : 'h3'}
          thaoTac={duLieu?.laChuTri && !chiXem && <NutTaoHoSo disabled={dangGui} onClick={() => {
            setLoi('')
            setMoForm(true)
          }}>Tạo cuộc bầu chọn</NutTaoHoSo>}>
          Danh sách cuộc bầu chọn
        </TieuDeHoSo>
        {duLieu?.cuocBau.length > 0 && <LocHoSo tuKhoa={tuKhoa} onTuKhoa={setTuKhoa} nhanTim="Tìm cuộc bầu chọn"
          boLoc={boLoc} onBoLoc={setBoLoc} cacMuc={BO_LOC.map(([ma, ten]) => [ma, ten, locNen?.filter((muc) => khopVong(muc, ma)).length])} />}
        {loi && !moForm && <p role="alert" className="text-red-800 phong-toi:text-phong-do">{loi}</p>}
        {!duLieu && !loi && <p role="status" className={LOP_CHU_PHU}>Đang tải cuộc bầu chọn…</p>}
        {hienThi?.length === 0 && <p role="status" className={LOP_CHU_PHU}>
          {duLieu.cuocBau.length ? 'Không tìm thấy cuộc bầu chọn phù hợp.' : 'Cuộc họp chưa có cuộc bầu chọn.'}
        </p>}
      </div>
      {duLieu?.laChuTri && !chiXem && moForm && (
        <HopThoaiHoSo Icon={Award} tieuDe="Tạo cuộc bầu chọn" dangLuu={dangGui} onDong={dongForm}>
          <form className="space-y-3 text-sm" onSubmit={async (event) => {
            event.preventDefault()
            const form = event.currentTarget
            if (await gui('', { tieuDe: new FormData(form).get('tieuDe'), cheDoBauChon, ungVienIds: ungVienDaChon, cauHinhDeCu:{choDeCu,gioiHanDeCu,kieuDeCu,cuTriIds:cuTriDeCu}, cacVong: cacVong.map((v, i) => ({ ...v, soLuaChonMoiPhieu: v.kieuLuaChon === "FREE" ? (i === 0 ? Math.max(1,ungVienDaChon.length) : cacVong[i-1].soNguoiDuocChon) : v.soLuaChonMoiPhieu })) })) {
              setBoLoc('')
              setTuKhoa('')
              dongForm()
            }
          }}>
            <fieldset className="space-y-2" disabled={dangGui}>
              <label className="block">Tiêu đề
                <input name="tieuDe" required maxLength={255} className={LOP_TRUONG + ' mt-1'} />
              </label>
              <label className="grid gap-1 font-medium">Hình thức bỏ phiếu
                <select className={LOP_TRUONG} value={cheDoBauChon} onChange={e => setCheDoBauChon(e.target.value)}>
                  <option value="AN_DANH">Bỏ phiếu kín (ẩn danh)</option>
                  <option value="CONG_KHAI">Công khai</option>
                </select>
                <span className={LOP_CHU_PHU}>{cheDoBauChon === 'AN_DANH' ? 'Chỉ xem kết quả tổng hợp, không lưu danh tính cùng lựa chọn.' : 'Sau khi đóng vòng, người có quyền xem sẽ thấy tên cử tri và các ứng viên đã chọn.'} Áp dụng cho mọi vòng; không thể đổi sau khi tạo.</span>
              </label>
              <fieldset className="space-y-2">
                <legend>Ứng viên được bầu ({ungVienDaChon.length}/{danhSachUngVien.length})</legend>
                <label className="block">Nguồn ứng viên
                  <select className={LOP_TRUONG} value={nguonUngVien} onChange={e => {setNguonUngVien(e.target.value)}}>
                    <option value="inside">Người đang có mặt</option><option value="outside">Người không có mặt</option><option value="all">Tất cả cán bộ hoạt động</option>
                  </select>
                </label>
                <input className={LOP_TRUONG} placeholder="Tìm ứng viên" value={timUngVien} onChange={e => setTimUngVien(e.target.value)} />
                {ungVienHienThi.length > 0 ? (
                  <>
                    <button type="button" className="underline"
                      onClick={() => setUngVienIds([...new Set([...ungVienDaChon, ...ungVienHienThi.map(n => n.nguoiDungId)])])}>Chọn tất cả đang lọc</button>
                    <DanhSachChon danhSach={ungVienHienThi} daChon={ungVienDaChon} setDaChon={setUngVienIds} />
                  </>
                ) : <p>Không có ứng viên phù hợp.</p>}
              </fieldset>
              <fieldset className="space-y-2">
                <legend>Quyền đề cử</legend>
                <label className="flex items-center gap-2"><input type="checkbox" checked={choDeCu} onChange={e=>setChoDeCu(e.target.checked)}/> Cho phép cử tri đề cử thêm ứng viên</label>
                {choDeCu && <>
                  <label>Hình thức đề cử<select className={LOP_TRUONG} value={kieuDeCu} onChange={e=>setKieuDeCu(e.target.value)}><option value="BOTH">Dropdown và nhập tự do</option><option value="ACCOUNT">Chỉ chọn cán bộ</option><option value="MANUAL">Chỉ nhập tự do</option></select></label>
                  <label>Số đề cử tối đa mỗi cử tri<input className={LOP_TRUONG} type="number" min={1} max={20} required value={gioiHanDeCu} onChange={e=>setGioiHanDeCu(Number(e.target.value))}/></label>
                  <p>Chọn cử tri được đề cử và bỏ phiếu</p>
                  <button type="button" className="underline" onClick={()=>setCuTriDeCu(duLieu.thanhVien.map(n=>n.nguoiDungId))}>Chọn tất cả có mặt</button>
                  <DanhSachChon danhSach={duLieu.thanhVien} daChon={cuTriDeCu} setDaChon={setCuTriDeCu}/>
                </>}
              </fieldset>
              <fieldset className="space-y-2">
                <legend>Cấu hình vòng bầu</legend>
                {cacVong.map((vong, i) => {
                  const soCoTheChon = i === 0 ? (choDeCu ? undefined : ungVienDaChon.length) : cacVong[i - 1].soNguoiDuocChon
                  return (
                    <div key={i} className={LOP_NOI + ' grid gap-2 sm:grid-cols-2'}>
                      <p className="font-semibold sm:col-span-2">Vòng {i + 1}</p>
                      <label className="sm:col-span-2">Cách chọn
                        <select className={LOP_TRUONG} value={vong.kieuLuaChon ?? "EXACT_N"} onChange={e => setCacVong(ds => ds.map((m, j) => j === i ? {...m, kieuLuaChon: e.target.value} : m))}>
                          <option value="EXACT_N">Chọn đúng N</option><option value="MAX_N">Chọn tối đa N</option><option value="FREE">Chọn tự do</option>
                        </select>
                      </label>
                      {[
                        ['soNguoiDuocChon', 'Số người trúng vòng', i === 0 ? soCoTheChon : soCoTheChon - 1],
                        ['soLuaChonMoiPhieu', 'Số người mỗi cử tri chọn', soCoTheChon],
                      ].filter(([khoa]) => khoa !== "soLuaChonMoiPhieu" || vong.kieuLuaChon !== "FREE").map(([khoa, ten, toiDa]) => (
                        <label key={khoa} className="grid gap-1">
                          {ten}
                          <input type="number" required min={1} max={choDeCu && i === 0 ? undefined : Math.max(toiDa || 0, 1)}
                            className={LOP_TRUONG} value={vong[khoa] ?? ''}
                            onChange={(event) => {
                              const giaTri = event.target.value === '' ? null : Number(event.target.value)
                              setCacVong((ds) => ds.map((muc, idx) => idx === i ? { ...muc, [khoa]: giaTri } : muc))
                            }} />
                        </label>
                      ))}
                    </div>
                  )
                })}
                <button type="button" className="mr-3 underline" disabled={(cacVong.at(-1)?.soNguoiDuocChon ?? 0) <= 1}
                  onClick={() => setCacVong((ds) => [...ds, {}])}>Thêm vòng</button>
                {cacVong.length > 1 && <button type="button" className="underline"
                  onClick={() => setCacVong((ds) => ds.slice(0, -1))}>Bỏ vòng cuối</button>}
              </fieldset>
              {loi && <p role="alert" className="text-rose-800 phong-toi:text-phong-do">{loi}</p>}
              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button type="button" className={LOP_NUT_PHU} onClick={dongForm}>Hủy</button>
                <button className={NUT} disabled={choDeCu ? cuTriDeCu.length === 0 : ungVienDaChon.length === 0}>{dangGui ? 'Đang tạo…' : choDeCu ? 'Mở đề cử' : 'Tạo vòng 1'}</button>
              </div>
            </fieldset>
          </form>
        </HopThoaiHoSo>
      )}
      <PhanTrangCuocHop key={JSON.stringify([tuKhoa, boLoc])} danhSach={hienThi} chiMucCanMo={chiMucCanMo}>
        {(trang) => trang.map((mucBau) => { const {cuocBau,cacVong}=mucBau; return (
        <article className={LOP_THE + ' space-y-3'} key={cuocBau.cuocBauId}>
          <TieuDeHoSo Icon={Award} cap="h4" phu={TEN_CHE_DO[cuocBau.cheDoBauChon] ?? TEN_CHE_DO.LICH_SU}>{cuocBau.tieuDe}</TieuDeHoSo>
          <DeCuMo muc={mucBau} danhSach={duLieu.ungVienCoTheChon ?? []} laChuTri={duLieu.laChuTri} chiXem={chiXem} dangGui={dangGui} gui={gui}/>
          {mucBau.ketQuaTongHop && <TongHopBauChon ketQua={mucBau.ketQuaTongHop} />}
          {cacVong.map((muc, i) => <VongBau key={muc.vong.vongBauId} muc={muc} cheDo={cuocBau.cheDoBauChon}
            thanhVien={cuocBau.choDeCu ? duLieu.thanhVien.filter(n=>mucBau.cuTriDeCuIds.includes(n.nguoiDungId)) : duLieu.thanhVien} laChuTri={duLieu.laChuTri} dangGui={dangGui} gui={gui} chiXem={chiXem}
            vongPhuId={cacVong.find(x=>x.vong.vongTruocId===muc.vong.vongBauId && x.vong.soVong===muc.vong.soVong)?.vong.vongBauId}
            lanBauPhu={cacVong.slice(0, i).filter(({ vong }) => vong.soVong === muc.vong.soVong).length} />)}
        </article>
        )})}
      </PhanTrangCuocHop>
    </div>
  )
}
