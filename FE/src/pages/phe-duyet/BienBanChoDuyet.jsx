import { baoKetQua } from '../../services/thongBaoThaoTac.js'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import { uuTienCuocHop } from '../../layouts/dieuHuongTheoViec.js'
import { LocHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import TaiLieuKetLuan from '../ket-luan/TaiLieuKetLuan.jsx'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import BanXemTruocVanBan from '../van-ban/BanXemTruocVanBan.jsx'
import KhongGianVanBan from '../van-ban/KhongGianVanBan.jsx'
import { useEffect, useState } from 'react'
import { LichCuaHoSo } from '../ho-so/TrangDanhSachHoSo.jsx'
import { layBienBanChoToiDuyet, xuLyDuyetBienBan } from '../../api/bienBanApi.js'

export default function BienBanChoDuyet({ dichThongBao, token }) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [tuKhoa, setTuKhoa] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  const daLoc = uuTienCuocHop(danhSach, dichThongBao?.cuocHopId)?.filter(
    (muc) =>
      khopTuKhoa([muc.tieuDe, muc.tieuDeCuocHop], tuKhoa) &&
      khopKhoangNgay(muc.thoiGianTrinh, khoangNgay),
  )
  const [dangMo, setDangMo] = useState({})
  const [nutDangXuLy, setNutDangXuLy] = useState(null)
  const dangXuLy = nutDangXuLy !== null
  const [loi, setLoi] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    layBienBanChoToiDuyet(token, controller.signal)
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
  }, [token, phienDongBo])

  async function xuLy(event, bienBan) {
    event.preventDefault()
    if (dangXuLy) return

    const thaoTac = event.nativeEvent.submitter?.value
    if (thaoTac !== 'phe-duyet' && thaoTac !== 'tra-lai') return

    const yKien = new FormData(event.currentTarget).get('yKien').trim()
    setLoi('')

    if (thaoTac === 'tra-lai' && !yKien) {
      setLoi('Vui lòng nhập lý do trả lại biên bản.')
      return
    }

    setNutDangXuLy({ id: bienBan.yeuCauPheDuyetId, thaoTac })

    try {
      const ketQua = await xuLyDuyetBienBan(bienBan, thaoTac, yKien || null, token)

      setDanhSach((hienTai) =>
        hienTai.filter((muc) => muc.yeuCauPheDuyetId !== bienBan.yeuCauPheDuyetId),
      )
      baoKetQua(ketQua.message)
    } catch (loiXuLy) {
      baoKetQua('Chưa xử lý được yêu cầu duyệt.', false)
      setLoi(loiXuLy.message)
    } finally {
      setNutDangXuLy(null)
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold">Biên bản chờ tôi duyệt</h2>

      {loi && (
        <p role="alert" className="text-sm text-red-800">
          {loi}
        </p>
      )}

      {!loi && danhSach === null && <ChoDuLieu>Đang tải biên bản…</ChoDuLieu>}
      {danhSach?.length === 0 && <p>Hiện chưa có biên bản chờ bạn duyệt.</p>}

      {danhSach?.length > 0 && (
        <LocHoSo
          tuKhoa={tuKhoa}
          onTuKhoa={setTuKhoa}
          nhanTim="Tìm biên bản hoặc tên cuộc họp"
          cacMuc={[]}
          khoangNgay={khoangNgay}
          onKhoangNgay={setKhoangNgay}
          tenKhoangNgay="Ngày trình biên bản"
        />
      )}
      {danhSach?.length > 0 && !daLoc.length && <p>Không tìm thấy biên bản phù hợp.</p>}
      {daLoc?.map((bienBan) => (
        <details
          key={bienBan.yeuCauPheDuyetId}
          onToggle={(event) => {
            const mo = event.currentTarget.open
            setDangMo((hienTai) => ({ ...hienTai, [bienBan.yeuCauPheDuyetId]: mo }))
          }}
          className="rounded-lg border border-slate-200 p-4"
        >
          <summary className="cursor-pointer font-semibold">
            {bienBan.tieuDeCuocHop || bienBan.tieuDe}
            <span className="ml-3 text-sm font-normal text-slate-600">
              Trình duyệt · {dinhDangNgayGio(bienBan.thoiGianTrinh)}
            </span>
          </summary>

          <KhongGianVanBan
            coCheDo
            cheDoDoc
            trangThai="Chờ duyệt"
            banXem={
              dangMo[bienBan.yeuCauPheDuyetId] && (
                <BanXemTruocVanBan
                  token={token}
                  cheDoDoc
                  tenLoai="Biên bản cuộc họp"
                  tieuDe={bienBan.tieuDe}
                  noiDung={bienBan.noiDung}
                  trangThai="Chờ chủ trì duyệt"
                  thongTin={
                    bienBan.soPhienBan == null ? [] : [['Phiên bản trình', bienBan.soPhienBan]]
                  }
                />
              )
            }
          >
            <p className="mt-3 text-xs text-slate-500">
              {bienBan.cuocHopId && `Cuộc họp #${bienBan.cuocHopId}`}
            </p>
            {dangMo[bienBan.yeuCauPheDuyetId] && bienBan.cuocHopId && (
              <>
                <LichCuaHoSo cuocHopId={bienBan.cuocHopId} token={token} />
                <TaiLieuKetLuan loai="bien-ban" cuocHopId={bienBan.cuocHopId} token={token} />
              </>
            )}
            {bienBan.ghiChuTrinh && (
              <p className="mt-2 text-sm text-slate-600">
                Ghi chú của thư ký: {bienBan.ghiChuTrinh}
              </p>
            )}

            <form onSubmit={(event) => xuLy(event, bienBan)} className="mt-4 space-y-3">
              <label className="block text-sm font-medium">
                Ý kiến xử lý
                <textarea
                  name="yKien"
                  rows={2}
                  disabled={dangXuLy}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  value="phe-duyet"
                  aria-busy={
                    nutDangXuLy?.id === bienBan.yeuCauPheDuyetId &&
                    nutDangXuLy?.thaoTac === 'phe-duyet'
                  }
                  disabled={dangXuLy}
                  className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  Phê duyệt
                </button>
                <button
                  type="submit"
                  value="tra-lai"
                  aria-busy={
                    nutDangXuLy?.id === bienBan.yeuCauPheDuyetId &&
                    nutDangXuLy?.thaoTac === 'tra-lai'
                  }
                  disabled={dangXuLy}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-60"
                >
                  Trả lại
                </button>
              </div>
            </form>
          </KhongGianVanBan>
        </details>
      ))}
    </section>
  )
}
