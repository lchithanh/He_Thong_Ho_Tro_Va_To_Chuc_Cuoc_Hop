import { useEffect, useState } from 'react'
import TienDoBoPhieu from '../../components/TienDoBoPhieu.jsx'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import Award from 'lucide-react/dist/esm/icons/award.mjs'
import { HopThoaiHoSo, LocHoSo, NhanHoSo, NutTaoHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopTuKhoa, LOP_CHU_PHU, LOP_NOI, LOP_NUT_CHINH, LOP_NUT_PHU, LOP_THE, LOP_TRUONG } from '../../components/giaoDienPhongHop.js'
import { goiBauChon } from '../../api/nghiepVuCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'

const NUT = LOP_NUT_CHINH
const MAU_TRANG_THAI = { DANG_MO: 'vang', DA_CHOT: 'luc', CHO_PHAN_DINH: 'vang', DA_HUY: 'do' }
const MAU_KET_QUA = { DUOC_CHON: 'luc', DONG_PHIEU: 'vang' }
const BO_LOC = [['', 'Tất cả'], ['DANG_MO', 'Đang nhận phiếu'], ['NHAP', 'Chưa mở'], ['CHO_PHAN_DINH', 'Chờ bầu phụ'], ['da-chot', 'Đã kết thúc']]
const KET_QUA = { DUOC_CHON: 'Được chọn', DONG_PHIEU: 'Đồng phiếu', LOAI: 'Dừng ở vòng này' }
const TRANG_THAI = { NHAP: 'Chưa mở', DANG_MO: 'Đang nhận phiếu', DA_CHOT: 'Đã chốt', CHO_PHAN_DINH: 'Chờ bầu phụ', DA_HUY: 'Đã đóng vì chưa có phiếu' }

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

