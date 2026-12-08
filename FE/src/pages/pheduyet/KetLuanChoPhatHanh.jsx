import { LocHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../hooks/useDongBoDuLieu.js'
import { LichCuaHoSo } from '../thuky/DanhSachDeXuatThuKy.jsx'
import { layKetLuanChoToiPhatHanh, phatHanhKetLuan, xuLyDuyetKetLuan } from '../../services/van-ban/ketLuanService.js'
import TaiLieuKetLuan from '../thuky/TaiLieuKetLuan.jsx'
import BanXemTruocVanBan from '../thuky/BanXemTruocVanBan.jsx'
import DoiChieuKetLuan from '../thuky/DoiChieuKetLuan.jsx'
import KhongGianVanBan from '../thuky/KhongGianVanBan.jsx'

export default function KetLuanChoPhatHanh({ token, cheDo, onChuyenBuoc }) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [tuKhoa, setTuKhoa] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  const [dangMo, setDangMo] = useState({})
  const [loi, setLoi] = useState('')
  const [thongBao, setThongBao] = useState('')
  const [dangPhatHanhId, setDangPhatHanhId] = useState(null)
  const [lanTai, setLanTai] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    layKetLuanChoToiPhatHanh(token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setDanhSach(duLieu)
          setLoi('')
        }
      })
      .catch((loiTai) => {
        if (!controller.signal.aborted) setLoi(loiTai.message)
      })

    return () => controller.abort()
  }, [token, lanTai, phienDongBo])

  async function xuLyPhatHanh(ketLuan) {
    if (dangPhatHanhId !== null) return

    setDangPhatHanhId(ketLuan.ketLuanId)
    setLoi('')
    setThongBao('')

    try {
      await phatHanhKetLuan(ketLuan.cuocHopId, token)
      setDanhSach((hienTai) =>
        hienTai.filter((muc) => muc.ketLuanId !== ketLuan.ketLuanId),
      )
      setThongBao('Đã phát hành kết luận cuộc họp.')
      onChuyenBuoc?.('ho-so-sau-hop', 'Đã phát hành kết luận. Tiếp tục tra cứu hồ sơ sau họp.')
    } catch (loiPhatHanh) {
      setLoi(loiPhatHanh.message)
    } finally {
      setDangPhatHanhId(null)
    }
  }

  async function xuLyDuyet(event, ketLuan) {
    event.preventDefault()
    if (dangPhatHanhId !== null) return

    const form = new FormData(event.currentTarget)
    const thaoTac = event.nativeEvent.submitter?.value
    const yKien = form.get('yKien').trim()
    if (thaoTac === 'tra-lai' && !yKien) {
      setLoi('Vui lòng nhập lý do trả lại kết luận.')
      return
    }

    setDangPhatHanhId(ketLuan.ketLuanId)
    setLoi('')
    setThongBao('')
    try {
      const ketQua = await xuLyDuyetKetLuan(ketLuan, thaoTac, yKien || null, token)
      setThongBao(ketQua.message)
      if (thaoTac === 'tra-lai') {
        setDanhSach((hienTai) =>
          hienTai.filter((muc) => muc.ketLuanId !== ketLuan.ketLuanId),
        )
      } else {
        setLanTai((hienTai) => hienTai + 1)
        if (thaoTac === 'phe-duyet') onChuyenBuoc?.('van-ban-cho-phat-hanh', ketQua.message || 'Đã duyệt kết luận. Tiếp tục phát hành.', 'ket-luan')
      }
    } catch (loiXuLy) {
      setLoi(loiXuLy.message)
    } finally {
      setDangPhatHanhId(null)
    }
  }

  const danhSachHienThi = danhSach?.filter((ketLuan) => cheDo === 'duyet'
    ? ketLuan.trangThai === 'CHO_DUYET'
    : ketLuan.trangThai === 'DA_DUYET')

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold">{cheDo === 'duyet' ? 'Kết luận chờ duyệt' : 'Kết luận chờ phát hành'}</h2>

      {loi && <p role="alert" className="text-sm text-red-800">{loi}</p>}
      {thongBao && <p role="status" className="text-sm text-emerald-800">{thongBao}</p>}
      {!loi && danhSach === null && <p role="status">Đang tải kết luận…</p>}
      {danhSachHienThi?.length === 0 && (
        <p className="text-sm text-slate-600">{cheDo === 'duyet' ? 'Chưa có kết luận chờ bạn duyệt.' : 'Chưa có kết luận chờ bạn phát hành.'}</p>
      )}

      {danhSachHienThi?.length > 0 && <LocHoSo tuKhoa={tuKhoa} onTuKhoa={setTuKhoa} nhanTim="Tìm kết luận hoặc tên cuộc họp"
        cacMuc={[]} khoangNgay={khoangNgay} onKhoangNgay={setKhoangNgay}
        tenKhoangNgay={cheDo === 'duyet' ? 'Ngày trình kết luận' : 'Ngày duyệt kết luận'} />}
      {danhSachHienThi?.filter((muc) => khopTuKhoa([muc.tieuDe, muc.tieuDeCuocHop].filter(Boolean).join(' '), tuKhoa)
        && khopKhoangNgay(cheDo === 'duyet' ? muc.ngayTrinhDuyet : muc.ngayDuyet, khoangNgay)).map((ketLuan) => (
        <details key={ketLuan.ketLuanId}
          onToggle={(event) => {
            const mo = event.currentTarget.open
            setDangMo((hienTai) => ({ ...hienTai, [ketLuan.ketLuanId]: mo }))
          }}
          className="rounded-lg border border-slate-200 p-4">
          <summary className="cursor-pointer font-semibold">
            {ketLuan.tieuDeCuocHop || ketLuan.tieuDe}
            <span className="ml-3 text-sm font-normal text-slate-600">Trình duyệt · {dinhDangNgayGio(ketLuan.ngayTrinhDuyet)}</span>
            {ketLuan.ngayDuyet && <span className="ml-3 text-sm font-normal text-slate-600">Đã duyệt · {dinhDangNgayGio(ketLuan.ngayDuyet)}</span>}
          </summary>

          <KhongGianVanBan banXem={dangMo[ketLuan.ketLuanId] && (
              <div className="min-w-0 space-y-3"><BanXemTruocVanBan tenLoai="Kết luận cuộc họp" tieuDe={ketLuan.tieuDe}
                noiDung={ketLuan.noiDung} trangThai={ketLuan.trangThai === 'CHO_DUYET'
                  ? 'Chờ chủ trì duyệt' : 'Đã duyệt · chờ chủ trì phát hành'} />
                <DoiChieuKetLuan cuocHopId={ketLuan.cuocHopId} token={token} />
              </div>
            )}>
          <div className="mt-3 space-y-3">
            <p className="text-xs text-slate-500">Cuộc họp #{ketLuan.cuocHopId}
              {ketLuan.hanPhatHanh ? ` · Hạn phát hành ${ketLuan.hanPhatHanh.split('-').reverse().join('/')}` : ''}
            </p>
            {dangMo[ketLuan.ketLuanId] && <LichCuaHoSo cuocHopId={ketLuan.cuocHopId} token={token} />}
            {dangMo[ketLuan.ketLuanId] && <TaiLieuKetLuan
              cuocHopId={ketLuan.cuocHopId}
              token={token}
              choPhepTaiLen={false}
            />}

            {ketLuan.trangThai === 'CHO_DUYET' && (
              <form onSubmit={(event) => xuLyDuyet(event, ketLuan)} className="space-y-3">
                <label className="block text-sm font-medium">
                  Ý kiến xử lý
                  <textarea
                    name="yKien"
                    rows={2}
                    disabled={dangPhatHanhId !== null}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    value="phe-duyet"
                    disabled={dangPhatHanhId !== null}
                    className="rounded-lg bg-brand-action px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {dangPhatHanhId === ketLuan.ketLuanId ? 'Đang xử lý…' : 'Phê duyệt'}
                  </button>
                  <button
                    type="submit"
                    value="tra-lai"
                    disabled={dangPhatHanhId !== null}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-60"
                  >
                    Trả lại để chỉnh sửa
                  </button>
                </div>
              </form>
            )}
            {ketLuan.trangThai === 'DA_DUYET' && (
              <button
                type="button"
                disabled={dangPhatHanhId !== null}
                onClick={() => xuLyPhatHanh(ketLuan)}
                className="rounded-lg bg-brand-action px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {dangPhatHanhId === ketLuan.ketLuanId
                  ? 'Đang phát hành…'
                  : 'Phát hành kết luận'}
              </button>
            )}
          </div>
          </KhongGianVanBan>
        </details>
      ))}
    </section>
  )
}



