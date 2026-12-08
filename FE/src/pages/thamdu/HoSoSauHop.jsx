import { Link } from 'react-router-dom'
import { urlPhongHop, urlHoSoThamDu } from '../../router/workspaceRoutes.js'
import { useEffect, useState } from 'react'
import { layHoSoSauHopCuaToi } from '../../services/tham-du/thanhVienService.js'
import { layDanhSachDeXuat } from '../../services/cuoc-hop/deXuatService.js'
import { layBienBanDaPhatHanhCuaToi } from '../../services/van-ban/bienBanService.js'
import { layKetLuanDaPhatHanhCuaToi } from '../../services/van-ban/ketLuanService.js'
import { LocHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_THE, khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { useDongBoDuLieu } from '../../hooks/useDongBoDuLieu.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'

function moTaVanBan(trangThai, loai) {
  if (!trangThai) return null
  if (['DA_DUYET', 'DA_PHE_DUYET'].includes(trangThai)) {
    return loai === 'Biên bản' ? 'Chờ thư ký phát hành' : 'Chờ chủ trì phát hành'
  }
  return { CHUA_PHAT_HANH: 'Chưa phát hành', CHUA_SOAN: 'Chưa soạn', NHAP: 'Đang soạn', CHO_DUYET: 'Chờ chủ trì duyệt',
    TRA_LAI: 'Cần chỉnh sửa', DA_PHAT_HANH: 'Đã phát hành' }[trangThai] ?? trangThai
}

export default function HoSoSauHop({ token, nguoiDung, onMoVanBan }) {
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
      layHoSoSauHopCuaToi(token, signal),
      layDanhSachDeXuat(token, signal),
      layBienBanDaPhatHanhCuaToi(token, signal),
      layKetLuanDaPhatHanhCuaToi(token, signal),
    ]).then(([phongHop, hoSo, bienBan, ketLuan]) => {
      if (signal.aborted) return
      const danhSach = new Map((phongHop.value ?? []).map(hop => [hop.cuocHopId, {
        id: hop.cuocHopId, tieuDe: hop.tieuDe, ma: hop.maCuocHop, ketThuc: hop.thoiGianKetThucThucTe,
      }]))
      for (const hop of hoSo.value ?? []) {
        if (hop.trangThai === 'DA_KET_THUC' &&
            (hop.nguoiChuTriId === nguoiDungId || hop.duocToChuc)) {
          danhSach.set(hop.cuocHopId, {
            ...danhSach.get(hop.cuocHopId),
            coQuyenXuLy: true,
            id: hop.cuocHopId,
            tieuDe: hop.tieuDe,
            ma: hop.maCuocHop,
            ketThuc: hop.thoiGianKetThucThucTe,
            trangThaiBienBan: hop.trangThaiBienBan,
            trangThaiKetLuan: hop.trangThaiKetLuan,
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
      for (const hop of danhSach.values()) {
        if (hop.trangThaiBienBan === 'DA_PHAT_HANH') hop.coBienBan = true
        if (hop.trangThaiKetLuan === 'DA_PHAT_HANH') hop.coKetLuan = true
        if (!hop.coBienBan && !hop.trangThaiBienBan && bienBan.status === 'fulfilled') hop.trangThaiBienBan = 'CHUA_PHAT_HANH'
        if (!hop.coKetLuan && !hop.trangThaiKetLuan && ketLuan.status === 'fulfilled') hop.trangThaiKetLuan = 'CHUA_PHAT_HANH'
      }
      setKetQua({
        danhSach: [...danhSach.values()].sort((a, b) =>
          Date.parse(b.ketThuc || 0) - Date.parse(a.ketThuc || 0) || b.id - a.id),
        loi: [phongHop, hoSo, bienBan, ketLuan].filter((muc) => muc.status === 'rejected').length,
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
                  {[hop.ma, hop.ketThuc && dinhDangNgayGio(hop.ketThuc)].filter(Boolean).join(' · ')}
                </p>
                <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700">
                  {[
                    ['Biên bản', 'bien-ban', hop.coBienBan ? 'DA_PHAT_HANH' : hop.trangThaiBienBan],
                    ['Kết luận', 'ket-luan', hop.coKetLuan ? 'DA_PHAT_HANH' : hop.trangThaiKetLuan],
                  ].filter(([, , trangThai]) => trangThai).map(([ten, tab, trangThai]) => (
                    <li key={tab}>
                      {hop.coQuyenXuLy && onMoVanBan && trangThai !== 'DA_PHAT_HANH' && trangThai !== 'CHUA_PHAT_HANH'
                        ? <button type="button" className="rounded py-1 text-left text-blue-900 hover:underline"
                            onClick={() => onMoVanBan(hop.id, tab)}><strong>{ten}</strong> · {moTaVanBan(trangThai, ten)}</button>
                        : trangThai === 'DA_PHAT_HANH'
                          ? <Link to={urlHoSoThamDu(hop.id, tab, 'ho-so-sau-hop')} className="text-brand-action hover:underline"><strong>{ten}</strong> · {moTaVanBan(trangThai, ten)}</Link>
                          : <span><strong>{ten}</strong> · {moTaVanBan(trangThai, ten)}</span>}
                    </li>
                  ))}
                </ul>
              </div>
              <Link to={urlPhongHop(hop.id, 'ke-hoach-tai-lieu', { chiXem: true, nguon: 'ho-so-sau-hop' })}
                className="inline-flex min-h-11 items-center rounded-lg border border-blue-200 px-4 text-sm font-semibold text-blue-800 hover:bg-blue-50 phong-toi:text-phong-xanh">
                Mở hồ sơ<span className="sr-only"> {hop.tieuDe || `cuộc họp #${hop.id}`}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