function VongBau({ muc, thanhVien, laChuTri, lanBauPhu, dangGui, gui, chiXem }) {
  const [daChon, setDaChon] = useState([])
  const [cuTriIds, setCuTriIds] = useState([])
  const cuTriConCoMat = cuTriIds.filter((id) => thanhVien.some((nguoi) => nguoi.nguoiDungId === id))
  const { vong, ungVien, duocBoPhieu, daBoPhieu } = muc
  const { vongBauId, soVong, soNguoiDuocChon, soLuaChonMoiPhieu, trangThai } = vong
  const gioiHan = vong.kieuLuaChon === "FREE" ? ungVien.length : soLuaChonMoiPhieu
  const phieuHopLe = daChon.length > 0 && daChon.length <= gioiHan && (vong.kieuLuaChon === "FREE" || vong.kieuLuaChon === "MAX_N" || daChon.length === gioiHan)
  const coTheBoPhieu = !chiXem && trangThai === 'DANG_MO' && duocBoPhieu && !daBoPhieu
  const hienKetQua = ['DA_CHOT', 'CHO_PHAN_DINH'].includes(trangThai)
  const soCuTri = muc.thongKe?.soCuTri
  const soDaBoPhieu = muc.thongKe?.soDaBoPhieu
  const soPhieu = soDaBoPhieu ?? Math.max(0, ...ungVien.map((muc) => muc.soLuotChon ?? 0))
  return (
    <section id={`bau-chon-${vongBauId}`} tabIndex={-1} className="em-flow-card em-ballot scroll-mt-32 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold">{lanBauPhu ? `Bầu phụ vòng ${soVong} · Lượt ${lanBauPhu}` : `Vòng ${soVong}`}</h4>
        <NhanHoSo mau={MAU_TRANG_THAI[trangThai]}>{TRANG_THAI[trangThai]}</NhanHoSo>
      </div>
      <dl className="em-flow-facts grid grid-cols-2 gap-3">
        <div><dt>Số suất</dt><dd>{soNguoiDuocChon}</dd></div>
        <div><dt>Lựa chọn mỗi phiếu</dt><dd>{vong.kieuLuaChon === "FREE" ? "Tự do" : vong.kieuLuaChon === "MAX_N" ? "Tối đa " + gioiHan : "Đúng " + gioiHan}</dd></div>
      </dl>
      {(coTheBoPhieu || hienKetQua || (trangThai === 'DANG_MO' && soCuTri != null)) && (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(14rem,1fr)]">
          {coTheBoPhieu && <form className="space-y-3" onSubmit={(event) => {
            event.preventDefault()
            if (phieuHopLe) gui(`/vong/${vongBauId}/phieu`, { ungVienIds: daChon })
          }}>
            <fieldset disabled={dangGui} className="space-y-3">
              <legend className="mb-2 font-bold">Danh sách ứng viên</legend>
              {vong.kieuLuaChon === "FREE" && <button type="button" className="underline" onClick={() => setDaChon(daChon.length === ungVien.length ? [] : ungVien.map(u => u.nguoiDungId))}>{daChon.length === ungVien.length ? "Bỏ chọn tất cả" : "Chọn tất cả"}</button>}
              <DanhSachChon danhSach={ungVien} gioiHan={gioiHan} daChon={daChon} setDaChon={setDaChon} theUngVien />
              <button className={NUT} disabled={!phieuHopLe}>Gửi phiếu</button>
            </fieldset>
          </form>}
          {hienKetQua && <section aria-label="Kết quả vòng bầu" className="min-w-0 space-y-3">
            <h5 className="font-bold">Kết quả vòng bầu</h5>
            <ul className="space-y-2">
              {ungVien.map((u) => <li className="rounded-lg border border-slate-200 p-2.5 phong-toi:border-phong-vien" key={u.nguoiDungId}>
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
      {daBoPhieu && trangThai === 'DANG_MO' && <p role="status">Đã gửi phiếu.</p>}
      {!chiXem && laChuTri && trangThai === 'NHAP' && (
        <fieldset className="space-y-2" disabled={dangGui}>
          <legend>Cử tri được bỏ phiếu ({cuTriConCoMat.length})</legend>
          {thanhVien.length > 0 ? (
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
      {!chiXem && laChuTri && trangThai === 'DANG_MO' && <button type="button" className={LOP_NUT_PHU}
        disabled={dangGui} onClick={() => gui(`/vong/${vongBauId}/dong`)}>Đóng vòng và kiểm phiếu</button>}
    </section>
  )
}

export default function BauChonCuocHop({ cuocHopId, token, chiXem = false, hienTieuDe = true }) {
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
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState('')
  const khopVong = ({ cacVong }, loc) => {
    const trangThai = cacVong.at(-1)?.vong.trangThai
    return !loc || (loc === 'da-chot' ? ['DA_CHOT', 'DA_HUY'].includes(trangThai) : trangThai === loc)
  }
  const locNen = duLieu?.cuocBau.filter(({ cuocBau }) => khopTuKhoa(cuocBau.tieuDe, tuKhoa))
  const hienThi = locNen?.filter((muc) => khopVong(muc, boLoc))

  function dongForm() {
    setMoForm(false)
    setUngVienIds([])
    setCacVong([{}])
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
  const ungVienDaChon = ungVienIds.filter(id => danhSachUngVien.some(n => n.nguoiDungId === id))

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
            if (await gui('', { tieuDe: new FormData(form).get('tieuDe'), ungVienIds: ungVienDaChon, cacVong: cacVong.map((v, i) => ({ ...v, soLuaChonMoiPhieu: v.kieuLuaChon === "FREE" ? (i === 0 ? ungVienDaChon.length : cacVong[i-1].soNguoiDuocChon) : v.soLuaChonMoiPhieu })) })) {
              setBoLoc('')
              setTuKhoa('')
              dongForm()
            }
          }}>
            <fieldset className="space-y-2" disabled={dangGui}>
              <label className="block">Tiêu đề
                <input name="tieuDe" required maxLength={255} className={LOP_TRUONG + ' mt-1'} />
              </label>
              <fieldset className="space-y-2">
                <legend>Ứng viên được bầu ({ungVienDaChon.length}/{danhSachUngVien.length})</legend>
                <label className="block">Nguồn ứng viên
                  <select className={LOP_TRUONG} value={nguonUngVien} onChange={e => {setNguonUngVien(e.target.value); setUngVienIds([])}}>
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
                <legend>Cấu hình vòng bầu</legend>
                {cacVong.map((vong, i) => {
                  const soCoTheChon = i === 0 ? ungVienDaChon.length : cacVong[i - 1].soNguoiDuocChon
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
                          <input type="number" required min={1} max={Math.max(toiDa || 0, 1)}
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
                <button className={NUT} disabled={ungVienDaChon.length === 0}>{dangGui ? 'Đang tạo…' : 'Tạo vòng 1'}</button>
              </div>
            </fieldset>
          </form>
        </HopThoaiHoSo>
      )}
      <PhanTrangCuocHop key={JSON.stringify([tuKhoa, boLoc])} danhSach={hienThi}>
        {(trang) => trang.map(({ cuocBau, cacVong }) => (
        <article className={LOP_THE + ' space-y-3'} key={cuocBau.cuocBauId}>
          <TieuDeHoSo Icon={Award} cap="h4">{cuocBau.tieuDe}</TieuDeHoSo>
          {cacVong.map((muc, i) => <VongBau key={muc.vong.vongBauId} muc={muc}
            thanhVien={duLieu.thanhVien} laChuTri={duLieu.laChuTri} dangGui={dangGui} gui={gui} chiXem={chiXem}
            lanBauPhu={cacVong.slice(0, i).filter(({ vong }) => vong.soVong === muc.vong.soVong).length} />)}
        </article>
        ))}
      </PhanTrangCuocHop>
    </div>
  )
}
