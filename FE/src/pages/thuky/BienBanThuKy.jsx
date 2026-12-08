import HieuLucVanBan, { nhanHieuLuc } from '../../components/HieuLucVanBan.jsx'
import SoanThaoVanBan, { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import TaiLieuKetLuan from './TaiLieuKetLuan.jsx'
import { useDongBoDuLieu } from '../../hooks/useDongBoDuLieu.js'
import BanXemTruocVanBan from './BanXemTruocVanBan.jsx'
import KhongGianVanBan from './KhongGianVanBan.jsx'
import GoiYBoCucVanBan from './GoiYBoCucVanBan.jsx'
import { MUC_BIEN_BAN, chenVaoMuc, tachNguonGhiChu, capNhatOThemNoiDung, goiYThongTinHop } from './boCucVanBan.js'
import { useEffect, useState } from 'react'
import { capNhatBienBan, doiChieuBienBan, layGoiYKetQuaBienBan, layBienBanTheoCuocHop, layLichSuPhienBan, phatHanhBienBan, taoBienBanCuocHop, trinhDuyetBienBan } from '../../services/van-ban/bienBanService.js'
import { layGhiChuChoBienBan } from '../../services/van-ban/ghiChuService.js'

const LOP_TRUONG = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 phong-toi:truong-phong-hop'

const TEN_TRANG_THAI = {
  NHAP: 'Bản nháp',
  CHO_DUYET: 'Chờ duyệt',
  DA_PHE_DUYET: 'Đã phê duyệt',
  DA_PHAT_HANH: 'Đã phát hành',
  BI_TRA_LAI: 'Bị trả lại',
}

export default function BienBanThuKy({ cuocHopId, tieuDeCuocHop, token, tenChuTri, tenThuKy, thongTinCuocHop, onPhatHanh, onDaTrinh }) {
  const phienDongBo = useDongBoDuLieu()
  const [bienBan, setBienBan] = useState(undefined)
  const [banNhapXemTruoc, setBanNhapXemTruoc] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [loiLuu, setLoiLuu] = useState('')
  const [dangLuu, setDangLuu] = useState(false)
  const [dangPhatHanh, setDangPhatHanh] = useState(false)
  const [loiPhatHanh, setLoiPhatHanh] = useState('')
  const [dangNhapGhiChu, setDangNhapGhiChu] = useState(false)
  const [thongBaoGhiChu, setThongBaoGhiChu] = useState('')
  const [goiY, setGoiY] = useState(null)
  const [dangTaiGoiY, setDangTaiGoiY] = useState(false)
  const [loiGoiY, setLoiGoiY] = useState('')
  const [dangSua, setDangSua] = useState(false)
  const [phienBan, setPhienBan] = useState([])
  const [loiPhienBan, setLoiPhienBan] = useState('')
  const [lanLuu, setLanLuu] = useState(0)
  const [lanTai, setLanTai] = useState(0)
  const [coTepChuaLuu, setCoTepChuaLuu] = useState(false)
  const gio = (moc, macDinh) => moc ? new Date(moc).toLocaleString('vi-VN') : macDinh

  const bienBanId = bienBan?.bienBanId
  const coTheSua = ['NHAP', 'BI_TRA_LAI'].includes(bienBan?.trangThai)

  const [dangTrinh, setDangTrinh] = useState(false)
const [loiTrinh, setLoiTrinh] = useState('')
const [baoCaoDoiChieu, setBaoCaoDoiChieu] = useState(null)
const [dangDoiChieu, setDangDoiChieu] = useState(false)
const [yeuCauPheDuyetId, setYeuCauPheDuyetId] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    layBienBanTheoCuocHop(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) { setBienBan(duLieu); setLoiTai('') }
      })
      .catch((loi) => {
        if (controller.signal.aborted) return
        if ([401, 403].includes(loi.status)) setBienBan(undefined)
        setLoiTai(loi.message)
      })

    return () => controller.abort()
  }, [cuocHopId, token, lanTai, phienDongBo])

  useEffect(() => {
    if (!bienBanId) return

    const controller = new AbortController()

    layLichSuPhienBan(bienBanId, token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setPhienBan(duLieu)
        setLoiPhienBan('')
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiPhienBan(loi.message)
      })

    return () => controller.abort()
  }, [bienBanId, token, lanLuu, phienDongBo])

  function capNhatBanXemTruoc(form) {
    const duLieu = new FormData(form)
    setBanNhapXemTruoc({ tieuDe: duLieu.get('tieuDe'), noiDung: duLieu.get('noiDungChinhThuc') })
  }

  async function nhapGhiChu(event) {
    const form = event.currentTarget.form
    setDangNhapGhiChu(true)
    setLoiLuu('')
    setThongBaoGhiChu('')
    try {
      const duLieu = await layGhiChuChoBienBan(cuocHopId, token)
      if (!form.isConnected) return
      const goc = form.elements.namedItem('noiDungGoc')
      const chinhThuc = form.elements.namedItem('noiDungChinhThuc')
      const { thaoLuan, diemDanh } = tachNguonGhiChu(duLieu.noiDungChinhThuc)
      if (duLieu.noiDungGoc && !goc.value.includes(duLieu.noiDungGoc)) {
        capNhatOThemNoiDung(goc, [goc.value.trimEnd(), duLieu.noiDungGoc].filter(Boolean).join('\n\n'))
      }
      // Giữ nguyên văn bản nguồn và đưa vào đúng nhóm nội dung.
      const noiDung = chinhThuc.value.includes(duLieu.noiDungChinhThuc) ? chinhThuc.value
        : chenVaoMuc(chenVaoMuc(chinhThuc.value, MUC_BIEN_BAN[1], diemDanh), MUC_BIEN_BAN[2], thaoLuan)
      capNhatOThemNoiDung(chinhThuc, noiDung)
      capNhatBanXemTruoc(form)
      setThongBaoGhiChu('Đã đưa ghi chú và điểm danh vào biểu mẫu. Kiểm tra nội dung rồi lưu biên bản.')
    } catch (loi) {
      setLoiLuu(loi.message)
    } finally {
      setDangNhapGhiChu(false)
    }
  }

  useEffect(() => {
    setGoiY(null)
    setLoiGoiY('')
  }, [cuocHopId, token])

  async function taiGoiY(event) {
    const form = event.currentTarget.form
    setDangTaiGoiY(true)
    setLoiGoiY('')
    try {
      const ds = await layGoiYKetQuaBienBan(cuocHopId, token)
      if (form.isConnected) setGoiY(ds)
    } catch (loi) {
      if (form.isConnected) setLoiGoiY(loi.message)
    } finally {
      setDangTaiGoiY(false)
    }
  }

  function chenGoiY(event, muc) {
    const form = event.currentTarget.form
    const truong = form.elements.namedItem('noiDungChinhThuc')
    const hienTai = truong.value.trimEnd()
    const dongDau = muc.noiDung.split('\n')[0]
    if (hienTai.split('\n').includes(dongDau)) {
      setLoiGoiY('Kết quả này đã có trong bản nháp. Hãy chỉnh sửa trực tiếp nếu cần.')
      return
    }
    capNhatOThemNoiDung(truong, chenVaoMuc(hienTai, MUC_BIEN_BAN[3], muc.noiDung))
    capNhatBanXemTruoc(form)
    setLoiGoiY('')
  }

  async function xuLyLuu(event) {
    event.preventDefault()
    if (dangLuu || dangNhapGhiChu) return

    const form = new FormData(event.currentTarget)
    const tieuDe = form.get('tieuDe').trim()
    const noiDungGoc = form.get('noiDungGoc').trim()
    const noiDungChinhThuc = form.get('noiDungChinhThuc').trim()

    setLoiLuu('')

    if (!tieuDe || !noiDungChinhThuc) {
      setLoiLuu('Vui lòng nhập tiêu đề và nội dung chính thức.')
      return
    }

    const duLieu = {
      tieuDe,
      noiDungGoc: noiDungGoc || null,
      noiDungChinhThuc,
      ghiChuThayDoi: form.get('ghiChuThayDoi')?.trim() || null,
    }

    setDangLuu(true)

    try {
      const bienBanMoi = bienBanId
        ? await capNhatBienBan(bienBanId, duLieu, token)
        : await taoBienBanCuocHop(cuocHopId, duLieu, token)

      setBienBan(bienBanMoi)
      setBanNhapXemTruoc(null)
      setThongBaoGhiChu('')
      setDangSua(false)
      setLanLuu((hienTai) => hienTai + 1)
    } catch (loi) {
      setLoiLuu(loi.message)
    } finally {
      setDangLuu(false)
    }
  }

  useEffect(() => {
    setBaoCaoDoiChieu(null)
  }, [bienBanId, lanLuu, bienBan?.noiDungChinhThuc, cuocHopId])

  async function kiemTraTruocTrinh() {
    setDangDoiChieu(true)
    setLoiTrinh('')
    try {
      setBaoCaoDoiChieu(await doiChieuBienBan(bienBanId, token))
    } catch (loi) {
      setBaoCaoDoiChieu(null)
      setLoiTrinh(loi.message)
    } finally {
      setDangDoiChieu(false)
    }
  }

  async function xuLyTrinh(event) {
  event.preventDefault()
  if (dangTrinh || !coTheSua || coTepChuaLuu) return

  const form = new FormData(event.currentTarget)
  const ghiChuTrinh = form.get('ghiChuTrinh').trim() || null

  setDangTrinh(true)
  setLoiTrinh('')

  try {
    const baoCao = await doiChieuBienBan(bienBanId, token)
    setBaoCaoDoiChieu(baoCao)
    if (!baoCao.duocTrinh) {
      setLoiTrinh('Hãy sửa các mục chưa khớp và lưu lại biên bản trước khi trình.')
      return
    }
    const ketQua = await trinhDuyetBienBan(bienBanId, ghiChuTrinh, token)

    setBienBan((hienTai) => ({
      ...hienTai,
      trangThai: ketQua.trangThai,
    }))
    setYeuCauPheDuyetId(ketQua.yeuCauPheDuyetId)
    setLanTai((lan) => lan + 1)
    onDaTrinh?.()
  } catch (loi) {
    setLoiTrinh(loi.message)
  } finally {
    setDangTrinh(false)
  }
}


  async function xuLyPhatHanh() {
    if (dangPhatHanh || bienBan?.trangThai !== 'DA_PHE_DUYET') return
    setDangPhatHanh(true)
    setLoiPhatHanh('')
    try {
      setBienBan(await phatHanhBienBan(cuocHopId, token))
      onPhatHanh?.()
    } catch (error) {
      setLoiPhatHanh(error.message)
    } finally {
      setDangPhatHanh(false)
    }
  }

  return (
    <section className="em-panel space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold">Biên bản cuộc họp</h3>
        {!dangSua && <button type="button" className="rounded-md border px-3 py-1.5 text-sm font-semibold"
          disabled={dangLuu || dangTrinh} onClick={() => setLanTai((lan) => lan + 1)}>Làm mới trạng thái</button>}
      </div>

      <KhongGianVanBan banXem={bienBan !== undefined && (
        <BanXemTruocVanBan tenLoai="Biên bản cuộc họp" tenNguoiKy={tenChuTri} tenThuKy={tenThuKy}
          tieuDe={banNhapXemTruoc?.tieuDe ?? bienBan?.tieuDe ?? tieuDeCuocHop}
          noiDung={banNhapXemTruoc?.noiDung ?? bienBan?.noiDungChinhThuc}
          trangThai={nhanHieuLuc(bienBan, TEN_TRANG_THAI[bienBan?.trangThai] || 'Bản nháp')}
          ngayPhatHanh={bienBan?.hieuLuc?.lichSu?.at(-1)?.thoiDiem ?? bienBan?.ngayPhatHanh} />
      )}>
      <HieuLucVanBan vanBan={bienBan} />
      {loiTai && <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">{loiTai}</p>}
      {bienBan === undefined ? (
        !loiTai && <p role="status" className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">Đang tải biên bản…</p>
      ) : bienBan === null || (dangSua && coTheSua) ? (
        <form onSubmit={xuLyLuu} onChange={(event) => capNhatBanXemTruoc(event.currentTarget)} className="space-y-4">
          {bienBan?.trangThai === 'BI_TRA_LAI' && bienBan.yKienPhanHoi && (
            <p className="rounded-lg bg-amber-50 phong-toi:bg-phong-nhan-vang p-3 text-sm text-amber-950 phong-toi:text-phong-vang">
              Lý do trả lại: {bienBan.yKienPhanHoi}
            </p>
          )}
          <label className="block text-sm font-medium">
            Tiêu đề biên bản
            <input
              name="tieuDe"
              defaultValue={
                bienBan?.tieuDe ??
                `Biên bản cuộc họp: ${tieuDeCuocHop || cuocHopId}`.slice(0, 255)
              }
              maxLength={255}
              required
              className={LOP_TRUONG}
            />
          </label>

          <GoiYBoCucVanBan loai="bien-ban" tenTruong="noiDungChinhThuc"
            noiDung={banNhapXemTruoc?.noiDung ?? bienBan?.noiDungChinhThuc}
            thongTin={goiYThongTinHop(thongTinCuocHop)} onChen={capNhatBanXemTruoc} disabled={dangLuu || dangNhapGhiChu} />
          <div className="space-y-2 rounded-xl border border-slate-200 p-3 phong-toi:border-phong-vien">
            <h4 className="font-semibold">Nguồn ghi chú và điểm danh</h4>
            <p className="text-sm text-slate-500">Nhập ghi chú gốc để lưu vết, đưa thông tin điểm danh và thảo luận vào đúng mục của biên bản.</p>
            <button type="button" onClick={nhapGhiChu} disabled={dangNhapGhiChu || dangLuu}
              className="rounded-lg border border-slate-300 phong-toi:border-phong-vien px-4 py-2 text-sm font-semibold disabled:opacity-60">
              {dangNhapGhiChu ? 'Đang lấy ghi chú…' : 'Đưa ghi chú vào bản nháp'}
            </button>
            {thongBaoGhiChu && <p role="status" className="text-sm text-emerald-800 phong-toi:text-phong-luc">{thongBaoGhiChu}</p>}
          </div>

          <section className="space-y-3 rounded-lg border border-slate-300 p-3 phong-toi:border-phong-vien">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold">Đối chiếu kết quả bầu chọn và biểu quyết</h3>
                <p className="text-sm text-slate-500">Chỉ kết quả đã chốt hoặc đã đóng. Kiểm tra trước khi đưa vào biên bản.</p>
              </div>
              <button type="button" onClick={taiGoiY} disabled={dangTaiGoiY || dangLuu}
                className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-60">
                {dangTaiGoiY ? 'Đang đối chiếu…' : goiY === null ? 'Xem gợi ý kết quả' : 'Tải lại kết quả'}
              </button>
            </div>
            {loiGoiY && <p role="status" className="text-sm text-amber-700">{loiGoiY}</p>}
            {goiY?.length === 0 && <p className="text-sm">Chưa có kết quả đủ điều kiện tổng hợp.</p>}
            {goiY?.map(muc => <div key={muc.ma} className="space-y-2 rounded-lg border p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong>{muc.loai === 'BAU_CHON' ? 'Bầu chọn' : 'Biểu quyết'} · {muc.tieuDe}</strong>
                <button type="button" disabled={dangLuu || muc.batThuong}
                  onClick={event => chenGoiY(event, muc)} className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-50">Đưa vào biên bản</button>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                {muc.thamGia && <span className="rounded bg-slate-100 px-2 py-1">{muc.thamGia}</span>}
                {muc.ketQua && <span className="rounded bg-slate-100 px-2 py-1">{muc.ketQua}</span>}
              </div>
              <p className="whitespace-pre-wrap text-sm">{muc.noiDung}</p>
              {muc.canhBao.map(c => <p key={c} className="text-sm text-amber-700">{c}</p>)}
            </div>)}
          </section>

          <SoanThaoVanBan nhan="Ghi chú gốc (lưu vết, không hiển thị trong bản A4)" name="noiDungGoc"
            defaultValue={bienBan?.noiDungGoc ?? ''} rows={3} />
          <SoanThaoVanBan nhan="Nội dung chính thức" name="noiDungChinhThuc"
            defaultValue={bienBan?.noiDungChinhThuc ?? ''} rows={14} required onDinhDang={capNhatBanXemTruoc} />

          {dangSua && (
            <label className="block text-sm font-medium">
              Ghi chú thay đổi
              <input name="ghiChuThayDoi" className={LOP_TRUONG} />
            </label>
          )}

          {loiLuu && <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">{loiLuu}</p>}

          <button
            type="submit"
            disabled={dangLuu || dangNhapGhiChu}
            className="rounded-lg bg-brand-action phong-toi:bg-phong-nut px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {dangLuu ? 'Đang lưu…' : dangSua ? 'Lưu chỉnh sửa' : 'Lưu nháp biên bản'}
          </button>
        </form>
      ) : (
        <div className="space-y-3 rounded-lg border border-slate-200 phong-toi:border-phong-vien p-4">
          <div>
            <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
              Biên bản #{bienBan.bienBanId} ·{' '}
              {TEN_TRANG_THAI[bienBan.trangThai] ?? bienBan.trangThai}
              {bienBan.trangThai === 'CHO_DUYET' && bienBan.tenNguoiDuyet
                ? ` · Đang chờ ${bienBan.tenNguoiDuyet}`
                : ''}
            </p>
          </div>

          <dl className="grid gap-3 rounded-lg bg-slate-50 phong-toi:bg-phong-mat-noi p-3 text-sm sm:grid-cols-2">
            {[
              ['Người soạn', bienBan.tenNguoiSoan || (bienBan.nguoiSoanId == null ? 'Chưa có thông tin' : `Người dùng #${bienBan.nguoiSoanId}`)],
              ['Người duyệt', bienBan.tenNguoiDuyet || 'Chưa có quyết định duyệt'],
              ['Ngày soạn', gio(bienBan.ngaySoan, 'Chưa có thông tin')],
              ['Ngày trình duyệt', gio(bienBan.ngayTrinhDuyet, 'Chưa trình duyệt')],
              ['Ngày duyệt', gio(bienBan.ngayDuyet, 'Chưa duyệt')],
              ['Ngày phát hành', gio(bienBan.ngayPhatHanh, 'Chưa ghi nhận')],
            ].map(([nhan, giaTri]) => (
              <div key={nhan}><dt className="font-medium">{nhan}</dt><dd>{giaTri}</dd></div>
            ))}
          </dl>
          <TaiLieuKetLuan loai="bien-ban" cuocHopId={cuocHopId} token={token}
            choPhepTaiLen={coTheSua && !dangTrinh} phienLamMoi={lanTai}
            onTepChuaLuuThayDoi={setCoTepChuaLuu} />
          {bienBan.trangThai === 'BI_TRA_LAI' && bienBan.yKienPhanHoi && (
            <p className="rounded-lg bg-amber-50 phong-toi:bg-phong-nhan-vang p-3 text-sm text-amber-950 phong-toi:text-phong-vang">
              Lý do trả lại: {bienBan.yKienPhanHoi}
            </p>
          )}

          
                    {coTheSua && !dangSua && (
            <button
              type="button"
              disabled={coTepChuaLuu || dangTrinh}
              onClick={() => setDangSua(true)}
              className="rounded-lg border border-slate-300 phong-toi:border-phong-vien px-4 py-2 text-sm font-semibold"
            >
              Sửa biên bản
            </button>
            )}
                    {coTheSua && (
            <form onSubmit={xuLyTrinh} className="space-y-3 border-t border-slate-200 phong-toi:border-phong-vien pt-4">
                <label className="block text-sm font-medium">
                Ghi chú trình duyệt
                <textarea
                    name="ghiChuTrinh"
                    rows={2}
                    disabled={dangTrinh}
                    className={LOP_TRUONG}
                />
                </label>

                <section className="space-y-2 rounded-lg border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong>Đối chiếu kết quả trước khi trình</strong>
                    <button type="button" onClick={kiemTraTruocTrinh} disabled={dangDoiChieu || dangTrinh}
                      className="rounded-lg border px-3 py-2 text-sm">
                      {dangDoiChieu ? 'Đang kiểm tra…' : 'Kiểm tra bản đã lưu'}
                    </button>
                  </div>
                  <p className="text-sm text-slate-500">Kiểm tra các khối kết quả theo dữ liệu gốc; chưa phân tích ngữ nghĩa bằng AI.</p>
                  {baoCaoDoiChieu && <>
                    <p role="status" className="text-sm font-semibold">{baoCaoDoiChieu.duocTrinh ? 'Các khối kết quả đều khớp.' : 'Có mục cần sửa trước khi trình.'}</p>
                    {baoCaoDoiChieu.cacMuc.length === 0 && <p className="text-sm">Không có kết quả đã chốt cần đối chiếu.</p>}
                    {baoCaoDoiChieu.cacMuc.map(muc => <details key={muc.ma} className="rounded border p-2 text-sm">
                      <summary className="cursor-pointer">{muc.tieuDe} · {({KHOP:'Khớp', THIEU:'Thiếu', TRUNG:'Trùng', KHONG_KHOP:'Không khớp', NGUON_BAT_THUONG:'Nguồn bất thường', KHONG_CO_NGUON:'Không có nguồn'})[muc.trangThai]}</summary>
                      <p className="mt-2 whitespace-pre-wrap">{muc.noiDungNguon}</p>
                      {muc.canhBao.map(c => <p key={c} className="text-amber-700">{c}</p>)}
                    </details>)}
                  </>}
                </section>
                {loiTrinh && <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">{loiTrinh}</p>}
                {coTepChuaLuu && (
                  <p role="status" className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">Hãy tải tệp đã chọn lên trước khi trình biên bản.</p>
                )}

                <button
                type="submit"
                disabled={dangTrinh || dangDoiChieu || coTepChuaLuu}
                className="rounded-lg bg-brand-action phong-toi:bg-phong-nut px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                {dangTrinh ? 'Đang trình…' : 'Trình duyệt biên bản'}
                </button>
            </form>
            )}

            {yeuCauPheDuyetId !== null && (
            <p role="status" className="rounded-lg bg-emerald-50 phong-toi:bg-phong-nhan-xanh p-3 text-sm text-emerald-800 phong-toi:text-phong-xanh">
                Đã trình duyệt biên bản. Mã yêu cầu #{yeuCauPheDuyetId}.
            </p>
            )}
        </div>
      )}

      {bienBan?.trangThai === 'DA_PHE_DUYET' && (
        <div className="space-y-2">
          <button type="button" onClick={xuLyPhatHanh} disabled={dangPhatHanh}
            className="rounded-lg bg-brand-action px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {dangPhatHanh ? 'Đang phát hành…' : 'Phát hành biên bản'}
          </button>
          {loiPhatHanh && <p role="alert" className="text-sm text-red-800">{loiPhatHanh}</p>}
        </div>
      )}

      {bienBanId && (
        <div className="space-y-2 border-t border-slate-200 phong-toi:border-phong-vien pt-4">
          <h4 className="font-semibold">Lịch sử phiên bản</h4>

          {loiPhienBan && (
            <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">{loiPhienBan}</p>
          )}

          {phienBan.map((muc) => (
            <details
              key={muc.phienBanId}
              className="rounded-lg border border-slate-200 phong-toi:border-phong-vien p-3 text-sm"
            >
              <summary className="cursor-pointer font-medium">
                Phiên bản {muc.soPhienBan}
                {muc.ghiChuThayDoi ? ` · ${muc.ghiChuThayDoi}` : ''}
              </summary>
              <NoiDungSoanThao className="mt-2" noiDung={muc.noiDung} />
            </details>
          ))}
        </div>
      )}
      </KhongGianVanBan>
    </section>
  )
}



