import '../thu-ky/GhiChuCuocHop.css'
import { TieuDeSoThuKy } from './TieuDeSoThuKy.jsx'
import { CongCuSoThuKy } from './CongCuSoThuKy.jsx'
import { BieuMauGhiChu } from './BieuMauGhiChu.jsx'
import { khoaNhap, docNhap, luuNhap } from '../../features/ghi-chu/nhapSoTay.js'
import AiHoSoPanel from '../../features/ghi-chu/AiHoSoPanel.jsx'
import { useEffect, useRef, useState } from 'react'
import { buttons, field } from '../../features/ghi-chu/styles.js'
import { useGhiChuCuocHop } from '../../features/ghi-chu/useGhiChuCuocHop.js'
import { dsChuDe, dsNguoiHop, phanBienBan, phimGhi, taoDuLieuGhiNhan } from '../../features/ghi-chu/soTay.js'
import ThanhChuDe from '../../features/ghi-chu/ThanhChuDe.jsx'
import NhatKyGhiChu from '../../features/ghi-chu/NhatKyGhiChu.jsx'
import CongCuGhiChu from '../../features/ghi-chu/CongCuGhiChu.jsx'
import XemTruocBienBan from '../../features/ghi-chu/XemTruocBienBan.jsx'
import ThongTinPhienHop from '../../features/ghi-chu/ThongTinPhienHop.jsx'

