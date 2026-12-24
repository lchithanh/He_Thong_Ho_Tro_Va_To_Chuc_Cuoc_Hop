import BieuMauMoiKhach from './BieuMauMoiKhach.jsx'
import DieuHanhKhach from '../../components/DieuHanhKhach.jsx'
import { diemDanhKhachCuocHop } from '../../api/cuocHopApi.js'
import Contact from 'lucide-react/dist/esm/icons/contact.mjs'
import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import BoLocThanhPhan from './BoLocThanhPhan.jsx'
import TepHoSo from '../../components/TepHoSo.jsx'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { useEffect, useRef, useState } from 'react'

import { tenNguoiNhanGiayMoi, themTepVaoThuMoi, thongTinGiayMoi } from '../thuky/taoGiayMoi.js'
import {
  chiaSeTaiLieuKhach,
  capNhatChiaSeTep,
  taiLieuCoTheChiaSe,
  layKhachNgoaiCuocHop,
  moiKhachNgoaiQuaEmail,
  thuHoiLoiMoiKhach,
} from '../../api/khachNgoaiCuocHopApi.js'

const TRANG_THAI = {
  CHO_PHAN_HOI: 'Chờ phản hồi',
  DONG_Y: 'Đã đồng ý',
  TU_CHOI: 'Đã từ chối',
  DA_HUY: 'Đã thu hồi',
}

const MAU_TRANG_THAI = { DONG_Y: 'luc', TU_CHOI: 'do', DA_HUY: 'do', CHO_PHAN_HOI: 'vang' }
const TRUONG_LOC = [
  ['donViCongTac', 'Đơn vị công tác'],
  ['chucVu', 'Chức vụ'],
  ['trangThaiMoi', 'Trạng thái lời mời', TRANG_THAI],
]

const O_NHAP = 'mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm'

