import { baoKetQua } from '../../services/thongBaoThaoTac.js'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import { uuTienCuocHop } from '../../layouts/dieuHuongTheoViec.js'
import { LocHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { dinhDangNgayGio, khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { LichCuaHoSo } from '../ho-so/TrangDanhSachHoSo.jsx'
import {
  layKetLuanChoToiPhatHanh,
  phatHanhKetLuan,
  xuLyDuyetKetLuan,
} from '../../api/ketLuanCuocHopApi.js'
import TaiLieuKetLuan from '../ket-luan/TaiLieuKetLuan.jsx'
import PhatHanhKemTep from '../../components/PhatHanhKemTep.jsx'
import BanXemTruocVanBan from '../van-ban/BanXemTruocVanBan.jsx'
import DoiChieuKetLuan from '../ket-luan/DoiChieuKetLuan.jsx'
import KhongGianVanBan from '../van-ban/KhongGianVanBan.jsx'

export default function KetLuanChoPhatHanh({ dichThongBao, token, cheDo }) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [tuKhoa, setTuKhoa] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  const [dangMo, setDangMo] = useState({})
  const [loi, setLoi] = useState('')
  const [nutDangXuLy, setNutDangXuLy] = useState(null)
  const dangPhatHanhId = nutDangXuLy?.id ?? null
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

  async function xuLyPhatHanh(ketLuan, tep) {
    if (dangPhatHanhId !== null) return

    setNutDangXuLy({ id: ketLuan.ketLuanId, thaoTac: 'phat-hanh' })
    setLoi('')

    try {
      await phatHanhKetLuan(ketLuan.cuocHopId, token, tep)
      setDanhSach((hienTai) => hienTai.filter((muc) => muc.ketLuanId !== ketLuan.ketLuanId))
      baoKetQua('Đã phát hành kết luận cuộc họp.')
    } catch (loiPhatHanh) {
      baoKetQua('Chưa phát hành được kết luận.', false)
      setLoi(loiPhatHanh.message)
    } finally {
      setNutDangXuLy(null)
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

    setNutDangXuLy({ id: ketLuan.ketLuanId, thaoTac })
    setLoi('')
    try {
      const ketQua = await xuLyDuyetKetLuan(ketLuan, thaoTac, yKien || null, token)
      baoKetQua(ketQua.message)
      if (thaoTac === 'tra-lai') {
        setDanhSach((hienTai) => hienTai.filter((muc) => muc.ketLuanId !== ketLuan.ketLuanId))
      } else {
        setLanTai((hienTai) => hienTai + 1)
      }
    } catch (loiXuLy) {
      baoKetQua('Chưa xử lý được yêu cầu duyệt.', false)
      setLoi(loiXuLy.message)
    } finally {
      setNutDangXuLy(null)
    }
  }

  const danhSachHienThi = uuTienCuocHop(danhSach, dichThongBao?.cuocHopId)?.filter((ketLuan) =>
    cheDo === 'duyet' ? ketLuan.trangThai === 'CHO_DUYET' : ketLuan.trangThai === 'DA_DUYET',
  )

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold">
        {cheDo === 'duyet' ? 'Kết luận chờ chủ trì phê duyệt' : 'Kết luận chờ chủ trì phát hành'}
      </h2>
      <p className="text-sm text-slate-600">
        Người chủ trì của cuộc họp trực tiếp phê duyệt và phát hành kết luận. Thư ký tổ chức chịu
        trách nhiệm soạn thảo, bổ sung nội dung và trình duyệt; không phát hành thay chủ trì.
      </p>

      {loi && (
        <p role="alert" className="text-sm text-red-800">
          {loi}
        </p>
      )}
      {!loi && danhSach === null && <ChoDuLieu>Đang tải kết luận…</ChoDuLieu>}
      {danhSachHienThi?.length === 0 && (
        <p className="text-sm text-slate-600">
          {cheDo === 'duyet'
            ? 'Chưa có kết luận chờ bạn duyệt.'
            : 'Chưa có kết luận chờ bạn phát hành.'}
        </p>
      )}

      {danhSachHienThi?.length > 0 && (
        <LocHoSo
          tuKhoa={tuKhoa}
          onTuKhoa={setTuKhoa}
          nhanTim="Tìm kết luận hoặc tên cuộc họp"
          cacMuc={[]}
          khoangNgay={khoangNgay}
          onKhoangNgay={setKhoangNgay}
          tenKhoangNgay={cheDo === 'duyet' ? 'Ngày trình kết luận' : 'Ngày duyệt kết luận'}
        />
      )}
      {danhSachHienThi
        ?.filter(
          (muc) =>
            khopTuKhoa([muc.tieuDe, muc.tieuDeCuocHop], tuKhoa) &&
            khopKhoangNgay(cheDo === 'duyet' ? muc.ngayTrinhDuyet : muc.ngayDuyet, khoangNgay),
        )
        .map((ketLuan) => (
          <details
            key={ketLuan.ketLuanId}
            onToggle={(event) => {
              const mo = event.currentTarget.open
              setDangMo((hienTai) => ({ ...hienTai, [ketLuan.ketLuanId]: mo }))
            }}
            className="rounded-lg border border-slate-200 p-4"
          >
            <summary className="cursor-pointer font-semibold">
              {ketLuan.tieuDeCuocHop || ketLuan.tieuDe}
              <span className="ml-3 text-sm font-normal text-slate-600">
                Trình duyệt · {dinhDangNgayGio(ketLuan.ngayTrinhDuyet)}
              </span>
              {ketLuan.ngayDuyet && (
                <span className="ml-3 text-sm font-normal text-slate-600">
                  Đã duyệt · {dinhDangNgayGio(ketLuan.ngayDuyet)}
                </span>
              )}
            </summary>

            <KhongGianVanBan
              banXem={
                dangMo[ketLuan.ketLuanId] && (
                  <div className="min-w-0 space-y-3">
                    <BanXemTruocVanBan
                      token={token}
                      cheDoDoc
                      tenLoai="Kết luận cuộc họp"
                      tieuDe={ketLuan.tieuDe}
                      noiDung={ketLuan.noiDung}
                      trangThai={
                        ketLuan.trangThai === 'CHO_DUYET'
                          ? 'Chờ chủ trì duyệt'
                          : 'Đã duyệt · chờ chủ trì phát hành'
                      }
                    />
                    <DoiChieuKetLuan cuocHopId={ketLuan.cuocHopId} token={token} />
                  </div>
                )
              }
            >
              <div className="mt-3 space-y-3">
                <p className="text-xs text-slate-500">
                  Cuộc họp #{ketLuan.cuocHopId}
                  {ketLuan.hanPhatHanh
                    ? ` · Hạn phát hành ${ketLuan.hanPhatHanh.split('-').reverse().join('/')}`
                    : ''}
                </p>
                {dangMo[ketLuan.ketLuanId] && (
                  <LichCuaHoSo cuocHopId={ketLuan.cuocHopId} token={token} />
                )}
                {dangMo[ketLuan.ketLuanId] && (
                  <TaiLieuKetLuan
                    cuocHopId={ketLuan.cuocHopId}
                    token={token}
                    choPhepTaiLen={false}
                  />
                )}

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
                        aria-busy={
                          dangPhatHanhId === ketLuan.ketLuanId &&
                          nutDangXuLy?.thaoTac === 'phe-duyet'
                        }
                        disabled={dangPhatHanhId !== null}
                        className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                      >
                        {dangPhatHanhId === ketLuan.ketLuanId &&
                        nutDangXuLy?.thaoTac === 'phe-duyet'
                          ? 'Đang xử lý…'
                          : 'Phê duyệt'}
                      </button>
                      <button
                        type="submit"
                        value="tra-lai"
                        aria-busy={
                          dangPhatHanhId === ketLuan.ketLuanId && nutDangXuLy?.thaoTac === 'tra-lai'
                        }
                        disabled={dangPhatHanhId !== null}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-60"
                      >
                        Trả lại để chỉnh sửa
                      </button>
                    </div>
                  </form>
                )}
                {ketLuan.trangThai === 'DA_DUYET' && (
                  <PhatHanhKemTep
                    tenLoai="kết luận"
                    dangXuLy={dangPhatHanhId !== null}
                    onPhatHanh={(tep) => xuLyPhatHanh(ketLuan, tep)}
                  />
                )}
              </div>
            </KhongGianVanBan>
          </details>
        ))}
    </section>
  )
}
