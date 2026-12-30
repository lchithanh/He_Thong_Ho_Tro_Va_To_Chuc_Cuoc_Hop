import { useEffect, useState } from 'react'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import { LocHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_THE, khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import CongCuHoSo from './CongCuHoSo.jsx'
import ChiTietSauHop from './ChiTietSauHop.jsx'
import { useDanhSachHoSo } from './useDanhSachHoSo.js'
import { chuaPhanPhoi, moTa } from './tienDoHoSo.js'
import { VAN_BAN } from './phanPhoi.js'

function khopLoc(hop, loc) {
  if (loc === 'viec') return hop.viec.length > 0
  if (loc === 'chua-cap') return hop.dieuHanh && hop.vanBan.some(chuaPhanPhoi)
  if (loc === 'thuHoi') return hop.vanBan.some((v) => v.trangThai === 'DA_THU_HOI')
  if (loc === 'du') return hop.coBienBan && hop.coKetLuan
  if (loc === 'thieu') return !hop.coBienBan || !hop.coKetLuan
  return true
}

export default function HoSoSauHop({ token, nguoiDung, onMoVanBan, dichThongBao, mucVanBanBanDau, onMoMuc }) {
  const khoa = 'ho-so-sau-hop-' + nguoiDung?.nguoiDungId
  const [loc, setLoc] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(khoa)) || {} } catch { return {} }
  })
  const { tuKhoa = '', boLoc = '', khoangNgay = {}, trang = 0 } = loc
  const kq = useDanhSachHoSo(token)
  useEffect(() => {
    try { sessionStorage.setItem(khoa, JSON.stringify(loc)) } catch { /* Duyệt riêng tư */ }
  }, [loc, khoa])
  const doi = (muc) => setLoc({ ...loc, trang: 0, ...muc })
  const mo = (id, tab) => onMoMuc('ho-so-sau-hop', false, tab, { dich: id })
  const ve = () => onMoMuc('ho-so-sau-hop')
  if (!kq) return <ChoDuLieu>Đang tải hồ sơ sau họp…</ChoDuLieu>
  if (dichThongBao?.cuocHopId) {
    const hop = kq.danhSach.find((h) => h.id === Number(dichThongBao.cuocHopId))
    return (
      <section className="space-y-4">
        <button type="button" className="font-semibold text-teal-800" onClick={ve}>← Quay lại hồ sơ sau họp</button>
        {hop ? <ChiTietSauHop key={hop.id + '-' + mucVanBanBanDau} hop={hop} token={token} dich={mucVanBanBanDau}
          khoa={khoa + '-' + hop.id} onMoVanBan={onMoVanBan} />
          : <p>{kq.loi ? 'Không tải được hồ sơ.' : 'Chưa có văn bản còn hiệu lực hoặc bạn không có quyền xem hồ sơ này.'}</p>}
      </section>
    )
  }
  const ds = kq.danhSach.filter((h) => khopLoc(h, boLoc) &&
    khopTuKhoa([h.tieuDe, h.ma, h.chuTri].join(' '), tuKhoa) && khopKhoangNgay(h.ketThuc, khoangNgay))
  return (
    <section className={LOP_THE + ' space-y-4'}>
      <div className="em-page-title"><h1>Hồ sơ sau họp</h1></div>
      {kq.loi && <p role="alert">Một phần dữ liệu chưa tải được. Hãy tải lại trước khi xử lý.</p>}
      <LocHoSo tuKhoa={tuKhoa} onTuKhoa={(v) => doi({ tuKhoa: v })} nhanTim="Tìm cuộc họp, mã hoặc chủ trì"
        boLoc={boLoc} onBoLoc={(v) => doi({ boLoc: v })}
        cacMuc={[['', 'Tất cả'], ['viec', 'Cần tôi xử lý'], ['chua-cap', 'Chưa phân phối'],
          ['du', 'Đủ hai văn bản'], ['thieu', 'Chưa đủ văn bản'], ['thuHoi', 'Có văn bản thu hồi']]}
        khoangNgay={khoangNgay} onKhoangNgay={(v) => doi({ khoangNgay: v })} tenKhoangNgay="Ngày kết thúc" />
      {!ds.length && <p>Không có hồ sơ phù hợp.</p>}
      <PhanTrangCuocHop danhSach={ds} trangBanDau={trang} onDoiTrang={(v) => doi({ trang: v })}>
        {(cacHop) => <ul className="divide-y divide-slate-200">
          {cacHop.map((hop) => (
            <li key={hop.id} className="flex flex-wrap items-center gap-3 py-4">
              <div className="min-w-0 flex-1 basis-72">
                <button type="button" className="text-left font-bold text-slate-900 hover:underline"
                  onClick={() => mo(hop.id)}>{hop.tieuDe}</button>
                <p className="mt-1 text-sm text-slate-600">{[hop.ma, hop.chuTri && 'Chủ trì ' + hop.chuTri,
                  hop.ketThuc && dinhDangNgayGio(hop.ketThuc)].filter(Boolean).join(' · ')}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {hop.vanBan.map((vb) => (
                    <button key={vb.loai} type="button" onClick={() => mo(hop.id, vb.loai)}
                      className="rounded-md bg-slate-100 px-2 py-1 text-left text-sm text-slate-700 hover:bg-teal-50">
                      <strong>{VAN_BAN[vb.loai]}</strong> · {moTa(vb)}
                      {chuaPhanPhoi(vb) && <span className="text-amber-800"> · v{vb.ban} chưa phân phối</span>}
                    </button>
                  ))}
                </div>
              </div>
              <button type="button" onClick={() => mo(hop.id)}
                className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white">Mở hồ sơ</button>
              <CongCuHoSo hop={hop} token={token} thaoTacNhanh />
            </li>
          ))}
        </ul>}
      </PhanTrangCuocHop>
    </section>
  )
}