export default function KhachNgoaiCuocHop({
  cuocHopId,
  token,
  laThuKy,
  choPhepMoi,
  trucTuyen,
  thongTinCuocHop,
  cheDoDiemDanh = false,
}) {
  const formMoi = useRef(null)
  function moiLai(khach) {
    const form = formMoi.current
    if (!form) return
    form.reset()
    for (const key of ['hoTen', 'email', 'donViCongTac', 'chucVu', 'loaiKhach']) {
      form.elements.namedItem(key).value = khach[key] || ''
    }
    form.elements.namedItem('lyDoMoiLai').focus()
  }
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [loiDanhSach, setLoiDanhSach] = useState('')
  const [loiGui, setLoiGui] = useState('')
  const [thongBao, setThongBao] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [nguoiNhanId, setNguoiNhanId] = useState('')
  const [tepCoSan, setTepCoSan] = useState(null)
  const [tepDaChon, setTepDaChon] = useState(null)
  const [locKhach, setLocKhach] = useState({})
  const khachHienThi = danhSach?.filter((khach) =>
    Object.entries(locKhach).every(([khoa, giaTri]) => !giaTri || khach[khoa] === giaTri),
  )
  const khachNhanTaiLieu = (danhSach ?? []).filter((khach) =>
    ['CHO_PHAN_HOI', 'DONG_Y'].includes(khach.trangThaiMoi),
  )
  const nguoiNhan = khachNhanTaiLieu.find(
    (khach) => String(khach.khachMoiCuocHopId) === nguoiNhanId,
  )
  const tepHienThi = tepCoSan?.nguoiNhanId === nguoiNhanId ? tepCoSan.danhSach : null

  useEffect(() => {
    const controller = new AbortController()
    layKhachNgoaiCuocHop(cuocHopId, token, controller.signal)
      .then(setDanhSach)
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiDanhSach(loi.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo])

  function docThongTinKhach(duLieu) {
    return Object.fromEntries(
      [
        'hoTen',
        'email',
        'donViCongTac',
        'chucVu',
        'truSo',
        'duongDanHop',
        'loaiKhach',
        'lyDoMoiLai',
      ].map((ten) => [ten, duLieu.get(ten)?.trim() || '']),
    )
  }

  function layThongTin(duLieu) {
    const khach = docThongTinKhach(duLieu)
    return thongTinGiayMoi(
      thongTinCuocHop,
      tenNguoiNhanGiayMoi(khach),
      trucTuyen ? 'Đăng nhập cổng khách và xác nhận để xem phòng trực tuyến' : khach.duongDanHop,
    )
  }

  async function guiThuMoi(event) {
    event.preventDefault()
    if (dangGui || !choPhepMoi || !thongTinCuocHop) return

    const form = event.currentTarget
    const duLieu = new FormData(form)
    const khach = docThongTinKhach(duLieu)
    setDangGui(true)
    setLoiGui('')
    setThongBao('')
    try {
      const loiMoi = await moiKhachNgoaiQuaEmail(cuocHopId, token, {
        ...khach,
        thuMoi: await themTepVaoThuMoi({}, duLieu, layThongTin(duLieu)),
      })
      setDanhSach((hienTai) => [
        loiMoi,
        ...(hienTai ?? []).filter((muc) => muc.khachMoiCuocHopId !== loiMoi.khachMoiCuocHopId),
      ])
      setThongBao('Đã gửi thư mời đến ' + loiMoi.email + '.')
      form.reset()
    } catch (loi) {
      setLoiGui(loi.message)
    } finally {
      setDangGui(false)
    }
  }

  async function chiaSe(event) {
    event.preventDefault()
    if (!nguoiNhan || dangGui) return
    const form = event.currentTarget
    const duLieu = new FormData(form)
    duLieu.set('khachId', nguoiNhanId)
    setDangGui(true)
    setLoiGui('')
    setThongBao('')
    try {
      await chiaSeTaiLieuKhach(cuocHopId, token, duLieu)
      form.reset()
      setTepDaChon(null)
      setThongBao('Đã chia sẻ tài liệu cho ' + nguoiNhan.hoTen + '.')
      if (tepHienThi) await capNhatDanhSachTep()
    } catch (error) {
      setLoiGui(error.message)
    } finally {
      setDangGui(false)
    }
  }

  async function capNhatDanhSachTep() {
    setTepCoSan(null)
    const danhSach = await taiLieuCoTheChiaSe(cuocHopId, token, nguoiNhanId)
    setTepCoSan({ nguoiNhanId, danhSach })
  }

  async function layTepCoSan() {
    if (!nguoiNhan || dangGui) return
    setDangGui(true)
    setLoiGui('')
    try {
      await capNhatDanhSachTep()
    } catch (error) {
      setLoiGui(error.message)
    } finally {
      setDangGui(false)
    }
  }

  async function doiQuyenTep(tep) {
    if (!nguoiNhan || dangGui) return
    setDangGui(true)
    setLoiGui('')
    setThongBao('')
    try {
      await capNhatChiaSeTep(cuocHopId, token, nguoiNhanId, tep.taiLieuId, tep.daChiaSe)
      setThongBao(
        (tep.daChiaSe ? 'Đã thu hồi tài liệu của ' : 'Đã chia sẻ tài liệu cho ') +
          nguoiNhan.hoTen +
          '.',
      )
      await capNhatDanhSachTep()
    } catch (error) {
      setLoiGui(error.message)
    } finally {
      setDangGui(false)
    }
  }

  async function diemDanh(khach) {
    if (dangGui || !laThuKy) return
    setDangGui(true)
    setLoiGui('')
    try {
      await diemDanhKhachCuocHop(
        cuocHopId,
        khach.khachMoiCuocHopId,
        khach.trangThaiThamDu !== 'CO_MAT',
        token,
      )
      setDanhSach(await layKhachNgoaiCuocHop(cuocHopId, token))
    } catch (loi) {
      setLoiGui(loi.message)
    } finally {
      setDangGui(false)
    }
  }

  async function thuHoi(khach) {
    if (
      dangGui ||
      !window.confirm(
        `Thu hồi lời mời của ${khach.hoTen}? Liên kết và tài liệu chia sẻ sẽ hết hiệu lực.`,
      )
    )
      return
    setDangGui(true)
    setLoiGui('')
    setThongBao('')
    try {
      await thuHoiLoiMoiKhach(cuocHopId, khach.khachMoiCuocHopId, token)
      setDanhSach((ds) =>
        ds?.map((muc) =>
          muc.khachMoiCuocHopId === khach.khachMoiCuocHopId
            ? { ...muc, trangThaiMoi: 'DA_HUY' }
            : muc,
        ),
      )
      setThongBao('Đã thu hồi lời mời khách ngoài.')
    } catch (error) {
      setLoiGui(error.message)
    } finally {
      setDangGui(false)
    }
  }

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">Khách mời bên ngoài</h2>
      {!cheDoDiemDanh && <DieuHanhKhach hop={cuocHopId} token={token} />}
      {loiDanhSach && (
        <p role="alert" className="text-sm text-red-700">
          {loiDanhSach}
        </p>
      )}
      {danhSach?.length > 0 && (
        <p className="text-sm font-medium">
          Khách có mặt{' '}
          {
            danhSach.filter((k) => k.trangThaiMoi !== 'DA_HUY' && k.trangThaiThamDu === 'CO_MAT')
              .length
          }
          /{danhSach.filter((k) => k.trangThaiMoi !== 'DA_HUY').length}
          {' · '}Bắt buộc{' '}
          {danhSach.filter((k) => k.trangThaiMoi !== 'DA_HUY' && k.loaiKhach === 'BAT_BUOC').length}
        </p>
      )}
      {!danhSach && !loiDanhSach && (
        <p role="status" className="text-sm text-slate-600">
          Đang tải khách mời…
        </p>
      )}
      {danhSach?.length === 0 && (
        <p className="text-sm text-slate-600">Chưa có khách mời bên ngoài.</p>
      )}
      {danhSach?.length > 0 && (
        <>
          <BoLocThanhPhan
            danhSach={danhSach}
            cacTruong={TRUONG_LOC}
            giaTri={locKhach}
            onDoi={setLocKhach}
            soKetQua={khachHienThi.length}
          />
          {!khachHienThi.length && <p className="text-sm">Không có khách mời phù hợp.</p>}
          <ul className="max-h-96 space-y-2 overflow-y-auto pr-1">
            {khachHienThi.map((khach) => (
              <li
                key={khach.khachMoiCuocHopId}
                className="flex flex-wrap items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 phong-toi:border-phong-vien phong-toi:bg-phong-mat"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-purple-50 text-purple-800">
                  <Contact size={15} aria-hidden="true" />
                </span>
                <div className="min-w-36 flex-1">
                  <p className="wrap-anywhere text-sm font-semibold text-slate-900">
                    {khach.hoTen}
                  </p>
                  <p className="text-xs text-slate-600">
                    {khach.loaiKhach === 'BAT_BUOC'
                      ? 'Bắt buộc'
                      : khach.loaiKhach === 'DU_THINH'
                        ? 'Dự thính'
                        : 'Thông thường'}{' '}
                    · {dinhDangNgayGio(khach.ngayMoi)}
                  </p>
                  <dl className="mt-1 grid gap-x-3 gap-y-1 text-xs text-slate-600 sm:grid-cols-2">
                    <div className="wrap-anywhere">
                      <dt className="inline font-semibold">Đơn vị công tác: </dt>
                      <dd className="inline">{khach.donViCongTac || 'Chưa cập nhật'}</dd>
                    </div>
                    <div className="wrap-anywhere">
                      <dt className="inline font-semibold">Chức vụ: </dt>
                      <dd className="inline">{khach.chucVu || 'Chưa cập nhật'}</dd>
                    </div>
                    <div className="wrap-anywhere">
                      <dt className="inline font-semibold">Email: </dt>
                      <dd className="inline">{khach.email || 'Chưa cập nhật'}</dd>
                    </div>
                  </dl>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <NhanHoSo mau={MAU_TRANG_THAI[khach.trangThaiMoi]}>
                    {TRANG_THAI[khach.trangThaiMoi] ?? khach.trangThaiMoi ?? 'Chưa có trạng thái'}
                  </NhanHoSo>
                  {cheDoDiemDanh && (
                    <>
                      <span className="text-xs">
                        {{ CO_MAT: 'Có mặt', VANG_MAT: 'Vắng mặt' }[khach.trangThaiThamDu] ||
                          'Chưa điểm danh'}
                      </span>
                      {laThuKy && khach.trangThaiMoi !== 'DA_HUY' && (
                        <button
                          type="button"
                          disabled={dangGui}
                          className="rounded border border-slate-300 px-2 py-1 text-xs font-semibold"
                          onClick={() => diemDanh(khach)}
                        >
                          {khach.trangThaiThamDu === 'CO_MAT' ? 'Ghi vắng mặt' : 'Xác nhận có mặt'}
                        </button>
                      )}
                    </>
                  )}
                  {choPhepMoi && khach.trangThaiMoi === 'DA_HUY' && (
                    <button
                      type="button"
                      className="text-sm font-semibold text-emerald-800"
                      disabled={dangGui}
                      onClick={() => moiLai(khach)}
                    >
                      Mời lại
                    </button>
                  )}
                  {choPhepMoi && khach.trangThaiMoi !== 'DA_HUY' && (
                    <button
                      type="button"
                      disabled={dangGui}
                      className="text-xs font-semibold text-rose-800 underline"
                      aria-label={`Thu hồi lời mời của ${khach.hoTen}`}
                      onClick={() => thuHoi(khach)}
                    >
                      Thu hồi lời mời
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {laThuKy && !choPhepMoi && !cheDoDiemDanh && (
        <p className="text-sm text-slate-600">
          Có thể gửi thư sau khi lịch được xác nhận và trước khi cuộc họp bắt đầu.
        </p>
      )}
      {choPhepMoi && (
        <BieuMauMoiKhach
          formMoi={formMoi}
          guiThuMoi={guiThuMoi}
          dangGui={dangGui}
          danhSach={danhSach}
          O_NHAP={O_NHAP}
          trucTuyen={trucTuyen}
          layThongTin={layThongTin}
          thongTinCuocHop={thongTinCuocHop}
        />
      )}
      {laThuKy && khachNhanTaiLieu.length > 0 && (
        <div className="space-y-3 border-t pt-3">
          <label className="block text-sm font-semibold">
            Khách nhận tài liệu
            <select
              className={O_NHAP}
              value={nguoiNhanId}
              disabled={dangGui}
              onChange={(event) => {
                setNguoiNhanId(event.target.value)
                setTepCoSan(null)
                setTepDaChon(null)
                setThongBao('')
                setLoiGui('')
              }}
            >
              <option value="">Chọn một khách mời</option>
              {khachNhanTaiLieu.map((khach) => (
                <option key={khach.khachMoiCuocHopId} value={khach.khachMoiCuocHopId}>
                  {khach.hoTen} · {khach.email}
                </option>
              ))}
            </select>
          </label>
          {nguoiNhan && (
            <>
              <form className="space-y-2" onSubmit={chiaSe}>
                <label className="block text-sm font-semibold">
                  Tải tệp bổ sung
                  <input
                    type="file"
                    name="tep"
                    onChange={(event) => setTepDaChon(event.target.files[0] ?? null)}
                    className={O_NHAP}
                    accept=".pdf,.doc,.docx,.xls,.xlsx"
                    required
                    disabled={dangGui}
                  />
                </label>
                {tepDaChon && (
                  <TepHoSo
                    key={tepDaChon.name + tepDaChon.lastModified}
                    file={tepDaChon}
                    ten={tepDaChon.name}
                    tomTat={<span className="wrap-anywhere text-sm">{tepDaChon.name}</span>}
                  />
                )}
                <button
                  type="submit"
                  className="rounded-lg border px-3 py-2 text-sm font-semibold"
                  disabled={dangGui}
                >
                  Chia sẻ tệp tải lên
                </button>
              </form>
              <button
                className="text-sm font-semibold underline"
                type="button"
                disabled={dangGui}
                onClick={layTepCoSan}
              >
                Quản lý quyền với tệp có sẵn
              </button>
              {tepHienThi?.length === 0 && <p className="text-sm">Chưa có tệp có thể chia sẻ.</p>}
              {tepHienThi?.map((tep) => (
                <div
                  key={tep.taiLieuId}
                  className="flex items-center justify-between gap-2 border-b py-2 text-sm"
                >
                  <span className="break-words">{tep.tenTaiLieu}</span>
                  <button
                    type="button"
                    disabled={dangGui}
                    className="font-semibold underline"
                    onClick={() => doiQuyenTep(tep)}
                  >
                    {tep.daChiaSe ? 'Thu hồi quyền' : 'Chia sẻ'}
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      )}
      {loiGui && (
        <p role="alert" className="text-sm text-red-700">
          {loiGui}
        </p>
      )}
      {thongBao && (
        <p role="status" className="break-words text-sm text-emerald-800">
          {thongBao}
        </p>
      )}
    </section>
  )
}