export default function GhiChuCuocHop({
  nguoiDungId,
  cuocHopId,
  token,
  kichHoat,
  thanhVien,
  hop,
  onMoMuc,
  mucDuocMo = [],
  congCu = {},
  onTrangThaiNhap,
}) {
  const { danhSach, loiTai, loiLuu, thongBao, banXoa, dangXuLy, luu, yeuCauXoa, hoanTac, taiLai } =
    useGhiChuCuocHop(cuocHopId, token, kichHoat)
  const keyNhap = khoaNhap(nguoiDungId, cuocHopId)
  const [nhap] = useState(() => docNhap(keyNhap))
  const [nguoi, setNguoi] = useState(nhap?.nguoi ?? '')
  const [chuDe, setChuDe] = useState(nhap?.chuDe ?? '')
  const [noiDung, setNoiDung] = useState(nhap?.noiDung ?? '')
  const [nguonAi, setNguonAi] = useState(nhap?.nguonAi ?? [])
  const [chot, setChot] = useState(nhap?.chot === true)
  const [loiNhap, setLoiNhap] = useState(false)
  const [dangSuaNhatKy, setDangSuaNhatKy] = useState(false)
  useEffect(() => {
    onTrangThaiNhap?.(!!noiDung.trim() || dangXuLy || dangSuaNhatKy || !!banXoa)
  }, [onTrangThaiNhap, noiDung, dangXuLy, dangSuaNhatKy, banXoa])
  useEffect(() => {
    const loi = !luuNhap(keyNhap, { nguoi, chuDe, noiDung, nguonAi, chot })
    if (loi !== loiNhap) setLoiNhap(loi)
  }, [keyNhap, nguoi, chuDe, noiDung, nguonAi, chot, loiNhap])
  const [mucCongCu, setMucCongCu] = useState('')
  const [tapTrung, setTapTrung] = useState(false)
  const [anThanhVien, setAnThanhVien] = useState(true)
  const [toi, setToi] = useState(false)
  const [cuonLan, setCuonLan] = useState(0)
  const [troGiup, setTroGiup] = useState(false)
  const oNhap = useRef(null)
  const khung = useRef(null)
  const nhatKy = useRef(null)
  const dangGui = useRef(false)
  const ds = dsNguoiHop(thanhVien)
  const chuTri = ds.find((n) => n.vaiTroTaiCuocHop === 'CHU_TRI')?.hoTen || hop?.tenChuTri || ''
  const nguoiDangGhi = chot ? chuTri : nguoi
  const cacChuDe = dsChuDe(hop?.noiDungDuKien, danhSach)
  const dangTapTrung = kichHoat && tapTrung
  const congCuDuocMo = ['bieu-quyet', 'bau-chon'].filter(
    (muc) => mucDuocMo.includes(muc) && congCu[muc],
  )
  const coNghiQuyet = mucDuocMo.includes('nghi-quyet') && !!congCu['nghi-quyet']
  const cacCongCu = [
    'thong-tin',
    ...congCuDuocMo,
    ...(coNghiQuyet ? ['nghi-quyet'] : []),
    'bien-ban',
    'ai',
  ]
  const congCuHienTai = kichHoat && cacCongCu.includes(mucCongCu) ? mucCongCu : null
  const xemTruoc = congCuHienTai === 'bien-ban'
  const moBieuQuyet = congCuDuocMo.includes(congCuHienTai)
  const daTai = danhSach !== null
  const sanSang = daTai && !dangXuLy
  const focusNhap = () => oNhap.current?.focus({ preventScroll: true })

  useEffect(() => {
    if (kichHoat && daTai) focusNhap()
  }, [kichHoat, daTai])
  useEffect(() => {
    if (!kichHoat) {
      setTapTrung(false)
      hoanTac()
    }
  }, [kichHoat, hoanTac]) // Không hủy nội dung đang gõ khi chuyển mục phòng họp.
  useEffect(() => {
    if (!dangTapTrung) return
    const cu = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = cu
    }
  }, [dangTapTrung])

  function chenTuAi(text, source, ten) {
    const next = [noiDung, text].filter(Boolean).join('\n\n')
    if (next.length > 4000 || !source || nguonAi.length >= 20) return false
    if (ten) setNguoi(ten)
    setNguonAi((old) => [...old, source])
    setNoiDung(next)
    setChot(false)
    return true
  }

  function doiNguoi(ten) {
    setNguoi(ten)
    focusNhap()
  }
  function doiChot(giaTri = !chot) {
    setChot(giaTri)
    focusNhap()
  }
  async function ghi(e) {
    e?.preventDefault()
    if (!sanSang || !kichHoat || dangGui.current || !noiDung.trim()) return
    dangGui.current = true
    const duLieu = { ...taoDuLieuGhiNhan(chuDe, nguoiDangGhi, noiDung, chot), nguonAi }
    try {
      if (await luu(null, duLieu)) {
        luuNhap(keyNhap, { noiDung: '' })
        setChuDe(duLieu.chuDe)
        setNoiDung('')
        setNguonAi([])
        setChot(false)
        setCuonLan((n) => n + 1)
      }
    } finally {
      dangGui.current = false
      requestAnimationFrame(focusNhap)
    }
  }

  function phimTat(e) {
    if (
      e.defaultPrevented ||
      e.nativeEvent?.isComposing ||
      e.keyCode === 229 ||
      e.target.closest?.('dialog')
    )
      return
    if (e.key === 'Escape') {
      if (congCuHienTai) {
        setMucCongCu('')
        focusNhap()
      } else if (tapTrung) {
        setTapTrung(false)
        focusNhap()
      }
      return
    }
    if (tapTrung && e.key === 'Tab') {
      const dsNut = [
        ...(khung.current?.querySelectorAll(
          'button:not(:disabled),textarea:not(:disabled),input:not(:disabled),select:not(:disabled),a[href]',
        ) ?? []),
      ].filter((el) => el.getClientRects().length > 0)
      if (dsNut.length && e.shiftKey && document.activeElement === dsNut[0]) {
        e.preventDefault()
        dsNut.at(-1).focus()
      }
      if (dsNut.length && !e.shiftKey && document.activeElement === dsNut.at(-1)) {
        e.preventDefault()
        dsNut[0].focus()
      }
    }
    if (!sanSang || e.target !== oNhap.current) return
    if (phimGhi(e)) {
      e.preventDefault()
      if (!e.repeat) ghi()
      return
    }
    if (
      e.altKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      /^[1-9]$/.test(e.key) &&
      ds[Number(e.key) - 1] &&
      !chot
    ) {
      e.preventDefault()
      doiNguoi(ds[Number(e.key) - 1].hoTen)
    }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
      e.preventDefault()
      doiChot()
    }
  }

  return (
    <div
      ref={khung}
      onKeyDown={phimTat}
      role={dangTapTrung ? 'dialog' : undefined}
      aria-modal={dangTapTrung || undefined}
      aria-label="Sổ tay thư ký"
      className={
        (toi ? 'khong-gian-toi ' : '') +
        (dangTapTrung
          ? 'fixed inset-0 z-[100] p-2 sm:p-4 bg-slate-100 phong-toi:bg-phong-nen '
          : '') +
        'so-tay-phang text-slate-900 phong-toi:text-phong-chu'
      }
    >
      <section
        className={
          'so-tay-shell mx-auto flex min-w-0 flex-col overflow-hidden border border-slate-200 bg-white phong-toi:border-phong-vien phong-toi:bg-phong-mat ' +
          (dangTapTrung
            ? 'so-tay-tap-trung h-full max-w-none overflow-y-auto'
            : 'min-h-[36rem] max-w-none')
        }
      >
        <TieuDeSoThuKy
          hop={hop}
          danhSach={danhSach}
          anThanhVien={anThanhVien}
          setAnThanhVien={setAnThanhVien}
          congCuHienTai={congCuHienTai}
          setMucCongCu={setMucCongCu}
          xemTruoc={xemTruoc}
          congCuDuocMo={congCuDuocMo}
          moBieuQuyet={moBieuQuyet}
          tapTrung={tapTrung}
          setTapTrung={setTapTrung}
          focusNhap={focusNhap}
          toi={toi}
          setToi={setToi}
        />
        <div
          className={
            'so-tay-khong-gian flex-1 min-h-0 ' + (anThanhVien ? 'so-tay-an-thanh-vien' : '')
          }
        >
          <CongCuSoThuKy
            ds={ds}
            sanSang={sanSang}
            chot={chot}
            nguoiDangGhi={nguoiDangGhi}
            doiNguoi={doiNguoi}
            focusNhap={focusNhap}
            congCuHienTai={congCuHienTai}
            setMucCongCu={setMucCongCu}
            xemTruoc={xemTruoc}
            nhatKy={nhatKy}
            danhSach={danhSach}
            onMoMuc={onMoMuc}
            mucDuocMo={mucDuocMo}
            setTapTrung={setTapTrung}
            congCuDuocMo={congCuDuocMo}
            coNghiQuyet={coNghiQuyet}
          />
          <div className={'so-tay-luoi min-h-0 flex-1 ' + (congCuHienTai ? 'so-tay-hai-cot' : '')}>
            <div className="so-tay-dau-vao flex min-w-0 min-h-0 flex-col border border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat">
              <div className="shrink-0 px-3 pt-3 pb-2 sm:px-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold text-sm">Ghi chú trực tiếp</h4>
                  <span className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                    {danhSach?.length ?? '—'} đã lưu
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                  Enter để ghi · Shift + Enter xuống dòng
                </p>
              </div>
              <ThanhChuDe
                key={cuonLan}
                chuDe={chuDe}
                cacChuDe={cacChuDe}
                cacPhan={phanBienBan(danhSach ?? [])}
                onChange={setChuDe}
                onDaChon={focusNhap}
                disabled={!sanSang}
              />
              <details className="mx-3 my-2 rounded border border-slate-200 p-2 text-xs">
                <summary className="cursor-pointer font-semibold">
                  Ghi nhận nội dung phát sinh ngoài kế hoạch
                </summary>
                <p className="my-2 text-slate-500">
                  Chỉ ghi nhận khi chủ trì đồng ý; nội dung này được lưu vào sổ và dự thảo biên bản,
                  không sửa nội dung kế hoạch đã duyệt.
                </p>
                <form
                  className="flex flex-wrap gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const ten = new FormData(e.currentTarget).get('phatSinh')?.trim()
                    if (!ten) return
                    setChuDe('Phát sinh: ' + ten)
                    e.currentTarget.reset()
                    focusNhap()
                  }}
                >
                  <input
                    name="phatSinh"
                    aria-label="Tên nội dung phát sinh"
                    maxLength={245}
                    required
                    disabled={!sanSang}
                    placeholder="Tên nội dung phát sinh"
                    className={field + ' flex-1'}
                  />
                  <button type="submit" disabled={!sanSang} className={buttons.secondary}>
                    Chọn để ghi nhận
                  </button>
                </form>
                {chuDe.startsWith('Phát sinh: ') && (
                  <p className="mt-2 font-semibold text-amber-700">Đang ghi: {chuDe}</p>
                )}
              </details>

              {loiTai && (
                <p role="alert" className="px-3 pt-2 text-sm text-rose-700 phong-toi:text-phong-do">
                  {loiTai}
                </p>
              )}
              {!loiTai && danhSach === null && (
                <p role="status" className="p-3 text-sm">
                  Đang tải ghi chú…
                </p>
              )}

              <BieuMauGhiChu
                ghi={ghi}
                chot={chot}
                sanSang={sanSang}
                doiChot={doiChot}
                troGiup={troGiup}
                setTroGiup={setTroGiup}
                ds={ds}
                nguoiDangGhi={nguoiDangGhi}
                doiNguoi={doiNguoi}
                oNhap={oNhap}
                noiDung={noiDung}
                setNoiDung={setNoiDung}
                setNguonAi={setNguonAi}
                setMucCongCu={setMucCongCu}
                dangXuLy={dangXuLy}
                loiNhap={loiNhap}
                nhap={nhap}
                setChot={setChot}
                focusNhap={focusNhap}
                nguonAi={nguonAi}
                loiLuu={loiLuu}
                banXoa={banXoa}
                hoanTac={hoanTac}
                thongBao={thongBao}
              />
              <div
                ref={nhatKy}
                className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 phong-toi:border-phong-vien px-3 py-3 sm:px-4"
              >
                <h4 className="text-sm font-semibold">Nhật ký ghi chú</h4>
                <span className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                  {danhSach?.length ?? '—'} mục
                </span>
              </div>
              <NhatKyGhiChu
                danhSach={danhSach}
                kichHoat={kichHoat}
                dangXuLy={dangXuLy}
                banXoa={banXoa}
                onTrangThaiSua={setDangSuaNhatKy}
                onSua={luu}
                onXoa={yeuCauXoa}
                onHoanTac={hoanTac}
                cuonLan={cuonLan}
                thanhVien={ds}
                onTaiLai={taiLai}
              />
            </div>
            {congCuHienTai && (
              <CongCuGhiChu
                muc={congCuHienTai}
                mucDuocMo={cacCongCu}
                onChon={setMucCongCu}
                onDong={() => {
                  setMucCongCu('')
                  focusNhap()
                }}
                congCu={{
                  ...congCu,
                  ai: (
                    <AiHoSoPanel
                      key={cuocHopId}
                      cuocHopId={cuocHopId}
                      token={token}
                      hop={hop}
                      thanhVien={ds}
                      onChenGhiChu={sanSang ? chenTuAi : undefined}
                    />
                  ),
                  'thong-tin': (
                    <ThongTinPhienHop
                      hop={hop}
                      thanhVien={thanhVien}
                      onChonChuDe={(t) => {
                        setChuDe(t)
                        focusNhap()
                      }}
                    />
                  ),
                }}
                onMoTrang={
                  onMoMuc &&
                  ((muc) => {
                    setTapTrung(false)
                    onMoMuc(muc)
                  })
                }
                duThao={
                  <XemTruocBienBan
                    cuocHopId={cuocHopId}
                    token={token}
                    danhSach={danhSach}
                    hop={hop}
                    thanhVien={thanhVien}
                    trongCongCu
                    onDong={() => {
                      setMucCongCu('')
                      focusNhap()
                    }}
                    mucDuocMo={congCuDuocMo}
                    onMoMuc={setMucCongCu}
                  />
                }
              />
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
