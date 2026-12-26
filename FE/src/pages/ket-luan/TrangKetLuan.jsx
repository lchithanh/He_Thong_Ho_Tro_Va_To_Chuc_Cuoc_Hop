import { LOP_TRUONG_BIEU_MAU as LOP_TRUONG } from '../../components/giao-dien/quyChuanGiaoDien.js'
import BieuMauKetLuan from './BieuMauKetLuan.jsx'
import { baoKetQua } from '../../services/thongBaoThaoTac.js'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import { daCoKetQua } from '../../utils/chenNguonVanBan.js'

import LichSuKetLuan from '../../components/LichSuKetLuan.jsx'
import HieuLucVanBan, { nhanHieuLuc } from '../../components/HieuLucVanBan.jsx'

import { useEffect, useRef, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import {
  doiChieuKetLuan,
  capNhatKetLuanNhap,
  layKetLuanTheoCuocHop,
  trinhDuyetKetLuan,
  taoKetLuanNhap,
} from '../../api/ketLuanCuocHopApi.js'
import TaiLieuKetLuan from './TaiLieuKetLuan.jsx'
import BanXemTruocVanBan from '../van-ban/BanXemTruocVanBan.jsx'
import DoiChieuKetLuan from './DoiChieuKetLuan.jsx'
import KhongGianVanBan from '../van-ban/KhongGianVanBan.jsx'

const TEN_TRANG_THAI = {
  NHAP: 'Bản nháp',
  BI_TRA_LAI: 'Cần chỉnh sửa',
  CHO_DUYET: 'Đang chờ phê duyệt',
  DA_DUYET: 'Đã duyệt · chờ chủ trì phát hành',
  DA_PHAT_HANH: 'Đã phát hành',
}

/** Màn hình soạn thảo, đối chiếu và phát hành kết luận cuộc họp. */
export default function KetLuanThuKy({ cuocHopId, tieuDeCuocHop, token, tenChuTri }) {
  const oNoiDung = useRef(null)
  const banGoc = useRef(null)
  const coSua = useRef(false)
  const [lanBieuMau, setLanBieuMau] = useState(0)
  const phienDongBo = useDongBoDuLieu()
  const [ketLuan, setKetLuan] = useState(undefined)
  const [banNhapXemTruoc, setBanNhapXemTruoc] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [loiLuu, setLoiLuu] = useState('')
  const [nutDangLuu, setNutDangLuu] = useState(null)
  const dangLuu = Boolean(nutDangLuu)
  const [lanTai, setLanTai] = useState(0)
  const [lanDoiChieu, setLanDoiChieu] = useState(0)
  const [coTepChuaLuu, setCoTepChuaLuu] = useState(false)
  const coTheSua = ketLuan === null || ['NHAP', 'BI_TRA_LAI'].includes(ketLuan?.trangThai)

  useEffect(() => {
    coSua.current = false
    banGoc.current = null
    setKetLuan(undefined)
    setBanNhapXemTruoc(null)
    setLanBieuMau((n) => n + 1)
    setLoiLuu('')
    setCoTepChuaLuu(false)
  }, [cuocHopId, token])

  useEffect(() => {
    const controller = new AbortController()

    layKetLuanTheoCuocHop(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        if (
          !coSua.current &&
          (banGoc.current?.tieuDe !== duLieu?.tieuDe ||
            banGoc.current?.noiDung !== duLieu?.noiDung ||
            banGoc.current?.ketLuanId !== duLieu?.ketLuanId)
        ) {
          banGoc.current = duLieu
          setLanBieuMau((n) => n + 1)
        }
        setKetLuan(duLieu)
        setLoiTai('')
      })
      .catch((loi) => {
        if (controller.signal.aborted) return
        if ([401, 403].includes(loi.status)) setKetLuan(undefined)
        setLoiTai(loi.message)
      })

    return () => controller.abort()
  }, [cuocHopId, token, lanTai, phienDongBo])

  function capNhatBanXemTruoc(form) {
    const duLieu = new FormData(form)
    coSua.current = true
    setBanNhapXemTruoc({ tieuDe: duLieu.get('tieuDe'), noiDung: duLieu.get('noiDung') })
  }

  function chenNoiDung(noiDung) {
    const o = oNoiDung.current
    if (!o || dangLuu || daCoKetQua(o.value, noiDung)) return
    o.setRangeText((o.value.trim() ? '\n\n' : '') + noiDung, o.value.length, o.value.length, 'end')
    o.dispatchEvent(new Event('input', { bubbles: true }))
    capNhatBanXemTruoc(o.form)
    o.focus()
  }

  function dungBanGoiY(_, noiDung) {
    const o = oNoiDung.current
    if (!o || dangLuu || !noiDung?.trim() || o.value.trim() === noiDung.trim()) return
    if (
      o.value.trim() &&
      !window.confirm(
        'Thay nội dung đang soạn bằng bản tổng hợp/gợi ý? Bản đã lưu và dữ liệu nguồn không thay đổi cho đến khi nhấn Lưu.',
      )
    )
      return
    o.setRangeText(noiDung.trim(), 0, o.value.length, 'end')
    o.dispatchEvent(new Event('input', { bubbles: true }))
    capNhatBanXemTruoc(o.form)
    o.focus()
  }

  async function xuLyLuu(event) {
    event.preventDefault()
    if (dangLuu) return

    const form = new FormData(event.currentTarget)
    const tieuDe = form.get('tieuDe').trim()
    const noiDung = form.get('noiDung').trim()
    const ghiChuTrinh = form.get('ghiChuTrinh')?.trim() || null
    const thaoTac = event.nativeEvent.submitter?.value
    if (coTepChuaLuu) return

    setLoiLuu('')

    if (!tieuDe) {
      setLoiLuu('Vui lòng nhập tiêu đề kết luận.')
      return
    }

    setNutDangLuu(thaoTac === 'trinh' ? 'trinh' : 'luu')

    try {
      const duLieu = {
        tieuDe,
        noiDung: noiDung || null,
        ...(ketLuan?.ketLuanId
          ? {
              kiemTraBanGoc: true,
              tieuDeGoc: banGoc.current?.tieuDe ?? null,
              noiDungGoc: banGoc.current?.noiDung ?? null,
            }
          : {}),
      }
      const ketLuanMoi = ketLuan?.ketLuanId
        ? await capNhatKetLuanNhap(cuocHopId, duLieu, token)
        : await taoKetLuanNhap(cuocHopId, duLieu, token)
      banGoc.current = ketLuanMoi
      coSua.current = false
      setKetLuan(ketLuanMoi)
      setLanBieuMau((n) => n + 1)
      setLanDoiChieu((lan) => lan + 1)
      setBanNhapXemTruoc(null)
      if (thaoTac === 'trinh') {
        const baoCao = await doiChieuKetLuan(cuocHopId, token, ketLuanMoi.noiDung ?? noiDung)
        if (!baoCao.duocTrinh) {
          const maLoi = baoCao.cacMuc.filter((m) => m.chan).map((m) => m.ma)
          baoKetQua('Đã lưu nháp. Kiểm tra đối chiếu trước khi trình.', false)
          setLoiLuu(
            'Đã lưu nháp. Chưa thể trình. ' +
              (maLoi.length
                ? 'Kiểm tra lại kết quả ' + maLoi.join(', ')
                : 'Cần biên bản đã duyệt và còn hiệu lực.'),
          )
          return
        }
        const ketQuaTrinh = await trinhDuyetKetLuan(cuocHopId, ghiChuTrinh, token, ketLuanMoi)
        setKetLuan((hienTai) => ({
          ...hienTai,
          trangThai: ketQuaTrinh.trangThai,
          yeuCauPheDuyetId: ketQuaTrinh.yeuCauPheDuyetId,
          capPheDuyet: 'CHU_TRI',
        }))
        baoKetQua(ketQuaTrinh.message)
        setLanTai((lan) => lan + 1)
      } else {
        baoKetQua('Đã lưu kết luận.')
      }
    } catch (loi) {
      baoKetQua('Chưa hoàn tất thao tác. Kiểm tra lại trạng thái văn bản.', false)
      setLoiLuu(loi.message)
    } finally {
      setNutDangLuu(null)
    }
  }

  return (
    <section className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="sr-only">Kết luận cuộc họp</h3>
        {!coTheSua && (
          <button
            type="button"
            className="rounded-md border px-3 py-1.5 text-sm font-semibold"
            disabled={dangLuu}
            onClick={() => setLanTai((lan) => lan + 1)}
          >
            Làm mới trạng thái
          </button>
        )}
      </div>

      <KhongGianVanBan
        coCheDo
        tenLoai="Kết luận"
        trangThai={nhanHieuLuc(ketLuan, TEN_TRANG_THAI[ketLuan?.trangThai] || 'Bản nháp')}
        mucNguon={[
          ...(coTheSua
            ? [
                ['tro-ly', 'Trợ lý soạn thảo'],
                ['trinh', 'Lưu / trình duyệt'],
              ]
            : []),
          ...(ketLuan !== undefined ? [['doi-chieu', 'Nguồn và đối chiếu']] : []),
          ...(ketLuan
            ? [
                ['thong-tin', 'Thông tin văn bản'],
                ['lich-su', 'Lịch sử phiên bản'],
                ['tai-lieu', 'Tệp đính kèm'],
              ]
            : []),
        ]}
        banXem={
          ketLuan !== undefined && (
            <div className="min-w-0 space-y-3">
              <BanXemTruocVanBan
                cheDoDoc
                vanBanDaPhatHanh={ketLuan?.trangThai === 'DA_PHAT_HANH'}
                tenLoai="Kết luận cuộc họp"
                tenNguoiKy={tenChuTri}
                tieuDe={
                  ketLuan?.hieuLuc?.tieuDe ??
                  (coTheSua ? banNhapXemTruoc?.tieuDe : null) ??
                  ketLuan?.tieuDe ??
                  tieuDeCuocHop
                }
                noiDung={
                  ketLuan?.hieuLuc
                    ? ketLuan.hieuLuc.noiDung
                    : ((coTheSua ? banNhapXemTruoc?.noiDung : null) ?? ketLuan?.noiDung)
                }
                trangThai={nhanHieuLuc(ketLuan, TEN_TRANG_THAI[ketLuan?.trangThai] || 'Bản nháp')}
                ngayPhatHanh={ketLuan?.hieuLuc?.lichSu?.at(-1)?.thoiDiem ?? ketLuan?.ngayPhatHanh}
              />
              <div data-vb-muc="doi-chieu">
                <DoiChieuKetLuan
                  key={`${cuocHopId}-${lanDoiChieu}`}
                  cuocHopId={cuocHopId}
                  token={token}
                  noiDung={
                    ketLuan?.hieuLuc
                      ? ketLuan.hieuLuc.noiDung
                      : (banNhapXemTruoc?.noiDung ?? ketLuan?.noiDung)
                  }
                  layNoiDung={coTheSua ? () => oNoiDung.current?.value : undefined}
                  chenNoiDung={coTheSua ? chenNoiDung : undefined}
                />
              </div>
            </div>
          )
        }
      >
        <HieuLucVanBan
          vanBan={ketLuan}
          token={token}
          cuocHopId={cuocHopId}
          loai="ket-luan"
          onDaXuLy={(hl) => setKetLuan((cu) => ({ ...cu, hieuLuc: hl }))}
        />

        {loiTai && (
          <p role="alert" className="text-sm text-red-800">
            {loiTai}
          </p>
        )}
        {ketLuan === undefined ? (
          !loiTai && <ChoDuLieu>Đang tải kết luận…</ChoDuLieu>
        ) : coTheSua ? (
          <BieuMauKetLuan
            cuocHopId={cuocHopId}
            lanBieuMau={lanBieuMau}
            xuLyLuu={xuLyLuu}
            capNhatBanXemTruoc={capNhatBanXemTruoc}
            coSua={coSua}
            ketLuan={ketLuan}
            banGoc={banGoc}
            setBanNhapXemTruoc={setBanNhapXemTruoc}
            setLanBieuMau={setLanBieuMau}
            setLoiLuu={setLoiLuu}
            tieuDeCuocHop={tieuDeCuocHop}
            LOP_TRUONG={LOP_TRUONG}
            oNoiDung={oNoiDung}
            banNhapXemTruoc={banNhapXemTruoc}
            token={token}
            dangLuu={dangLuu}
            dungBanGoiY={dungBanGoiY}
            loiLuu={loiLuu}
            nutDangLuu={nutDangLuu}
            coTepChuaLuu={coTepChuaLuu}
          />
        ) : (
          <div data-vb-muc="noi-dung" className="space-y-3">
            {banNhapXemTruoc && coSua.current && (
              <details className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
                <summary className="font-semibold">
                  Kết luận đã chuyển trạng thái, vẫn giữ nội dung chưa lưu để sao chép
                </summary>
                <textarea
                  readOnly
                  rows={5}
                  value={banNhapXemTruoc.noiDung || ''}
                  className="mt-2 w-full border p-2"
                />
              </details>
            )}
            <p className="text-sm text-slate-600">
              Kết luận #{ketLuan.ketLuanId} ·{' '}
              {TEN_TRANG_THAI[ketLuan.trangThai] ?? ketLuan.trangThai}
              {ketLuan.trangThai === 'CHO_DUYET'
                ? ` · Chờ chủ trì${ketLuan.tenNguoiDuyet ? ` ${ketLuan.tenNguoiDuyet}` : ''}`
                : ''}
            </p>

            {ketLuan.ghiChuPhanHoi && (
              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
                Lý do trả lại: {ketLuan.ghiChuPhanHoi}
              </p>
            )}

            {ketLuan.hanPhatHanh && (
              <p className="text-sm text-slate-600">
                Hạn phát hành {ketLuan.hanPhatHanh}
                {ketLuan.quaHanPhatHanh && ' · Quá hạn'}
              </p>
            )}
            {loiLuu && (
              <p role="alert" className="text-sm text-red-800">
                {loiLuu}
              </p>
            )}
          </div>
        )}
        {ketLuan && (
          <details data-vb-muc="thong-tin" className="em-document-tools">
            <summary>Thông tin và trạng thái văn bản</summary>
            <dl className="grid gap-3 rounded-lg bg-slate-50 p-3 text-sm sm:grid-cols-2">
              {[
                ['Người soạn', ketLuan.tenNguoiSoan || 'Chưa có thông tin'],
                ['Người duyệt', ketLuan.tenNguoiDuyet || 'Chưa phân công duyệt'],
                [
                  'Lần trình',
                  ketLuan.yeuCauPheDuyetId == null
                    ? 'Chưa trình duyệt'
                    : `Yêu cầu #${ketLuan.yeuCauPheDuyetId}`,
                ],
                [
                  'Thời điểm trình',
                  ketLuan.ngayTrinhDuyet
                    ? new Date(ketLuan.ngayTrinhDuyet).toLocaleString('vi-VN')
                    : 'Chưa trình duyệt',
                ],
                ['Người phát hành', ketLuan.tenNguoiPhatHanh || 'Chưa phát hành'],
                [
                  'Ngày phát hành',
                  ketLuan.ngayPhatHanh
                    ? new Date(ketLuan.ngayPhatHanh).toLocaleString('vi-VN')
                    : 'Chưa phát hành',
                ],
              ].map(([nhan, giaTri]) => (
                <div key={nhan}>
                  <dt className="font-medium">{nhan}</dt>
                  <dd>{giaTri}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}
        {ketLuan?.ketLuanId && (
          <details data-vb-muc="lich-su" className="em-document-tools">
            <summary>Lịch sử phiên bản</summary>
            <LichSuKetLuan cuocHopId={cuocHopId} token={token} />
          </details>
        )}
        {ketLuan && (
          <details data-vb-muc="tai-lieu" className="em-document-tools">
            <summary>Tệp đính kèm kết luận</summary>
            <TaiLieuKetLuan
              cuocHopId={cuocHopId}
              token={token}
              choPhepTaiLen={coTheSua && !dangLuu}
              onTepChuaLuuThayDoi={setCoTepChuaLuu}
            />
          </details>
        )}
      </KhongGianVanBan>
    </section>
  )
}
