import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { goiNghiSu } from '../../api/nghiepVuCuocHopApi.js'
import { LOP_NUT_CHINH, LOP_NUT_PHU } from '../../components/giaoDienPhongHop.js'
import { LOP_TRUONG } from '../../components/lopBieuMau.js'
import { HopThoaiHoSo, NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import ClipboardList from 'lucide-react/dist/esm/icons/clipboard-list.mjs'

const NHAN = {
  CHUA_THUC_HIEN: ['Chưa thực hiện', 'thuong'],
  DANG_THUC_HIEN: ['Đang thảo luận', 'xanh'],
  DA_HOAN_THANH: ['Đã thảo luận xong', 'luc'],
  TAM_HOAN: ['Tạm hoãn', 'vang'],
  KHONG_THUC_HIEN: ['Không thực hiện', 'thuong'],
}
const ten = ma => NHAN[ma]?.[0] ?? ma

export default function ChuongTrinhCuocHop({ cuocHopId, token, readOnly = false, noiDungDuKien }) {
  const phien = useDongBoDuLieu()
  const [duLieu, setDuLieu] = useState(null)
  const [loi, setLoi] = useState('')
  const [loiLuu, setLoiLuu] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [thaoTac, setThaoTac] = useState(null)
  const [dangLuu, setDangLuu] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    goiNghiSu(cuocHopId, token, '', { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) { setDuLieu(data); setLoi('') } })
      .catch(e => { if (!controller.signal.aborted) { setLoi(e.message); setDuLieu(null) } })
    return () => controller.abort()
  }, [cuocHopId, token, lanTai, phien])

  const ds = duLieu?.muc ?? []
  const coTheSua = duLieu?.coTheSua && !readOnly
  const dangThaoLuan = ds.some(m => m.trangThai === 'DANG_THUC_HIEN')
  const daXuLy = ds.filter(m => ['DA_HOAN_THANH', 'TAM_HOAN', 'KHONG_THUC_HIEN'].includes(m.trangThai)).length
  const tongPhut = ds.reduce((sum, m) => sum + (m.thoiLuongPhut ?? 0), 0)
  function mo(loai, muc = null, trangThai = null) {
    setLoiLuu('')
    setThaoTac({ loai, muc, trangThai })
  }
  async function luu(e) {
    e.preventDefault()
    if (dangLuu || !coTheSua || !thaoTac) return
    const f = new FormData(e.currentTarget)
    const { loai, muc, trangThai } = thaoTac
    const noiDung = {
      tieuDe: String(f.get('tieuDe') ?? '').trim(),
      noiDung: String(f.get('noiDung') ?? '').trim(),
      thoiLuongPhut: Number(f.get('thoiLuongPhut')) || null,
      phienBan: muc?.phienBan ?? null,
    }
    setLoiLuu('')
    setDangLuu(true)
    try {
      if (loai === 'chuyen') {
        await goiNghiSu(cuocHopId, token, '/' + muc.nghiSuId + '/trang-thai', {
          method: 'POST', duLieu: { trangThai, ghiNhan: String(f.get('ghiNhan') ?? '').trim(), phienBan: muc.phienBan },
        })
      } else {
        await goiNghiSu(cuocHopId, token, muc ? '/' + muc.nghiSuId : '', {
          method: muc ? 'PUT' : 'POST', duLieu: noiDung,
        })
      }
      setThaoTac(null)
      setLanTai(n => n + 1)
    } catch (error) {
      setLoiLuu(error.message)
      if (error.status === 409) {
        setLoiLuu(error.message + ' Đóng hộp thoại và mở lại nội dung để lấy phiên bản mới.')
        setLanTai(n => n + 1)
      }
    } finally {
      setDangLuu(false)
    }
  }

  return <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 phong-toi:border-phong-vien phong-toi:bg-phong-mat">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h3 className="flex items-center gap-2 font-semibold"><ClipboardList size={18} aria-hidden="true"/> Chương trình cuộc họp</h3>
        {duLieu && <p className="mt-1 text-xs text-slate-600 phong-toi:text-phong-chu-phu">{daXuLy}/{ds.length} nội dung đã ghi nhận trạng thái {tongPhut > 0 && '· ' + tongPhut + ' phút dự kiến'}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        {coTheSua && <button type="button" className={LOP_NUT_CHINH} disabled={dangLuu} onClick={() => mo('tao')}>Thêm nội dung</button>}
        <button type="button" className={LOP_NUT_PHU} onClick={() => setLanTai(n => n + 1)}>Tải lại</button>
      </div>
    </header>
    {loi && <p role="alert" className="text-sm text-rose-800 phong-toi:text-phong-do">{loi}</p>}
    {!loi && !duLieu && <p role="status" className="text-sm">Đang tải chương trình…</p>}
    {duLieu && !ds.length && <div className="rounded-lg bg-slate-50 p-3 text-sm phong-toi:bg-phong-mat-noi">
      <p>Chưa có nội dung chương trình được lập.</p>
      {coTheSua && <p>Chia nội dung dự kiến thành các mục để ghi nhận tiến độ khi họp.</p>}
      {noiDungDuKien && <details className="mt-2"><summary className="cursor-pointer font-medium">Xem nội dung đề xuất gốc</summary><p className="mt-2 whitespace-pre-wrap break-words">{noiDungDuKien}</p></details>}
    </div>}
    <ol className="space-y-2">
      {ds.map(m => <li key={m.nghiSuId} className={'rounded-lg border p-3 ' + (m.trangThai === 'DANG_THUC_HIEN' ? 'border-blue-300 bg-blue-50/60 phong-toi:bg-phong-mat-noi' : 'border-slate-200 phong-toi:border-phong-vien')}>
        <div className="flex flex-wrap items-center gap-2">
          <strong className="min-w-0 flex-1 break-words">{m.thuTu}. {m.tieuDe}</strong>
          <NhanHoSo mau={NHAN[m.trangThai]?.[1]}>{ten(m.trangThai)}</NhanHoSo>
          {m.thoiLuongPhut && <span className="text-xs text-slate-600">{m.thoiLuongPhut} phút</span>}
        </div>
        {m.noiDung && <p className="mt-2 whitespace-pre-wrap break-words text-sm">{m.noiDung}</p>}
        {m.ghiNhan && <div className="mt-2 rounded bg-slate-50 p-2 text-sm phong-toi:bg-phong-mat-noi"><strong>{m.trangThai === 'DA_HOAN_THANH' ? 'Kết quả thảo luận (ghi nhận)' : 'Ghi nhận gần nhất'}</strong><p className="whitespace-pre-wrap break-words">{m.ghiNhan}</p></div>}
        {m.ngayCapNhat && <p className="mt-1 text-xs text-slate-500">Cập nhật {dinhDangNgayGio(m.ngayCapNhat)}</p>}
        {coTheSua && <div className="mt-2 flex flex-wrap gap-2">
          {m.trangThai === 'CHUA_THUC_HIEN' && <button type="button" className={LOP_NUT_PHU} onClick={() => mo('sua', m)}>Sửa nội dung</button>}
          {duLieu.dangHop && ['CHUA_THUC_HIEN','TAM_HOAN'].includes(m.trangThai) && <button type="button" className={LOP_NUT_CHINH} disabled={dangThaoLuan}
            onClick={() => mo('chuyen', m, 'DANG_THUC_HIEN')}>{m.trangThai === 'TAM_HOAN' ? 'Tiếp tục' : 'Bắt đầu thảo luận'}</button>}
          {m.trangThai === 'DANG_THUC_HIEN' && <button type="button" className={LOP_NUT_CHINH} onClick={() => mo('chuyen', m, 'DA_HOAN_THANH')}>Ghi nhận kết quả</button>}
          {duLieu.dangHop && ['CHUA_THUC_HIEN','DANG_THUC_HIEN'].includes(m.trangThai) && <button type="button" className={LOP_NUT_PHU} onClick={() => mo('chuyen', m, 'TAM_HOAN')}>Tạm hoãn</button>}
          {['CHUA_THUC_HIEN','DANG_THUC_HIEN','TAM_HOAN'].includes(m.trangThai) && <button type="button" className={LOP_NUT_PHU} onClick={() => mo('chuyen', m, 'KHONG_THUC_HIEN')}>Không thực hiện</button>}
        </div>}
      </li>)}
    </ol>
    {coTheSua && dangThaoLuan && <p className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">Ghi nhận kết quả, tạm hoãn hoặc bỏ mục đang thảo luận trước khi mở mục tiếp theo.</p>}
    {thaoTac && <HopThoaiHoSo Icon={ClipboardList} tieuDe={thaoTac.loai === 'chuyen' ? ten(thaoTac.trangThai) : thaoTac.muc ? 'Sửa nội dung chương trình' : 'Thêm nội dung chương trình'}
      dangLuu={dangLuu} onDong={() => setThaoTac(null)}>
      <form onSubmit={luu} className="space-y-3">
        {thaoTac.loai === 'chuyen' ? <>
          <p className="font-semibold">{thaoTac.muc.tieuDe}</p>
          {thaoTac.trangThai === 'DANG_THUC_HIEN' ? <p className="text-sm">Nội dung này sẽ được hiển thị là đang thảo luận cho người tham dự.</p> : <label className="block text-sm font-medium">
            {thaoTac.trangThai === 'DA_HOAN_THANH' ? 'Tóm tắt kết quả thảo luận (không thay thế nghị quyết hay biên bản)' : 'Lý do (bắt buộc)'}
            <textarea name="ghiNhan" required maxLength={4000} rows={4} className={LOP_TRUONG} />
            <small className="block text-slate-500">Thông tin này được hiển thị cho người có quyền xem phòng họp.</small>
          </label>}
        </> : <>
          <label className="block text-sm font-medium">Tên nội dung<input name="tieuDe" required maxLength={255} className={LOP_TRUONG} defaultValue={thaoTac.muc?.tieuDe ?? ''}/></label>
          <label className="block text-sm font-medium">Nội dung dự kiến<textarea name="noiDung" maxLength={4000} rows={3} className={LOP_TRUONG} defaultValue={thaoTac.muc?.noiDung ?? ''}/></label>
          <label className="block text-sm font-medium">Thời lượng dự kiến (phút)<input name="thoiLuongPhut" type="number" min="1" max="1440" step="1" className={LOP_TRUONG} defaultValue={thaoTac.muc?.thoiLuongPhut ?? ''}/></label>
        </>}
        {loiLuu && <p role="alert" className="text-sm text-rose-800">{loiLuu}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className={LOP_NUT_PHU} disabled={dangLuu} onClick={() => setThaoTac(null)}>Đóng</button>
          <button type="submit" className={LOP_NUT_CHINH} disabled={dangLuu || !coTheSua}>{dangLuu ? 'Đang lưu…' : 'Xác nhận'}</button>
        </div>
      </form>
    </HopThoaiHoSo>}
  </section>
}
