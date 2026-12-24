import NutBam from './giao-dien/NutBam.jsx'
import { ChoDuLieu } from './TrangThaiCho.jsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import Bell from 'lucide-react/dist/esm/icons/bell.mjs'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.mjs'
import Search from 'lucide-react/dist/esm/icons/search.mjs'
import X from 'lucide-react/dist/esm/icons/x.mjs'
import apiClient from '../api/apiClient.js'
import { useDongBoDuLieu } from '../services/useDongBoDuLieu.js'
import { dinhDangNgayGio } from '../utils/thoiGianCuocHop.js'
import { HopThoaiHoSo, NhanHoSo } from './GiaoDienPhongHop.jsx'
import { khopTuKhoa, LOP_CHU_PHU, LOP_NUT_PHU, LOP_TRUONG } from './giaoDienPhongHop.js'

const URL_HOP_THU = '/api/hop-thu'
const NHOM = [
  ['tat-ca', 'Tất cả'],
  ['chua-doc', 'Chưa đọc'],
  ['cuoc-hop', 'Cuộc họp'],
  ['phe-duyet', 'Phê duyệt'],
  ['he-thong', 'Hệ thống'],
]

function NhanLoaiThongBao({ muc }) {
  if (muc.loai === 'HO_SO_DA_DONG') return <NhanHoSo mau="xanh">Đã đóng hồ sơ</NhanHoSo>
  if (muc.loai === 'HO_SO_MO_LAI') return <NhanHoSo mau="vang">Mở lại hồ sơ</NhanHoSo>
  if (['CUOC_HOP_HUY', 'LICH_HOP_HUY', 'LICH_DE_XUAT_HUY'].includes(muc.loai))
    return <NhanHoSo mau="do">Đã hủy</NhanHoSo>
  if (muc.loai === 'BAU_CHON_DE_CU_MO') return <NhanHoSo mau="vang">Mở đề cử</NhanHoSo>
  if (muc.loai === 'LICH_HOP_GIA_HAN') return <NhanHoSo mau="vang">Gia hạn</NhanHoSo>
  if (muc.loai === 'PHONG_HOP_SU_CO') return <NhanHoSo mau="do">Sự cố phòng họp</NhanHoSo>
  if (muc.loai === 'PHONG_HOP_SAN_SANG') return <NhanHoSo mau="xanh">Phòng sẵn sàng</NhanHoSo>
  if (muc.loai === 'DOI_LICH_CAN_XU_LY') return <NhanHoSo mau="vang">Cần xử lý lịch</NhanHoSo>
  if (muc.loai === 'DOI_LICH') return <NhanHoSo mau="vang">Bắt buộc phản hồi</NhanHoSo>
  if (muc.loai === 'DOI_LICH_NAM_THONG_TIN')
    return <NhanHoSo mau="xanh">Chỉ nắm bắt thông tin</NhanHoSo>
  return null
}

function nhomThongBao(muc) {
  if (/^(KE_HOACH|PHE_DUYET|BIEN_BAN|KET_LUAN)/.test(muc.loai)) return 'phe-duyet'
  return muc.cuocHopId != null || muc.nhomId != null ? 'cuoc-hop' : 'he-thong'
}

async function taiTrangHopThu(token, nhomId, trang, signal, coTrang = 50) {
  const query = new URLSearchParams({ trang, coTrang })
  if (nhomId != null) query.set('nhomId', nhomId)
  return (
    await apiClient.get(URL_HOP_THU + '?' + query, {
      token,
      signal,
      thongBaoLoi: 'Không tải được thông báo.',
    })
  ).data
}

