import NutBam from '../../components/giao-dien/NutBam.jsx'
import TaiLenTaiLieuKeHoach from './TaiLenTaiLieuKeHoach.jsx'

import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { useEffect, useState } from 'react'
import Paperclip from 'lucide-react/dist/esm/icons/paperclip.mjs'
import Send from 'lucide-react/dist/esm/icons/send.mjs'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'

import XemTruocTepKeHoach from './XemTruocTepKeHoach.jsx'
import {
  layChiTietDeXuat,
  layChuanBiTrinhKeHoach,
  layLichTheoCuocHop,
  layTaiLieuKeHoach,
  taiLenTaiLieuKeHoach,
  trinhKeHoach,
} from '../../api/cuocHopApi.js'

export default function TaiLieuKeHoachThuKy({
  cuocHopId,
  token,
  onDaTrinh,
  luaChonKeHoach,
  nguoiChuTriId,
  lichHopIdKeHoachDaDuyet,
  loaiHinh,
  vaiTroNguoiDeXuat,
  onLapLich,
  lichMoiTaoId,
  choPhepThaoTac = true,
  choDoiLich = false,
  phanHoiKeHoach,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [lanTai, setLanTai] = useState(0)
  const [dangTaiLen, setDangTaiLen] = useState(false)
  const [tepDaChon, setTepDaChon] = useState(null)
  const [loiDanhSach, setLoiDanhSach] = useState('')
  const [loiTaiLen, setLoiTaiLen] = useState('')
  const [duLieuChuanBi, setDuLieuChuanBi] = useState(null)
  const [loiChuanBi, setLoiChuanBi] = useState('')
  const [lanTaiChuanBi, setLanTaiChuanBi] = useState(0)
  const chuanBi =
    duLieuChuanBi?.cuocHopId === cuocHopId && duLieuChuanBi?.token === token
      ? duLieuChuanBi.duLieu
      : null
  const daMoLai = chuanBi?.trangThaiLanTrinh === 'MO_LAI'
  const biTraLai = ['TRA_LAI', 'MO_LAI'].includes(chuanBi?.trangThaiLanTrinh)
  const idLanTruoc = chuanBi?.yeuCauTruocId ?? null
  const tepLanTruoc = chuanBi?.taiLieuIds ?? []
  const chuaDongBoPhanHoi = biTraLai && phanHoiKeHoach?.yeuCauPheDuyetId !== idLanTruoc

  useEffect(() => {
    if (!choPhepThaoTac) return
    const controller = new AbortController()
    layChuanBiTrinhKeHoach(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setDuLieuChuanBi({ cuocHopId, token, duLieu })
          setLoiChuanBi('')
        }
      })
      .catch((loi) => {
        if (!controller.signal.aborted) {
          setDuLieuChuanBi(null)
          setLoiChuanBi(loi.message)
        }
      })
    return () => controller.abort()
  }, [cuocHopId, token, choPhepThaoTac, lanTaiChuanBi, phienDongBo])

  const [danhSachLich, setDanhSachLich] = useState(null)
  const [loiLich, setLoiLich] = useState('')
  const [dangTaiLich, setDangTaiLich] = useState(true)
  const [lichDaChon, setLichDaChon] = useState(null)
  const [thoiDiemTaiLich, setThoiDiemTaiLich] = useState(0)
  const [lanTaiLich, setLanTaiLich] = useState(0)

  const choPhanHoiDoiLich = danhSachLich?.some(
    (lich) => lich.laLichDoi && lich.trangThai === 'DE_XUAT',
  )
  const lichCoTheTrinh = danhSachLich?.filter(
    (lich) =>
      ((lich.trangThai === 'DE_XUAT' && !lich.laLichDoi) ||
        (lich.trangThai === 'DA_XAC_NHAN' && lich.lichHopId === lichHopIdKeHoachDaDuyet)) &&
      new Date(lich.thoiGianBatDau).getTime() > thoiDiemTaiLich &&
      (loaiHinh !== 'TRUC_TIEP' || lich.phongHopId != null) &&
      (loaiHinh !== 'TRUC_TUYEN' || lich.phongHopId == null),
  )
  useEffect(() => {
    const controller = new AbortController()
    layLichTheoCuocHop(cuocHopId, token, controller.signal)
      .then((lich) => {
        if (!controller.signal.aborted) {
          setDanhSachLich(lich)
          setThoiDiemTaiLich(Date.now())
          setLoiLich('')
        }
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiLich(loi.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setDangTaiLich(false)
      })
    return () => controller.abort()
  }, [cuocHopId, token, lanTaiLich, lichMoiTaoId, phienDongBo])

  const lichDaXacNhan = lichCoTheTrinh?.find((lich) => lich.trangThai === 'DA_XAC_NHAN')
  const lichLanTruoc = lichCoTheTrinh?.find((lich) => lich.lichHopId === chuanBi?.lichHopId)
  const lichMoiHopLe = lichCoTheTrinh?.find((lich) => lich.lichHopId === lichMoiTaoId)
  const lichHopIdDangChon =
    lichDaChon &&
    lichDaChon.lichMoiTaoId === lichMoiTaoId &&
    lichDaChon.idLanTruoc === idLanTruoc &&
    lichDaChon.cuocHopId === cuocHopId
      ? lichDaChon.giaTri
      : String(lichMoiHopLe?.lichHopId ?? lichLanTruoc?.lichHopId ?? lichDaXacNhan?.lichHopId ?? '')
  const lichDangChon = lichCoTheTrinh?.find((lich) => String(lich.lichHopId) === lichHopIdDangChon)
  const dangDoiLich =
    lichHopIdKeHoachDaDuyet != null &&
    lichDangChon != null &&
    lichDangChon.lichHopId !== lichHopIdKeHoachDaDuyet
  const dangGiuLich = lichDangChon?.trangThai === 'DA_XAC_NHAN'
  const canNhapLyDo = biTraLai || dangGiuLich || (dangDoiLich && !lichDangChon.lyDoThayDoi?.trim())
  const nhanGhiChu = biTraLai
    ? 'Nội dung đã chỉnh sửa hoặc giải trình (bắt buộc)'
    : dangGiuLich
      ? 'Lý do cập nhật kế hoạch (bắt buộc)'
      : canNhapLyDo
        ? 'Lý do đề xuất lịch thay thế (bắt buộc)'
        : 'Ghi chú trình'
  const [dangTrinh, setDangTrinh] = useState(false)
  const [daTrinh, setDaTrinh] = useState(false)
  const [loiTrinh, setLoiTrinh] = useState('')
  const coChuTriHopLe = luaChonKeHoach?.nguoiChuTri.some(
    (nguoi) => nguoi.nguoiDungId === nguoiChuTriId,
  )

  useEffect(() => {
    const controller = new AbortController()

    async function taiDanhSach() {
      try {
        const duLieu = await layTaiLieuKeHoach(cuocHopId, token, controller.signal)
        if (controller.signal.aborted) return

        setDanhSach(duLieu)
        setLoiDanhSach('')
      } catch (loi) {
        if (!controller.signal.aborted) setLoiDanhSach(loi.message)
      }
    }

    taiDanhSach()
    return () => controller.abort()
  }, [cuocHopId, token, lanTai, phienDongBo])

  async function xuLyTaiLen(event) {
    event.preventDefault()
    if (dangTaiLen || !choPhepThaoTac) return

    const form = event.currentTarget
    const file = new FormData(form).get('file')

    if (!file?.name) {
      setLoiTaiLen('Vui lòng chọn tài liệu.')
      return
    }

    setDangTaiLen(true)
    setLoiTaiLen('')

    try {
      await taiLenTaiLieuKeHoach(cuocHopId, file, token)
      form.reset()
      setTepDaChon(null)
      setLanTai((lanHienTai) => lanHienTai + 1)
    } catch (loi) {
      setLoiTaiLen(loi.message)
    } finally {
      setDangTaiLen(false)
    }
  }

  async function xuLyTrinh(event) {
    event.preventDefault()
    if (
      !choPhepThaoTac ||
      !chuanBi ||
      chuaDongBoPhanHoi ||
      loiChuanBi ||
      loiLich ||
      dangTaiLich ||
      dangTrinh ||
      daTrinh ||
      dangTaiLen ||
      !coChuTriHopLe ||
      choPhanHoiDoiLich
    )
      return

    const form = new FormData(event.currentTarget)
    const duLieu = {
      lichHopId: Number(form.get('lichHopId')),
      taiLieuIds: form.getAll('taiLieuIds').map(Number),
      yeuCauTruocId: idLanTruoc,
      ghiChuTrinh: form.get('ghiChuTrinh').trim() || null,
      lanhDaoDuyetId: Number(form.get('lanhDaoDuyetId')) || null,
    }
    if (canNhapLyDo && !duLieu.ghiChuTrinh) {
      setLoiTrinh(
        biTraLai
          ? 'Nhập nội dung đã chỉnh sửa hoặc giải trình.'
          : 'Nhập lý do thay đổi trước khi trình.',
      )
      return
    }
    const daChonLichPhuHop = lichCoTheTrinh?.some(
      (lich) =>
        Number(lich.lichHopId) === duLieu.lichHopId && Date.parse(lich.thoiGianBatDau) > Date.now(),
    )

    if (!daChonLichPhuHop) {
      setLoiTrinh('Chọn lịch còn hiệu lực để trình.')
      return
    }

    setDangTrinh(true)
    setLoiTrinh('')

    try {
      await trinhKeHoach(cuocHopId, duLieu, token)
      setDaTrinh(true)
    } catch (loi) {
      setLoiTrinh(loi.message)
      setDangTrinh(false)
      return
    }

    try {
      const chiTietMoi = await layChiTietDeXuat(cuocHopId, token)
      onDaTrinh(chiTietMoi)
    } catch {
      setLoiTrinh('Đã trình kế hoạch và lịch. Hãy tải lại trang để xem bước xử lý mới.')
    } finally {
      setDangTrinh(false)
    }
  }
  return (
    <XemTruocTepKeHoach
      danhSach={danhSach}
      cuocHopId={cuocHopId}
      token={token}
      loiDanhSach={loiDanhSach}
    >
      <section className="space-y-4 rounded-2xl border border-slate-200 p-4 sm:p-5">
        <TieuDeHoSo Icon={Paperclip}>Tài liệu kế hoạch</TieuDeHoSo>

        {lichDaXacNhan && (
          <div className="space-y-1 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950 phong-toi:border-phong-vien phong-toi:bg-phong-nhan-luc phong-toi:text-phong-luc">
            <p className="font-semibold">Lịch đã xác nhận của cuộc họp</p>
            <p>
              {dinhDangNgayGio(lichDaXacNhan.thoiGianBatDau)} –{' '}
              {dinhDangNgayGio(lichDaXacNhan.thoiGianKetThuc)}
            </p>
            <p>
              {lichDaXacNhan.tenPhongHop ||
                (loaiHinh === 'TRUC_TUYEN' ? 'Trực tuyến' : 'Chưa có tên phòng')}
            </p>
          </div>
        )}
        {choPhepThaoTac ? (
          <TaiLenTaiLieuKeHoach
            xuLyTaiLen={xuLyTaiLen}
            setTepDaChon={setTepDaChon}
            tepDaChon={tepDaChon}
            dangTaiLen={dangTaiLen}
          />
        ) : (
          <p className="text-sm text-slate-600">
            {choDoiLich
              ? 'Tạm khóa tải tệp và trình kế hoạch trong lúc lịch mới đang chờ xử lý.'
              : 'Lưu nội dung cập nhật trước khi tải tệp mới hoặc trình kế hoạch.'}
          </p>
        )}

        {loiTaiLen && (
          <p role="alert" className="text-sm text-red-800">
            {loiTaiLen}
          </p>
        )}

        {choPhepThaoTac && !chuanBi && (
          <div className="rounded-lg border border-slate-200 p-3 text-sm">
            {loiChuanBi ? (
              <>
                <p role="alert" className="text-red-800">
                  {loiChuanBi}
                </p>
                <NutBam
                  type="button"
                  kieu="phu"
                  onClick={() => {
                    setLoiChuanBi('')
                    setLanTaiChuanBi((lan) => lan + 1)
                  }}
                >
                  Tải lại thông tin lần trình
                </NutBam>
              </>
            ) : (
              <p role="status">Đang kiểm tra lần trình gần nhất…</p>
            )}
          </div>
        )}
        {choPhepThaoTac && chuanBi && danhSach !== null && !loiDanhSach && (
          <form
            key={cuocHopId + '/' + (idLanTruoc ?? 'lan-dau')}
            onSubmit={xuLyTrinh}
            className="space-y-4 rounded-xl border border-blue-100 bg-blue-50/55 p-4"
          >
            <TieuDeHoSo Icon={Send} cap="h4">
              {biTraLai ? 'Trình lại kế hoạch sau chỉnh sửa' : 'Trình duyệt kế hoạch và lịch'}
            </TieuDeHoSo>
            {biTraLai && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
                <p className="font-semibold">
                  {daMoLai ? 'Hồ sơ đã được cho phép mở lại' : 'Hồ sơ đã được trả lại'}
                </p>
                {daMoLai && (
                  <p className="mt-1">
                    Lịch đã bị từ chối hoặc hủy không được khôi phục. Hãy tạo hoặc chọn lịch đề xuất
                    còn hợp lệ.
                  </p>
                )}
                <p className="mt-1">
                  Kiểm tra yêu cầu chỉnh sửa, lưu kế hoạch, rà soát lịch và tài liệu trước khi trình
                  lại. Tệp của lần trình gần nhất được chọn sẵn; bỏ chọn nếu không còn sử dụng.
                </p>
              </div>
            )}
            <p className="text-sm text-slate-600">
              {vaiTroNguoiDeXuat === 'LANH_DAO'
                ? 'Hồ sơ gửi thẳng tới lãnh đạo đề xuất để duyệt kế hoạch và lịch.'
                : luaChonKeHoach?.canChonLanhDao
                  ? 'Hồ sơ gửi trưởng phòng trước. Sau khi trưởng phòng đồng ý, thư ký ban đầu chuyển hồ sơ đến thư ký lãnh đạo để rà soát và trình duyệt cuối.'
                  : 'Hồ sơ gửi trưởng phòng để duyệt kế hoạch và lịch.'}
            </p>
            <NutBam
              type="button"
              disabled={dangTaiLich}
              onClick={() => {
                setDangTaiLich(true)
                setLoiLich('')
                setLanTaiLich((lanHienTai) => lanHienTai + 1)
              }}
              kieu="phu"
            >
              {dangTaiLich ? 'Đang tải lịch…' : 'Làm mới danh sách lịch'}
            </NutBam>

            {choPhanHoiDoiLich && (
              <p className="text-sm text-amber-950">
                Đang lấy phản hồi lịch mới. Mở lịch này trong Lịch họp để xử lý dời lịch.
              </p>
            )}
            <fieldset
              disabled={dangTrinh || daTrinh || dangTaiLich || choPhanHoiDoiLich}
              className="space-y-3"
            >
              {lichDaXacNhan && (
                <NutBam
                  type="button"
                  kieu="phu"
                  disabled={dangGiuLich}
                  onClick={() =>
                    setLichDaChon({
                      lichMoiTaoId,
                      idLanTruoc,
                      cuocHopId,
                      giaTri: String(lichDaXacNhan.lichHopId),
                    })
                  }
                >
                  {dangGiuLich ? 'Đang dùng lịch đã xác nhận' : 'Dùng lịch đã xác nhận'}
                </NutBam>
              )}
              {loiLich ? (
                <p role="alert" className="text-sm text-red-800">
                  {loiLich}
                </p>
              ) : lichCoTheTrinh == null ? (
                <p role="status" className="text-sm text-slate-600">
                  {dangTaiLich ? 'Đang tải lịch…' : 'Chưa tải được danh sách lịch.'}
                </p>
              ) : lichCoTheTrinh.length > 0 ? (
                <label className="block text-sm font-medium">
                  Lịch của lần trình
                  <select
                    name="lichHopId"
                    required
                    value={lichDangChon ? lichHopIdDangChon : ''}
                    onChange={(event) =>
                      setLichDaChon({
                        lichMoiTaoId,
                        idLanTruoc,
                        cuocHopId,
                        giaTri: event.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  >
                    <option value="">Chọn lịch để trình</option>
                    {lichCoTheTrinh.map((lich) => (
                      <option key={lich.lichHopId} value={lich.lichHopId}>
                        {lich.trangThai === 'DA_XAC_NHAN' ? 'Giữ lịch đã xác nhận' : 'Lịch đề xuất'}
                        {' · '}
                        {new Date(lich.thoiGianBatDau).toLocaleString('vi-VN')}
                        {' – '}
                        {new Date(lich.thoiGianKetThuc).toLocaleString('vi-VN')}
                        {' · '}
                        {lich.tenPhongHop ||
                          (loaiHinh === 'TRUC_TUYEN' ? 'Trực tuyến' : 'Chưa có tên phòng')}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm text-amber-900">
                    Chưa có lịch còn hiệu lực để trình. Kiểm tra thời gian và phòng họp.
                  </p>
                  {choPhepThaoTac && onLapLich && (
                    <NutBam type="button" onClick={() => onLapLich(cuocHopId)} kieu="phu">
                      Tạo lịch đề xuất
                    </NutBam>
                  )}
                </div>
              )}

              {danhSach.length > 0 && (
                <div className="space-y-2 text-sm">
                  <p className="font-medium">Tệp đính kèm lần trình (tùy chọn)</p>
                  {danhSach.map((taiLieu) => (
                    <label key={taiLieu.taiLieuId} className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        name="taiLieuIds"
                        value={taiLieu.taiLieuId}
                        defaultChecked={
                          tepLanTruoc.includes(taiLieu.taiLieuId) || !taiLieu.daDuocTrinh
                        }
                        className="mt-1"
                      />
                      <span className="min-w-0 break-words">
                        {taiLieu.tenFileGoc || taiLieu.tenTaiLieu}
                        <span className="block text-xs text-slate-600">
                          {tepLanTruoc.includes(taiLieu.taiLieuId)
                            ? 'Tệp của lần trình gần nhất'
                            : taiLieu.daDuocTrinh
                              ? 'Tệp của lần trình cũ'
                              : 'Tệp mới'}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              )}

              <label className="block text-sm font-medium">
                {nhanGhiChu}
                <textarea
                  name="ghiChuTrinh"
                  required={canNhapLyDo}
                  placeholder={
                    biTraLai ? 'Ví dụ: Đã sửa thời gian, bổ sung tài liệu theo yêu cầu…' : undefined
                  }
                  rows={biTraLai ? 3 : 2}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </label>
            </fieldset>

            {luaChonKeHoach && !coChuTriHopLe && (
              <p className="text-sm text-amber-900">
                Chọn người chủ trì hợp lệ và lưu kế hoạch trước khi trình.
              </p>
            )}
            {chuaDongBoPhanHoi && (
              <p role="alert" className="text-sm text-amber-900">
                Yêu cầu chỉnh sửa vừa thay đổi. Tải lại hồ sơ để đọc phản hồi mới trước khi trình.
              </p>
            )}
            {loiTrinh && (
              <p role="alert" className="text-sm text-red-800">
                {loiTrinh}
              </p>
            )}

            <NutBam
              type="submit"
              disabled={
                dangTrinh ||
                daTrinh ||
                dangTaiLen ||
                dangTaiLich ||
                chuaDongBoPhanHoi ||
                !!loiLich ||
                !coChuTriHopLe ||
                !lichDangChon ||
                choPhanHoiDoiLich
              }
              kieu="chinh"
            >
              {dangTrinh
                ? 'Đang trình…'
                : daTrinh
                  ? 'Đã trình kế hoạch và lịch'
                  : biTraLai
                    ? 'Trình lại kế hoạch'
                    : 'Trình duyệt kế hoạch và lịch'}
            </NutBam>
          </form>
        )}
      </section>
    </XemTruocTepKeHoach>
  )
}
