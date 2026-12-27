import { ThongTinDieuKien } from './ThongTinDieuKien.jsx'
import { XacNhanBatDau } from './XacNhanBatDau.jsx'
import { useEffect, useState } from 'react'
import { layDieuKienBatDau, diemDanhKhachCuocHop } from '../../api/dieuHanhApi.js'
import { diemDanhThanhVienCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { coTheBatDau, laDieuKienBatBuoc, tongHopTyLe } from '../thu-ky/dieuKienToChuc.js'

export default function DieuKienBatDau({
  cuocHopId,
  token,
  dangBatDau,
  onBatDau,
  onMoLich,
  onMoLoiMoi,
  onCapNhatPhanCong,
  onMoHuy,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [baoCao, setBaoCao] = useState(null)
  const [lyDo, setLyDo] = useState('')
  const [loi, setLoi] = useState('')
  const [daTai, setDaTai] = useState(null)
  const [dangLuu, setDangLuu] = useState(false)
  const [lanTai, setLanTai] = useState(0)
  const dangTai = daTai?.phien !== phienDongBo || daTai?.lan !== lanTai || daTai?.token !== token
  useEffect(() => {
    const controller = new AbortController()
    layDieuKienBatDau(cuocHopId, token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setBaoCao(data)
          setLoi('')
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          setBaoCao(null)
          setLoi(e.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDaTai({ phien: phienDongBo, lan: lanTai, token })
      })
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo, lanTai])

  useEffect(() => {
    if (!baoCao) return
    const conLai = [baoCao.moDiemDanhLuc, baoCao.batDauDuKien, baoCao.ketThucDuKien]
      .filter(Boolean)
      .map((moc) => new Date(moc).getTime() - Date.now())
      .filter((ms) => ms > 0)
      .sort((a, b) => a - b)[0]
    if (conLai === undefined) return
    if (conLai <= 0) return
    const timer = setTimeout(() => setLanTai((x) => x + 1), Math.min(conLai + 1000, 2147483647))
    return () => clearTimeout(timer)
  }, [baoCao])

  async function diemDanh(muc, coMat) {
    if (dangLuu || dangTai || dangBatDau) return
    setDangLuu(true)
    setLoi('')
    try {
      if (muc.khachNgoai) await diemDanhKhachCuocHop(cuocHopId, muc.id, coMat, token)
      else await diemDanhThanhVienCuocHop(cuocHopId, muc.id, coMat, token)
      setLanTai((x) => x + 1)
    } catch (e) {
      setLoi(e.message)
    } finally {
      setDangLuu(false)
    }
  }

  const duocTiepTuc = coTheBatDau(baoCao, lyDo)
  const daDuDieuKien = coTheBatDau(baoCao)
  const tyLe = baoCao ? tongHopTyLe(baoCao) : null
  const maChuaDat = new Set((baoCao?.dieuKien ?? []).filter((m) => !m.dat).map((m) => m.ma))
  const biKhoa = dangLuu || dangTai || dangBatDau
  const dieuKienKhoa = (baoCao?.dieuKien ?? []).filter(laDieuKienBatBuoc)
  const kiemTraThamDu = (baoCao?.dieuKien ?? []).filter((m) => !laDieuKienBatBuoc(m))
  const canXacNhan = kiemTraThamDu.filter((m) => !m.dat)
  const nhanBatDau = baoCao?.duocNgoaiLe
    ? baoCao.cheDoDemo
      ? 'Bắt đầu demo với lý do'
      : 'Bắt đầu với lý do'
    : baoCao?.batDauSom
      ? 'Bắt đầu cuộc họp sớm'
      : 'Bắt đầu cuộc họp'
  return (
    <section
      className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
      aria-label="Điều kiện bắt đầu cuộc họp"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Kiểm tra trước khi bắt đầu</h2>
          <p className="mt-1 text-sm text-slate-600">
            Có thể bắt đầu từ 30 phút trước giờ họp. Các cảnh báo tham dự cần người có thẩm quyền
            xác nhận; người nắm thông tin, khách thường và khách dự thính không tính vào tỷ lệ.
          </p>
        </div>
        <button
          type="button"
          disabled={dangLuu || dangTai || dangBatDau}
          onClick={() => setLanTai((x) => x + 1)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
        >
          {dangTai ? 'Đang kiểm tra…' : 'Kiểm tra lại'}
        </button>
      </div>
      {loi && (
        <p role="alert" className="rounded-lg bg-rose-50 p-2 text-sm text-rose-800">
          {loi}
        </p>
      )}
      {!baoCao && !loi && (
        <p role="status" className="text-sm text-slate-500">
          Đang kiểm tra điều kiện…
        </p>
      )}
      {baoCao && (
        <>
          {baoCao.cheDoDemo && (
            <p
              role="status"
              className="rounded-lg border border-violet-200 bg-violet-50 p-3 text-sm font-medium text-violet-900"
            >
              Chế độ demo đang bật trên máy chủ. Chủ trì hoặc thư ký được bắt đầu sớm/thiếu điểm
              danh với lý do; vẫn kiểm tra quyền, kế hoạch và lịch. Các thao tác lưu dữ liệu thật.
            </p>
          )}
          <div className="em-readiness">
            <ThongTinDieuKien
              baoCao={baoCao}
              tyLe={tyLe}
              onMoLoiMoi={onMoLoiMoi}
              biKhoa={biKhoa}
              dangLuu={dangLuu}
              dangTai={dangTai}
              dangBatDau={dangBatDau}
              diemDanh={diemDanh}
            />
            <XacNhanBatDau
              daDuDieuKien={daDuDieuKien}
              dangTai={dangTai}
              baoCao={baoCao}
              tyLe={tyLe}
              dieuKienKhoa={dieuKienKhoa}
              kiemTraThamDu={kiemTraThamDu}
              canXacNhan={canXacNhan}
              lyDo={lyDo}
              setLyDo={setLyDo}
              biKhoa={biKhoa}
              duocTiepTuc={duocTiepTuc}
              onBatDau={onBatDau}
              setLanTai={setLanTai}
              dangBatDau={dangBatDau}
              nhanBatDau={nhanBatDau}
              onMoLich={onMoLich}
              onCapNhatPhanCong={onCapNhatPhanCong}
              maChuaDat={maChuaDat}
              onMoHuy={onMoHuy}
            />
          </div>
        </>
      )}
    </section>
  )
}
