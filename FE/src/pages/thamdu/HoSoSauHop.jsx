import { useEffect, useState } from 'react'
import { layDanhSachDeXuat } from '../../api/cuocHopApi.js'
import { layBienBanDaPhatHanhCuaToi } from '../../api/bienBanApi.js'
import { layKetLuanDaPhatHanhCuaToi } from '../../api/ketLuanCuocHopApi.js'
import { LocHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_THE, khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'

export default function HoSoSauHop({ token, nguoiDung }) {
  const phienDongBo = useDongBoDuLieu()
  const [ketQua, setKetQua] = useState(null)
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  const daLoc = ketQua?.danhSach.filter((hop) => khopTuKhoa([hop.tieuDe, hop.ma].filter(Boolean).join(' '), tuKhoa)
    && khopKhoangNgay(hop.ketThuc, khoangNgay)
    && (!boLoc || (boLoc === 'du' ? hop.coBienBan && hop.coKetLuan : !(hop.coBienBan && hop.coKetLuan))))
  const nguoiDungId = nguoiDung?.nguoiDungId

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    Promise.allSettled([
      layDanhSachDeXuat(token, signal),
      layBienBanDaPhatHanhCuaToi(token, signal),
      layKetLuanDaPhatHanhCuaToi(token, signal),
    ]).then(([hoSo, bienBan, ketLuan]) => {
      if (signal.aborted) return
      const danhSach = new Map()
      for (const hop of hoSo.value ?? []) {
        if (hop.trangThai === 'DA_KET_THUC' &&
            (hop.nguoiChuTriId === nguoiDungId || hop.duocToChuc)) {
          danhSach.set(hop.cuocHopId, {
            id: hop.cuocHopId,
            tieuDe: hop.tieuDe,
            ma: hop.maCuocHop,
            ketThuc: hop.thoiGianKetThucThucTe,
          })
        }
      }
      for (const [vanBan, truong] of [[bienBan, 'coBienBan'], [ketLuan, 'coKetLuan']]) {
        for (const muc of vanBan.value ?? []) {
          if (!muc.cuocHopId) continue
          const hop = danhSach.get(muc.cuocHopId) ?? {
            id: muc.cuocHopId,
            tieuDe: muc.tieuDeCuocHop,
            ma: muc.cuocHop?.maCuocHop,
            ketThuc: muc.cuocHop?.thoiGianKetThucThucTe,
          }
          danhSach.set(hop.id, { ...hop, [truong]: true })
        }
      }
      setKetQua({
        danhSach: [...danhSach.values()].sort((a, b) =>
          Date.parse(b.ketThuc || 0) - Date.parse(a.ketThuc || 0) || b.id - a.id),
        loi: [hoSo, bienBan, ketLuan].filter((muc) => muc.status === 'rejected').length,
      })
    })
    return () => controller.abort()
  }, [token, nguoiDungId, phienDongBo])

  return (
    <section className={LOP_THE + ' space-y-4'}>
      <div className="em-page-title"><h1>Hồ sơ sau họp</h1></div>
      {!ketQua && <p role="status">Đang tải hồ sơ sau họp…</p>}
      {ketQua?.loi > 0 && <p role="alert" className="text-sm">Một phần danh sách chưa tải được.</p>}
      {ketQua?.danhSach.length === 0 && ketQua.loi === 0 && <p>Chưa có hồ sơ sau họp.</p>}
      {ketQua?.danhSach.length > 0 && <LocHoSo tuKhoa={tuKhoa} onTuKhoa={setTuKhoa} nhanTim="Tìm tên hoặc mã cuộc họp"
        boLoc={boLoc} onBoLoc={setBoLoc} cacMuc={[['', 'Tất cả'], ['du', 'Đủ văn bản'], ['thieu', 'Chưa đủ văn bản']]}
        khoangNgay={khoangNgay} onKhoangNgay={setKhoangNgay} tenKhoangNgay="Ngày kết thúc cuộc họp" />}
      {ketQua?.danhSach.length > 0 && !daLoc.length && <p>Không tìm thấy hồ sơ phù hợp.</p>}
      {daLoc?.length > 0 && (
        <ul className="divide-y divide-slate-200 phong-toi:divide-phong-vien">
          {daLoc.map((hop) => (
            <li key={hop.id} className="em-record-row flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <h2 className="font-semibold">{hop.tieuDe || `Cuộc họp #${hop.id}`}</h2>
                <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
                  {[hop.ma, hop.ketThuc && dinhDangNgayGio(hop.ketThuc),
                    hop.coBienBan && 'Có biên bản', hop.coKetLuan && 'Có kết luận'].filter(Boolean).join(' · ')}
                </p>
              </div>
              <a href={`#cuoc-hop/${hop.id}/tai-lieu`}
                className="inline-flex min-h-11 items-center rounded-lg border border-blue-200 px-4 text-sm font-semibold text-blue-800 hover:bg-blue-50 phong-toi:text-phong-xanh">
                Mở hồ sơ<span className="sr-only"> {hop.tieuDe || `cuộc họp #${hop.id}`}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