function PhanTrangThongBao({ tong, trang, coTrang, onTrang, onCoTrang }) {
  const soTrang = Math.max(1, Math.ceil(tong / coTrang))
  const chiSo = [...new Set([0, trang - 1, trang, trang + 1, soTrang - 1])]
    .filter((muc) => muc >= 0 && muc < soTrang)
    .sort((a, b) => a - b)
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 phong-toi:border-phong-vien">
      <span className={LOP_CHU_PHU}>
        Hiển thị {tong ? trang * coTrang + 1 : 0}–{Math.min((trang + 1) * coTrang, tong)} / {tong}
      </span>
      <nav aria-label="Phân trang thông báo" className="flex flex-wrap items-center gap-1">
        <NutBam type="button" kieu="phu" disabled={trang === 0} onClick={() => onTrang(trang - 1)}>
          Trước
        </NutBam>
        {chiSo.map((muc, index) => (
          <span key={muc} className="inline-flex items-center gap-1">
            {index > 0 && muc - chiSo[index - 1] > 1 && <span aria-hidden="true">…</span>}
            <button
              type="button"
              aria-label={`Trang ${muc + 1}`}
              aria-current={muc === trang ? 'page' : undefined}
              className={`min-h-10 min-w-10 rounded-lg text-sm font-semibold ${muc === trang ? 'bg-blue-800 text-white' : 'hover:bg-blue-50 phong-toi:hover:bg-phong-mat-noi'}`}
              onClick={() => onTrang(muc)}
            >
              {muc + 1}
            </button>
          </span>
        ))}
        <NutBam
          type="button"
          kieu="phu"
          disabled={trang + 1 >= soTrang}
          onClick={() => onTrang(trang + 1)}
        >
          Sau
        </NutBam>
      </nav>
      <label className="flex items-center gap-2">
        Số mục mỗi trang
        <select
          className={LOP_TRUONG + ' w-auto'}
          value={coTrang}
          onChange={(event) => onCoTrang(Number(event.target.value))}
        >
          <option>10</option>
          <option>20</option>
          <option>50</option>
        </select>
      </label>
    </footer>
  )
}

