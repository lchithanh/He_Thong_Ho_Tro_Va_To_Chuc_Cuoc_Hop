import CongCuHoSo from './CongCuHoSo.jsx'
import { taoUrl } from '../../layouts/dieuHuongUrl.js'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import KhoTaiLieuSauHop from './KhoTaiLieuSauHop.jsx'
import DongHoSoCuocHop from '../../components/DongHoSoCuocHop.jsx'
import { useEffect, useState } from 'react'
import { layDanhSachDeXuat } from '../../api/deXuatApi.js'
import { layBienBanDaPhatHanhCuaToi } from '../../api/bienBanApi.js'
import { layKetLuanDaPhatHanhCuaToi } from '../../api/ketLuanCuocHopApi.js'
import { LocHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_THE, khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'

function moTaVanBan(trangThai, loai, hop) {
  if (!trangThai) return null
  if (['DA_DUYET', 'DA_PHE_DUYET'].includes(trangThai)) {
    const nguoi = loai === 'Biên bản' ? hop.thuKy || 'thư ký' : hop.chuTri || 'chủ trì'
    return 'Chờ ' + nguoi + ' phát hành'
  }
  if (trangThai === 'CHO_DUYET' && hop.chuTri) return 'Chờ ' + hop.chuTri + ' duyệt'
  return (
    {
      DA_THU_HOI: 'Đã thu hồi',
      CHUA_SOAN: 'Chưa soạn',
      NHAP: 'Đang soạn',
      CHO_DUYET: 'Chờ chủ trì duyệt',
      TRA_LAI: 'Cần chỉnh sửa',
      BI_TRA_LAI: 'Cần chỉnh sửa',
      DA_PHAT_HANH: 'Đã phát hành',
    }[trangThai] ?? trangThai
  )
}

export default function HoSoSauHop({ token, nguoiDung, onMoVanBan, dichThongBao }) {
  const phienDongBo = useDongBoDuLieu()
  const [ketQua, setKetQua] = useState(null)
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  const [mo, setMo] = useState(null)
  useEffect(() => {
    if (dichThongBao?.cuocHopId != null) {
      setMo(Number(dichThongBao.cuocHopId))
      setTuKhoa('')
      setBoLoc('')
      setKhoangNgay({})
    }
  }, [dichThongBao?.cuocHopId, dichThongBao?.id])
  const daLoc = ketQua?.danhSach.filter(
    (hop) =>
      khopTuKhoa([hop.tieuDe, hop.ma, hop.chuTri, hop.tenVanBan], tuKhoa) &&
      khopKhoangNgay(hop.ketThuc, khoangNgay) &&
      (!boLoc ||
        (boLoc === 'thuHoi'
          ? hop.thuHoi
          : boLoc === 'du'
            ? hop.coBienBan && hop.coKetLuan
            : !(hop.coBienBan && hop.coKetLuan))),
  )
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
        if (
          hop.trangThai === 'DA_KET_THUC' &&
          (hop.duocQuanLyHoSo ?? (hop.nguoiChuTriId === nguoiDungId || hop.duocToChuc))
        ) {
          danhSach.set(hop.cuocHopId, {
            id: hop.cuocHopId,
            dieuHanh: true,
            thuKy: hop.tenThuKyCuocHop,
            chuTri: hop.tenNguoiChuTri ?? hop.tenChuTri,
            tieuDe: hop.tieuDe,
            ma: hop.maCuocHop,
            ketThuc: hop.thoiGianKetThucThucTe,
            trangThaiBienBan: hop.trangThaiBienBan,
            trangThaiKetLuan: hop.trangThaiKetLuan,
          })
        }
      }
      for (const [vanBan, truong] of [
        [bienBan, 'coBienBan'],
        [ketLuan, 'coKetLuan'],
      ]) {
        for (const muc of vanBan.value ?? []) {
          if (!muc.cuocHopId) continue
          const hop = danhSach.get(muc.cuocHopId) ?? {
            id: muc.cuocHopId,
            tieuDe: muc.tieuDeCuocHop,
            ma: muc.cuocHop?.maCuocHop,
            ketThuc: muc.cuocHop?.thoiGianKetThucThucTe,
          }
          const thuHoi = muc.hieuLuc?.trangThai === 'DA_THU_HOI'
          hop[truong === 'coBienBan' ? 'trangThaiBienBan' : 'trangThaiKetLuan'] = thuHoi
            ? 'DA_THU_HOI'
            : 'DA_PHAT_HANH'
          hop.chuTri ??= muc.cuocHop?.tenNguoiChuTri
          hop.tenVanBan = [hop.tenVanBan, muc.hieuLuc?.tieuDe ?? muc.tieuDe]
            .filter(Boolean)
            .join(' ')
          danhSach.set(hop.id, { ...hop, [truong]: !thuHoi, thuHoi: hop.thuHoi || thuHoi })
        }
      }
      // Chỉ đánh dấu còn hiệu lực từ API văn bản đã phát hành, không suy từ trạng thái hồ sơ gốc.
      setKetQua({
        danhSach: [...danhSach.values()]
          .sort((a, b) => Date.parse(b.ketThuc || 0) - Date.parse(a.ketThuc || 0) || b.id - a.id)
          .sort(
            (a, b) =>
              Number(String(b.id) === String(dichThongBao?.cuocHopId)) -
              Number(String(a.id) === String(dichThongBao?.cuocHopId)),
          ),
        loi: [hoSo, bienBan, ketLuan].filter((muc) => muc.status === 'rejected').length,
      })
    })
    return () => controller.abort()
  }, [token, nguoiDungId, phienDongBo, dichThongBao?.cuocHopId])

  return (
    <section className={LOP_THE + ' space-y-4'}>
      <div className="em-page-title">
        <h1>Hồ sơ sau họp</h1>
      </div>
      {!ketQua && <ChoDuLieu>Đang tải hồ sơ sau họp…</ChoDuLieu>}
      {ketQua?.loi > 0 && (
        <p role="alert" className="text-sm">
          Một phần danh sách chưa tải được.
        </p>
      )}
      {ketQua?.danhSach.length === 0 && ketQua.loi === 0 && <p>Chưa có hồ sơ sau họp.</p>}
      {ketQua?.danhSach.length > 0 && (
        <LocHoSo
          tuKhoa={tuKhoa}
          onTuKhoa={setTuKhoa}
          nhanTim="Tìm cuộc họp, mã, chủ trì hoặc văn bản"
          boLoc={boLoc}
          onBoLoc={setBoLoc}
          cacMuc={[
            ['', 'Tất cả'],
            ['du', 'Hai văn bản còn hiệu lực'],
            ['thieu', 'Chưa đủ văn bản'],
            ['thuHoi', 'Có văn bản thu hồi'],
          ]}
          khoangNgay={khoangNgay}
          onKhoangNgay={setKhoangNgay}
          tenKhoangNgay="Ngày kết thúc cuộc họp"
        />
      )}
      {ketQua?.danhSach.length > 0 && !daLoc.length && <p>Không tìm thấy hồ sơ phù hợp.</p>}
      {daLoc?.length > 0 && (
        <PhanTrangCuocHop danhSach={daLoc}>
          {(trang) => (
            <ul className="divide-y divide-slate-200 phong-toi:divide-phong-vien">
              {trang.map((hop) => (
                <li
                  key={hop.id}
                  className="em-record-row flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <h2 className="font-semibold">{hop.tieuDe || `Cuộc họp #${hop.id}`}</h2>
                    <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
                      {[hop.ma, hop.chuTri, hop.ketThuc && dinhDangNgayGio(hop.ketThuc)]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700">
                      {[
                        [
                          'Biên bản',
                          'bien-ban',
                          hop.coBienBan ? 'DA_PHAT_HANH' : hop.trangThaiBienBan,
                        ],
                        [
                          'Kết luận',
                          'ket-luan',
                          hop.coKetLuan ? 'DA_PHAT_HANH' : hop.trangThaiKetLuan,
                        ],
                      ]
                        .filter(([, , trangThai]) => trangThai)
                        .map(([ten, tab, trangThai]) => (
                          <li key={tab}>
                            {hop.dieuHanh && onMoVanBan ? (
                              <button
                                type="button"
                                className="rounded py-1 text-left text-blue-900 hover:underline"
                                onClick={() => onMoVanBan(hop.id, tab)}
                              >
                                <strong>{ten}</strong> · {moTaVanBan(trangThai, ten, hop)}
                              </button>
                            ) : (
                              <span>
                                <strong>{ten}</strong> · {moTaVanBan(trangThai, ten, hop)}
                              </span>
                            )}
                          </li>
                        ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    className="ml-auto rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                    aria-expanded={mo === hop.id}
                    onClick={() => setMo(mo === hop.id ? null : hop.id)}
                  >
                    {mo === hop.id ? 'Thu gọn' : 'Kiểm tra hồ sơ'}
                  </button>
                  <a
                    href={taoUrl({
                      loai: 'phong',
                      id: hop.id,
                      tab: 'luu-tru',
                      tu: 'ho-so-sau-hop',
                    })}
                    className="inline-flex min-h-11 items-center rounded-lg border border-blue-200 px-4 text-sm font-semibold text-blue-800 hover:bg-blue-50 phong-toi:text-phong-xanh"
                  >
                    Mở hồ sơ<span className="sr-only"> {hop.tieuDe || `cuộc họp #${hop.id}`}</span>
                  </a>
                  <CongCuHoSo hop={hop} token={token} thaoTacNhanh={mo !== hop.id} />
                  {mo === hop.id && (
                    <div className="w-full space-y-3">
                      <DongHoSoCuocHop key={hop.id} cuocHopId={hop.id} token={token} />
                      <KhoTaiLieuSauHop hop={hop.id} token={token} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </PhanTrangCuocHop>
      )}
    </section>
  )
}
