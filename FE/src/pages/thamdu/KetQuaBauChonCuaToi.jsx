import { useState } from 'react'
import Award from 'lucide-react/dist/esm/icons/award.mjs'
import Panel from '../../components/ui/Panel.jsx'
import Feedback from '../../components/ui/Feedback.jsx'
import { LocHoSo, NhanHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'

const TRANG_THAI = {
  DA_CHOT: ['luc', 'Đã chốt vòng'],
  CHO_PHAN_DINH: ['vang', 'Chờ bầu phụ'],
  DA_HUY: ['do', 'Đóng vì chưa có phiếu'],
}
const KET_QUA = {
  DUOC_CHON: ['luc', 'Được chọn ở vòng này'],
  DONG_PHIEU: ['vang', 'Đồng phiếu'],
  LOAI: ['thuong', 'Dừng ở vòng này'],
}

function KetQuaVong({ vong }) {
  const [mau, ten] = TRANG_THAI[vong.trangThai]
  return <section className="rounded-lg border border-app-border bg-app-surface p-3 space-y-3" aria-label={`Kết quả vòng ${vong.soVong}`}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h4 className="font-semibold">{vong.phanDinh ? 'Bầu phụ vòng' : 'Vòng'} {vong.soVong}</h4>
      <NhanHoSo mau={mau}>{ten}</NhanHoSo>
    </div>
    <p className="text-sm text-app-muted">
      {vong.soDaBoPhieu}/{vong.soCuTri} cử tri đã bỏ phiếu · {vong.soNguoiDuocChon} suất
    </p>
    {vong.trangThai === 'CHO_PHAN_DINH' && <Feedback variant="warning">Kết quả tạm thời, còn chờ bầu phụ phân định.</Feedback>}
    {vong.trangThai === 'DA_HUY' ? <p className="text-sm text-app-muted">Không có phiếu được gửi, không có ứng viên được chọn.</p> :
      <ul className="space-y-2">
        {vong.ungVien.map(u => {
          const ketQua = KET_QUA[u.ketQua]
          return <li key={u.ungVienId} className="rounded-lg border border-app-border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="wrap-anywhere">{u.hoTen}</strong>
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-sm tabular-nums">{u.soLuotChon ?? 0} lượt chọn</span>
                {ketQua && <NhanHoSo mau={ketQua[0]}>{ketQua[1]}</NhanHoSo>}
              </span>
            </div>
            {vong.soDaBoPhieu > 0 && <progress className={'mt-2 block h-2 w-full ' + (u.ketQua === 'DUOC_CHON' ? 'accent-emerald-700' : 'accent-brand-action')}
              aria-label={`Lượt chọn của ${u.hoTen}`} value={u.soLuotChon ?? 0} max={vong.soDaBoPhieu} />}
          </li>
        })}
      </ul>}
  </section>
}

export default function KetQuaBauChonCuaToi({ duLieu }) {
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  const theoCuocBau = new Map()
  for (const vong of duLieu?.danhSach ?? []) {
    if (!TRANG_THAI[vong.trangThai]) continue
    if (!theoCuocBau.has(vong.cuocBauId)) theoCuocBau.set(vong.cuocBauId, { ...vong, cacVong: [] })
    theoCuocBau.get(vong.cuocBauId).cacVong.push(vong)
  }
  const danhSach = [...theoCuocBau.values()]
  const daLoc = danhSach.filter(muc => khopTuKhoa([muc.tieuDe, muc.tieuDeCuocHop].filter(Boolean).join(' '), tuKhoa)
    && khopKhoangNgay(muc.thoiGianHop, khoangNgay)
    && (!boLoc || muc.cacVong.some(vong => vong.trangThai === boLoc)))
  return <Panel className="space-y-4" aria-label="Kết quả bầu chọn">
    <TieuDeHoSo Icon={Award} cap="h2"
      phu="Tra cứu kết quả từng vòng bầu đã đóng của các cuộc họp bạn có quyền xem.">
      Kết quả bầu chọn{duLieu?.danhSach && ` (${danhSach.length} cuộc bầu)`}
    </TieuDeHoSo>
    {!duLieu ? <Feedback>Đang tải kết quả bầu chọn…</Feedback> : duLieu.loi ?
      <Feedback variant="danger">Chưa tải được kết quả bầu chọn. {duLieu.loi}</Feedback> :
      !danhSach.length ? <Feedback variant="neutral">Chưa có kết quả bầu chọn liên quan đến bạn.</Feedback> : <>
        <LocHoSo tuKhoa={tuKhoa} onTuKhoa={setTuKhoa} nhanTim="Tìm tên cuộc bầu hoặc cuộc họp"
          boLoc={boLoc} onBoLoc={setBoLoc} cacMuc={[['', 'Tất cả'], ['DA_CHOT', 'Có vòng đã chốt'], ['CHO_PHAN_DINH', 'Chờ bầu phụ'], ['DA_HUY', 'Có vòng không có phiếu']]}
          khoangNgay={khoangNgay} onKhoangNgay={setKhoangNgay} tenKhoangNgay="Ngày họp" />
        {!daLoc.length && <Feedback variant="neutral">Không tìm thấy kết quả phù hợp bộ lọc.</Feedback>}
        <PhanTrangCuocHop key={JSON.stringify([tuKhoa, boLoc, khoangNgay])} danhSach={daLoc}>
          {trang => <div className="space-y-3">{trang.map(muc =>
            <details key={muc.cuocBauId} className="rounded-xl border border-app-border bg-app-bg p-3">
              <summary className="cursor-pointer font-semibold">
                <span className="wrap-anywhere">{muc.tieuDe}</span>
                <span className="ml-2 text-xs font-normal text-app-muted">{muc.cacVong.length} vòng đã đóng · Xem chi tiết</span>
                <span className="mt-1 block text-sm font-normal text-app-muted">{muc.tieuDeCuocHop} · {dinhDangNgayGio(muc.thoiGianHop)}</span>
                <span className="mt-2 flex flex-wrap gap-2">
                  {[...new Set(muc.cacVong.map(vong => vong.trangThai))].map(tt =>
                    <NhanHoSo key={tt} mau={TRANG_THAI[tt][0]}>{TRANG_THAI[tt][1]}</NhanHoSo>)}
                </span>
              </summary>
              <div className="mt-3 space-y-3">{muc.cacVong.map(vong => <KetQuaVong key={vong.vongBauId} vong={vong} />)}</div>
            </details>
          )}</div>}
        </PhanTrangCuocHop>
      </>}
  </Panel>
}
