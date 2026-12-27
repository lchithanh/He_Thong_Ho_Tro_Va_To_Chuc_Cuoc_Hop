import { DanhSachLich } from './DanhSachLich.jsx'
import { FormDoiLich } from './FormDoiLich.jsx'
import { ChoPhanHoiLich } from './ChoPhanHoiLich.jsx'
import NutBam from '../../components/giao-dien/NutBam.jsx'
import { canhBaoPhongLich } from '../../lich-hop/lichHopHienThi.js'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU, LOP_THE } from '../../components/giaoDienPhongHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { layLichTheoCuocHop, trinhLaiLichSauHuy } from '../../api/lichHopApi.js'

export default function LichCuaHoSo({
  cuocHopId,
  loaiHinh,
  token,
  lichHopIdKeHoachDaDuyet,
  coQuyenTrinhLai,
  onDaTrinhLai,
  onTrangThaiDoiLich,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [duLieuLich, setDuLieuLich] = useState(null)
  const lich = duLieuLich?.danhSach
  const [lanTai, setLanTai] = useState(0)
  const [loi, setLoi] = useState('')
  const [moFormDoiLich, setMoFormDoiLich] = useState(false)
  const [thongBaoDoiLich, setThongBaoDoiLich] = useState('')
  const [dangTrinh, setDangTrinh] = useState(null)
  const [loiTrinh, setLoiTrinh] = useState('')
  const [lyDoTrinhLai, setLyDoTrinhLai] = useState('')

  async function trinhLai(lichHopId) {
    if (dangTrinh != null) return
    const lyDo = lyDoTrinhLai.trim()
    if (!lyDo) {
      setLoiTrinh('Nhập lý do chọn lịch thay thế trước khi trình.')
      return
    }
    setDangTrinh(lichHopId)
    setLoiTrinh('')
    try {
      const ketQua = await trinhLaiLichSauHuy(cuocHopId, lichHopId, token, lyDo)
      setLyDoTrinhLai('')
      onDaTrinhLai?.(ketQua)
    } catch (error) {
      setLoiTrinh(error.message)
    } finally {
      setDangTrinh(null)
    }
  }
  useEffect(() => {
    const controller = new AbortController()
    layLichTheoCuocHop(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setDuLieuLich({ danhSach: duLieu, thoiDiemTai: Date.now() })
          onTrangThaiDoiLich?.(duLieu.some((muc) => muc.laLichDoi && muc.trangThai === 'DE_XUAT'))
          setLoi('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoi(
            error.status === 403 ? 'Bạn không có quyền xem lịch của cuộc họp này.' : error.message,
          )
          onTrangThaiDoiLich?.(null)
        }
      })
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo, lanTai, onTrangThaiDoiLich])

  const hienTai = lich?.filter((muc) => ['DA_XAC_NHAN', 'DE_XUAT'].includes(muc.trangThai))
  const choXacNhanLich =
    !loi &&
    hienTai?.some((muc) => muc.lichHopId === lichHopIdKeHoachDaDuyet && muc.trangThai === 'DE_XUAT')

  const lichDaXacNhan = hienTai?.find((muc) => muc.trangThai === 'DA_XAC_NHAN')
  const lichDangDoi = hienTai?.find((muc) => muc.laLichDoi && muc.trangThai === 'DE_XUAT')
  const lichSu = lich?.filter((muc) => !hienTai.includes(muc))
  const hienNutTrinhLai =
    !loi &&
    coQuyenTrinhLai &&
    !hienTai?.some((muc) => muc.trangThai === 'DA_XAC_NHAN') &&
    lichSu?.some(
      (muc) =>
        (muc.lichHopId === lichHopIdKeHoachDaDuyet || muc.laLichDoi) &&
        muc.thoiGianXacNhan &&
        muc.trangThai === 'DA_HUY',
    )
  const lichCu =
    hienTai?.find((muc) => muc.lichHopId === lichDangDoi?.lichThayTheId) ?? lichDaXacNhan
  const lichConLai = lichDangDoi
    ? hienTai.filter((muc) => muc !== lichDangDoi && muc !== lichCu)
    : hienTai

  function nhanLichMoi(lichMoi) {
    setMoFormDoiLich(false)
    setDuLieuLich(
      (hienTai) =>
        hienTai && {
          ...hienTai,
          danhSach: [
            lichMoi,
            ...hienTai.danhSach.filter((muc) => muc.lichHopId !== lichMoi.lichHopId),
          ],
        },
    )
    onTrangThaiDoiLich?.(true)
    setThongBaoDoiLich('Đã gửi đề xuất đổi lịch để lấy phản hồi.')
    setLanTai((lan) => lan + 1)
  }

  return (
    <section className={LOP_THE + ' space-y-3 text-sm'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold">Lịch họp</h2>
          {choXacNhanLich && <NhanHoSo mau="vang">Hồ sơ cũ chờ xác nhận lịch</NhanHoSo>}
        </div>
        {!loi && coQuyenTrinhLai && lichDaXacNhan && !lichDangDoi && (
          <NutBam
            type="button"
            kieu="chinh"
            onClick={() => {
              setThongBaoDoiLich('')
              setMoFormDoiLich(true)
            }}
          >
            <CalendarDays size={16} aria-hidden="true" />{' '}
            {canhBaoPhongLich(lichDaXacNhan) ? 'Đổi phòng / dời lịch' : 'Dời lịch'}
          </NutBam>
        )}
      </div>
      {loi ? (
        <p role="alert" className="text-red-800 phong-toi:text-phong-do">
          {loi}
        </p>
      ) : !duLieuLich ? (
        <p role="status">Đang tải lịch…</p>
      ) : (
        hienTai.length === 0 && <p className={LOP_CHU_PHU}>Chưa có lịch hiện hành.</p>
      )}
      {canhBaoPhongLich(lichDaXacNhan) && (
        <p
          role="status"
          className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950"
        >
          {canhBaoPhongLich(lichDaXacNhan)}. Không thể bắt đầu tại phòng này. Nếu giờ họp còn hiệu
          lực, thư ký có thể giữ nguyên giờ và chọn phòng khác.
        </p>
      )}
      {loiTrinh && (
        <p role="alert" className="text-red-800 phong-toi:text-phong-do">
          {loiTrinh}
        </p>
      )}
      {thongBaoDoiLich && (
        <p role="status" className={LOP_CHU_PHU}>
          {thongBaoDoiLich}
        </p>
      )}
      {moFormDoiLich && !loi && coQuyenTrinhLai && lichDaXacNhan && !lichDangDoi && (
        <FormDoiLich
          key={lichDaXacNhan.lichHopId}
          lich={lichDaXacNhan}
          loaiHinh={loaiHinh}
          token={token}
          onDong={() => setMoFormDoiLich(false)}
          onDaGui={nhanLichMoi}
        />
      )}
      {lichDangDoi && !loi && (
        <ChoPhanHoiLich
          key={lichDangDoi.lichHopId}
          lich={lichDangDoi}
          lichCu={lichCu}
          loaiHinh={loaiHinh}
          quanLyEmail={coQuyenTrinhLai}
          token={token}
          phienDongBo={phienDongBo}
          onDaXuLy={(thongBao) => {
            setThongBaoDoiLich(thongBao)
            setLanTai((lan) => lan + 1)
          }}
        />
      )}
      {hienNutTrinhLai && (
        <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <p className="text-amber-950">
            Lịch đã duyệt bị hủy. Lần trình mới sẽ dùng tài liệu của kế hoạch đã duyệt.
          </p>
          <label className="block font-medium text-slate-800">
            Lý do đề xuất lịch thay thế
            <textarea
              value={lyDoTrinhLai}
              onChange={(event) => setLyDoTrinhLai(event.target.value)}
              disabled={dangTrinh != null}
              rows={2}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
            />
          </label>
        </div>
      )}
      {lichConLai?.length > 0 && (
        <DanhSachLich
          lich={lichConLai}
          loaiHinh={loaiHinh}
          onTrinhLai={hienNutTrinhLai ? trinhLai : undefined}
          dangTrinh={dangTrinh}
          thoiDiemTai={duLieuLich.thoiDiemTai}
        />
      )}
      {lichSu?.length > 0 && (
        <details className="border-t border-slate-100 pt-2">
          <summary className="cursor-pointer font-medium text-slate-700">
            Lịch sử thay đổi lịch ({lichSu.length})
          </summary>
          <DanhSachLich lich={lichSu} loaiHinh={loaiHinh} />
        </details>
      )}
    </section>
  )
}
export { FormDoiLich } from './FormDoiLich.jsx'
