import { URL_HOP_THU, NHOM } from './hopThu.js'
import { NhanLoaiThongBao } from './NhanLoaiThongBao.jsx'
import { nhomThongBao } from './hopThu.js'
import { useTaiThongBao } from './useTaiThongBao.js'
import { DanhSachThongBao } from './DanhSachThongBao.jsx'
import NutBam from './giao-dien/NutBam.jsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import Bell from 'lucide-react/dist/esm/icons/bell.mjs'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.mjs'
import X from 'lucide-react/dist/esm/icons/x.mjs'
import apiClient from '../api/apiClient.js'
import { useDongBoDuLieu } from '../services/useDongBoDuLieu.js'
import { dinhDangNgayGio } from '../utils/thoiGianCuocHop.js'
import { HopThoaiHoSo } from './GiaoDienPhongHop.jsx'
import { khopTuKhoa, LOP_CHU_PHU, LOP_NUT_PHU } from './giaoDienPhongHop.js'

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

  const [loi, setLoi] = useState('')
  const [dangLuu, setDangLuu] = useState(false)
  const [dangXem, setDangXem] = useState(null)

  const tieuDe = nhomId == null ? 'Thông báo' : 'Thông báo nhóm'
  const danhSach = hopThu?.token === token && hopThu.nhomId === nhomId ? hopThu.danhSach : null

  const { tinBauChon, setTinBauChon, loiTai, setLoiTai, setLanTai, dangTai, setDangTai } =
    useTaiThongBao({
      mo,
      token,
      nhomId,
      setSoChuaDoc,
      mocThongBao,
      hienThongBaoBauChon,
      phien,
      dangLuu,
      setHopThu,
    })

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
              <DanhSachThongBao
                loc={loc}
                setLoc={setLoc}
                setTrang={setTrang}
                danhSach={danhSach}
                soLuong={soLuong}
                tuKhoa={tuKhoa}
                setTuKhoa={setTuKhoa}
                sapXep={sapXep}
                setSapXep={setSapXep}
                loiTai={loiTai}
                danhSachHienThi={danhSachHienThi}
                dangLuu={dangLuu}
                dangTai={dangTai}
                xem={xem}
                ketQua={ketQua}
                trangHienTai={trangHienTai}
                coTrang={coTrang}
                setCoTrang={setCoTrang}
              />
            )}
          </div>
        </HopThoaiHoSo>
      )}
    </>
  )
}