export default function HopThongBao({ token, nhomId, onMoLienQuan, hienThongBaoBauChon = false }) {
  const phien = useDongBoDuLieu()
  const [mo, setMo] = useState(false)
  const [trang, setTrang] = useState(0)
  const [coTrang, setCoTrang] = useState(10)
  const [loc, setLoc] = useState('tat-ca')
  const [tuKhoa, setTuKhoa] = useState('')
  const [sapXep, setSapXep] = useState('moi')
  const [hopThu, setHopThu] = useState(null)
  const [soChuaDoc, setSoChuaDoc] = useState(null)
  const chuong = useRef(null)
  const mocThongBao = useRef(null)
  const [tinBauChon, setTinBauChon] = useState(null)
  const truoc = useRef(null)
  useEffect(() => {
    const cu = truoc.current
    truoc.current = { token, nhomId, soChuaDoc }
    if (
      cu?.token !== token ||
      cu.nhomId !== nhomId ||
      cu.soChuaDoc == null ||
      soChuaDoc <= cu.soChuaDoc
    )
      return
    if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      chuong.current?.animate?.(
        [0, -16, 13, -9, 6, 0].map((goc) => ({ transform: 'rotate(' + goc + 'deg)' })),
        { duration: 520 },
      )
    }
  }, [soChuaDoc, token, nhomId])
  const [loiTai, setLoiTai] = useState('')
  const [loi, setLoi] = useState('')
  const [dangLuu, setDangLuu] = useState(false)
  const [dangXem, setDangXem] = useState(null)
  const [lanTai, setLanTai] = useState(0)
  const [dangTai, setDangTai] = useState(false)
  const tieuDe = nhomId == null ? 'Thông báo' : 'Thông báo nhóm'
  const danhSach = hopThu?.token === token && hopThu.nhomId === nhomId ? hopThu.danhSach : null

  useEffect(() => {
    if (mo || !token) return
    const controller = new AbortController()
    taiTrangHopThu(token, nhomId, 0, controller.signal, 10)
      .then((muc) => {
        if (controller.signal.aborted) return
        setSoChuaDoc(muc.chuaDoc)
        const ds = muc.danhSach ?? []
        const idMoi = Math.max(0, ...ds.map((tin) => Number(tin.id)))
        const moc = mocThongBao.current
        mocThongBao.current = {
          token,
          nhomId,
          id: Math.max(idMoi, moc?.token === token && moc.nhomId === nhomId ? moc.id : 0),
        }
        if (hienThongBaoBauChon && moc?.token === token && moc.nhomId === nhomId) {
          const tin = ds.find(
            (t) =>
              !t.daDoc &&
              Number(t.id) > moc.id &&
              ['BAU_CHON_DE_CU_MO', 'BAU_CHON_DE_CU_MOI', 'BAU_CHON_MO'].includes(t.loai),
          )
          if (tin) setTinBauChon(tin)
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [mo, token, nhomId, phien, hienThongBaoBauChon])

  useEffect(() => {
    if (!mo || !token || dangLuu) return
    const controller = new AbortController()
    async function taiHopThu() {
      try {
        const mucTheoId = new Map()
        let trang = 0
        let duLieu
        do {
          duLieu = await taiTrangHopThu(token, nhomId, trang, controller.signal)
          if (controller.signal.aborted) return
          duLieu.danhSach.forEach((muc) => mucTheoId.set(muc.id, muc))
          trang++
        } while (duLieu.conTrang && duLieu.danhSach.length > 0)
        setHopThu({ token, nhomId, danhSach: [...mucTheoId.values()] })
        setSoChuaDoc(duLieu.chuaDoc)
        setLoiTai('')
      } catch (error) {
        if (!controller.signal.aborted) setLoiTai(error.message)
      } finally {
        if (!controller.signal.aborted) setDangTai(false)
      }
    }
    taiHopThu()
    return () => controller.abort()
  }, [mo, token, nhomId, lanTai, phien, dangLuu])

  const { soLuong, ketQua } = useMemo(() => {
    const dem = Object.fromEntries(NHOM.map(([ma]) => [ma, 0]))
    const ketQua = (danhSach ?? []).filter((muc) => {
      if (!khopTuKhoa([muc.tieuDe, muc.noiDung].filter(Boolean).join(' '), tuKhoa)) return false
      const nhom = nhomThongBao(muc)
      dem['tat-ca']++
      dem[nhom]++
      if (!muc.daDoc) dem['chua-doc']++
      return loc === 'tat-ca' || loc === nhom || (loc === 'chua-doc' && !muc.daDoc)
    })
    if (sapXep === 'cu') ketQua.reverse()
    return { soLuong: dem, ketQua }
  }, [danhSach, loc, sapXep, tuKhoa])
  const chuaDoc = soChuaDoc
  const trangHienTai = Math.min(trang, Math.max(0, Math.ceil(ketQua.length / coTrang) - 1))
  const danhSachHienThi = ketQua.slice(trangHienTai * coTrang, (trangHienTai + 1) * coTrang)

  async function doc(id) {
    if (dangLuu) return false
    setDangLuu(true)
    setLoi('')
    try {
      const url = id == null ? URL_HOP_THU : URL_HOP_THU + '/' + id
      await apiClient.put(
        url + '/da-doc' + (id == null && nhomId != null ? '?nhomId=' + nhomId : ''),
        undefined,
        { token, thongBaoLoi: 'Không cập nhật được thông báo.' },
      )
      setHopThu(
        (hienTai) =>
          hienTai && {
            ...hienTai,
            danhSach: hienTai.danhSach.map((muc) =>
              id == null || muc.id === id ? { ...muc, daDoc: true } : muc,
            ),
          },
      )
      setSoChuaDoc((so) => (id == null ? 0 : Math.max(0, so - 1)))
      return true
    } catch (error) {
      setLoi(error.message)
      return false
    } finally {
      setDangLuu(false)
    }
  }

  const coDich = (muc) =>
    onMoLienQuan && (muc.nhomId != null || muc.cuocHopId != null || muc.loai?.startsWith('NHOM_'))
  async function xem(muc) {
    if (!muc.daDoc && !(await doc(muc.id))) return
    // Giữ đường tắt hiện có cho các tác vụ khác; thay đổi lịch cần đọc rõ lý do trước.
    if (
      coDich(muc) &&
      ![
        'PHONG_HOP_SU_CO',
        'PHONG_HOP_SAN_SANG',
        'DOI_LICH_CAN_XU_LY',
        'CUOC_HOP_HUY',
        'LICH_HOP_HUY',
        'LICH_DE_XUAT_HUY',
        'DOI_LICH',
        'DOI_LICH_NAM_THONG_TIN',
        'LICH_HOP_GIA_HAN',
        'BIEN_BAN_DIEU_CHINH',
        'KET_LUAN_DIEU_CHINH',
        'BIEN_BAN_DE_NGHI_DIEU_CHINH',
        'KET_LUAN_DE_NGHI_DIEU_CHINH',
      ].includes(muc.loai)
    ) {
      setMo(false)
      onMoLienQuan(muc)
    } else {
      setDangXem({ ...muc, daDoc: true })
    }
  }

  return (
    <>
      <button
        type="button"
        className={LOP_NUT_PHU + ' relative'}
        onClick={() => {
          setTinBauChon(null)
          setDangXem(null)
          setLoi('')
          setLoiTai('')
          setDangTai(true)
          setMo(true)
        }}
        aria-label={chuaDoc ? `Thông báo, ${chuaDoc} chưa đọc` : tieuDe}
        title={tieuDe}
      >
        <Bell ref={chuong} style={{ transformOrigin: '50% 15%' }} size={18} aria-hidden="true" />
        {nhomId != null && <span>{tieuDe}</span>}
        {chuaDoc > 0 && (
          <span
            key={chuaDoc}
            aria-hidden="true"
            className="em-unread-count em-bell-count absolute -right-1.5 -top-1.5 rounded-full bg-rose-700 px-1.5 text-xs text-white"
          >
            {chuaDoc > 99 ? '99+' : chuaDoc}
          </span>
        )}
      </button>
      {hienThongBaoBauChon && tinBauChon && !mo && (
        <aside
          role="status"
          className="fixed right-4 top-20 z-[70] w-[min(24rem,calc(100vw-2rem))] rounded-xl border border-blue-200 bg-white p-4 text-slate-900 shadow-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <strong>{tinBauChon.tieuDe}</strong>
            <button type="button" aria-label="Ẩn thông báo" onClick={() => setTinBauChon(null)}>
              <X size={18} />
            </button>
          </div>
          <p className="mt-2 text-sm wrap-anywhere">{tinBauChon.noiDung}</p>
          {coDich(tinBauChon) && (
            <button
              type="button"
              className={LOP_NUT_PHU + ' mt-3'}
              disabled={dangLuu}
              onClick={async () => {
                const tin = tinBauChon
                if (!tin.daDoc && !(await doc(tin.id))) return
                setTinBauChon(null)
                onMoLienQuan(tin)
              }}
            >
              Mở bầu chọn
            </button>
          )}
        </aside>
      )}
      {mo && (
        <HopThoaiHoSo
          gon
          tieuDe={tieuDe}
          Icon={Bell}
          dangLuu={dangLuu}
          onDong={() => setMo(false)}
          thaoTac={
            <>
              <button
                type="button"
                className={LOP_NUT_PHU}
                disabled={dangLuu || dangTai || !danhSach || !chuaDoc}
                onClick={() => doc()}
              >
                Đánh dấu tất cả đã đọc
              </button>
              <button
                type="button"
                aria-label="Đóng thông báo"
                className={LOP_NUT_PHU}
                disabled={dangLuu}
                onClick={() => setMo(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </>
          }
        >
          <div className="space-y-4 text-sm">
            {loi && (
              <p role="alert" className="text-rose-800 phong-toi:text-phong-do">
                {loi}
              </p>
            )}
            {loiTai && (
              <div
                role="alert"
                className="flex flex-wrap items-center gap-3 text-rose-800 phong-toi:text-phong-do"
              >
                {loiTai}
                <NutBam
                  type="button"
                  kieu="phu"
                  onClick={() => {
                    setLoiTai('')
                    setDangTai(true)
                    setLanTai((lan) => lan + 1)
                  }}
                >
                  Tải lại
                </NutBam>
              </div>
            )}
            {dangXem ? (
              <article className="space-y-3 rounded-xl border border-slate-200 p-4 phong-toi:border-phong-vien">
                <NutBam type="button" kieu="phu" onClick={() => setDangXem(null)}>
                  Về danh sách
                </NutBam>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold wrap-anywhere">{dangXem.tieuDe}</h3>
                  <NhanLoaiThongBao muc={dangXem} />
                </div>
                <time className={LOP_CHU_PHU}>{dinhDangNgayGio(dangXem.ngayTao)}</time>
                <p className="whitespace-pre-wrap wrap-anywhere">{dangXem.noiDung}</p>
                {coDich(dangXem) && (
                  <NutBam
                    type="button"
                    kieu="phu"
                    onClick={() => {
                      setMo(false)
                      onMoLienQuan(dangXem)
                    }}
                  >
                    Mở nội dung liên quan <ChevronRight size={16} aria-hidden="true" />
                  </NutBam>
                )}
              </article>
            ) : (
              <>
                <nav
                  aria-label="Lọc hộp thông báo"
                  className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 phong-toi:border-phong-vien"
                >
                  {NHOM.map(([ma, ten]) => (
                    <button
                      type="button"
                      key={ma}
                      aria-pressed={ma === loc}
                      className={`rounded-lg px-3 py-2 font-semibold ${ma === loc ? 'bg-blue-800 text-white' : 'hover:bg-blue-50 phong-toi:hover:bg-phong-mat-noi'}`}
                      onClick={() => {
                        setLoc(ma)
                        setTrang(0)
                      }}
                    >
                      {ten}{' '}
                      <span
                        className={`ms-1 rounded-full px-2 py-0.5 tabular-nums ${ma === 'chua-doc' ? 'em-unread-count' : 'bg-slate-100 text-slate-800'}`}
                      >
                        {danhSach ? soLuong[ma] : '…'}
                      </span>
                    </button>
                  ))}
                </nav>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="relative min-w-52 flex-1">
                    <span className="sr-only">Tìm kiếm thông báo</span>
                    <Search
                      size={17}
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      type="search"
                      className={LOP_TRUONG + ' pl-10'}
                      placeholder="Tìm kiếm thông báo…"
                      value={tuKhoa}
                      maxLength={150}
                      onChange={(event) => {
                        setTuKhoa(event.target.value)
                        setTrang(0)
                      }}
                    />
                  </label>
                  <select
                    className={LOP_TRUONG + ' w-auto'}
                    aria-label="Sắp xếp thông báo"
                    value={sapXep}
                    onChange={(event) => {
                      setSapXep(event.target.value)
                      setTrang(0)
                    }}
                  >
                    <option value="moi">Mới nhất trước</option>
                    <option value="cu">Cũ nhất trước</option>
                  </select>
                </div>
                {!danhSach && !loiTai && <ChoDuLieu>Đang tải thông báo…</ChoDuLieu>}
                {danhSach && danhSachHienThi.length === 0 && (
                  <p className={LOP_CHU_PHU}>Không có thông báo phù hợp.</p>
                )}
                {danhSach && (
                  <>
                    <ul className="space-y-2">
                      {danhSachHienThi.map((muc) => (
                        <li
                          key={muc.id}
                          className={`grid gap-2 rounded-xl border px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] ${
                            muc.daDoc
                              ? 'border-slate-200 phong-toi:border-phong-vien'
                              : 'border-blue-200 bg-blue-50 phong-toi:border-phong-vien-xanh phong-toi:bg-phong-nhan-xanh'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-start gap-2">
                              {!muc.daDoc && (
                                <span
                                  className="mt-1.5 size-2 shrink-0 rounded-full em-unread-dot"
                                  aria-label="Chưa đọc"
                                  role="img"
                                />
                              )}
                              <div className="flex flex-1 flex-wrap gap-2 items-center">
                                <h3 className="wrap-anywhere font-bold">{muc.tieuDe}</h3>
                                <NhanLoaiThongBao muc={muc} />
                              </div>
                            </div>
                            <p className="mt-1 line-clamp-2 wrap-anywhere">{muc.noiDung}</p>
                            <button
                              type="button"
                              className="mt-1 inline-flex min-h-8 items-center gap-1 font-semibold text-blue-800 hover:underline phong-toi:text-phong-xanh"
                              disabled={dangLuu || (dangTai && !muc.daDoc)}
                              onClick={() => xem(muc)}
                            >
                              Xem chi tiết
                              <ChevronRight size={15} aria-hidden="true" />
                            </button>
                          </div>
                          <time className={LOP_CHU_PHU + ' whitespace-nowrap tabular-nums'}>
                            {dinhDangNgayGio(muc.ngayTao)}
                          </time>
                        </li>
                      ))}
                    </ul>
                    <PhanTrangThongBao
                      tong={ketQua.length}
                      trang={trangHienTai}
                      coTrang={coTrang}
                      onTrang={setTrang}
                      onCoTrang={(muc) => {
                        setCoTrang(muc)
                        setTrang(0)
                      }}
                    />
                  </>
                )}
              </>
            )}
          </div>
        </HopThoaiHoSo>
      )}
    </>
  )
}
