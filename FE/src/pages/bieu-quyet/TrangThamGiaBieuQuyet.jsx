import NutBam from '../../components/giao-dien/NutBam.jsx'
import Vote from 'lucide-react/dist/esm/icons/vote.mjs'
import { useEffect, useState } from 'react'
import { LocHoSo, NhanHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import {
  khopTuKhoa,
  LOP_CHU_PHU,
  LOP_NOI,
  LOP_NUT_CHINH,
  LOP_NUT_PHU,
  LOP_THE,
  LOP_TRUONG,
} from '../../components/giaoDienPhongHop.js'
import ThePhienBieuQuyet from '../../components/ThePhienBieuQuyet.jsx'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import FormBoPhieu from '../../components/FormBoPhieu.jsx'
import { khopKhoangNgay, soPhutGiuaHaiMoc } from '../../utils/thoiGianCuocHop.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import {
  layChiTietBieuQuyet,
  layDanhSachBieuQuyetDaDongCuaToi,
  layDanhSachBieuQuyetThamDu,
} from '../../api/bieuQuyetApi.js'
import KetQuaBieuQuyetThamDu from './KetQuaBieuQuyetThamDu.jsx'

const LOC_PHIEN = [
  ['', 'Tất cả', 'xanh'],
  ['CAN_BO_PHIEU', 'Cần bỏ phiếu', 'vang'],
  ['DANG_MO', 'Đang mở', 'vang'],
  ['DA_DONG', 'Đã đóng', 'luc'],
]
const canBoPhieu = (muc) => muc.trangThai === 'DANG_MO' && muc.daBoPhieu === false
const daXacMinhPhieu = (muc) => typeof muc.daBoPhieu === 'boolean'
const khopLocPhien = (muc, loc) =>
  !loc || (loc === 'CAN_BO_PHIEU' ? canBoPhieu(muc) : muc.trangThai === loc)
const MAU_THE = {
  xanh: 'border-blue-200 bg-blue-50 text-blue-950 phong-toi:border-phong-vien-xanh phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh',
  vang: 'border-amber-200 bg-amber-50 text-amber-950 phong-toi:border-phong-vien-vang phong-toi:bg-phong-nhan-vang phong-toi:text-phong-vang',
  luc: 'border-emerald-200 bg-emerald-50 text-emerald-950 phong-toi:border-phong-vien phong-toi:bg-phong-nhan-luc phong-toi:text-phong-luc',
}

function DongHo({ ketThuc, onHetHan }) {
  const [moc, setMoc] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setMoc(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const conLai = Math.max(0, Math.ceil((Date.parse(ketThuc) - moc) / 1000))
  useEffect(() => {
    if (conLai === 0) onHetHan()
  }, [conLai, onHetHan])
  if (!Number.isFinite(conLai)) return null
  const phut = String(Math.floor(conLai / 60)).padStart(2, '0')
  const giay = String(conLai % 60).padStart(2, '0')
  return (
    <p className="my-2 text-3xl font-bold tabular-nums text-blue-950 phong-toi:text-phong-xanh">
      {phut}:{giay}
    </p>
  )
}

function PhieuDangMo({ token, muc, onDaGui }) {
  const [chiTiet, setChiTiet] = useState(null)
  const [loi, setLoi] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [hetHan, setHetHan] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    layChiTietBieuQuyet(muc.cuocHopId, muc.bieuQuyetId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setChiTiet(duLieu)
          setLoi('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [muc.cuocHopId, muc.bieuQuyetId, token, lanTai])

  const luaChon = chiTiet?.luaChon ?? chiTiet?.danhSachLuaChon
  const daBoPhieu = muc.daBoPhieu
  const tongCuTri = muc.soCuTri > 0 ? muc.soCuTri : null
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(14rem,1fr)]">
      <section aria-label="Phiếu biểu quyết" className="min-w-0 space-y-2">
        <h5 className="font-bold">Phiếu biểu quyết</h5>
        {daBoPhieu && !muc.choPhepSuaPhieu ? (
          <p role="status">
            <NhanHoSo mau="luc">Phiếu của bạn: Đã gửi</NhanHoSo>
          </p>
        ) : hetHan ? (
          <p role="status">Đã hết thời gian nhận phiếu.</p>
        ) : loi ? (
          <div role="alert" className="space-y-2 text-sm text-rose-800 phong-toi:text-phong-do">
            <p>{loi}</p>
            <NutBam type="button" kieu="phu" onClick={() => setLanTai((lan) => lan + 1)}>
              Tải lại phương án
            </NutBam>
          </div>
        ) : chiTiet ? (
          luaChon?.length > 0 ? (
            <FormBoPhieu
              cuocHopId={muc.cuocHopId}
              chiTiet={chiTiet}
              luaChon={luaChon}
              token={token}
              hienTieuDe={false}
              onDaGui={onDaGui}
              suaPhieu={daBoPhieu}
            />
          ) : (
            <p role="alert">Không tải được các phương án bỏ phiếu.</p>
          )
        ) : (
          <p role="status">Đang tải phương án…</p>
        )}
      </section>
      <aside className={LOP_NOI + ' self-start'}>
        <h5 className="font-bold">Tiến độ biểu quyết</h5>
        <p className={LOP_CHU_PHU + ' mt-2'}>Thời gian còn lại</p>
        <DongHo ketThuc={muc.thoiGianKetThuc} onHetHan={() => setHetHan(true)} />
        {muc.soPhieuDaGui != null && (
          <>
            <p className="mt-2 font-semibold tabular-nums">
              Toàn phiên: {muc.soPhieuDaGui}
              {tongCuTri ? `/${tongCuTri}` : ''} cử tri đã gửi phiếu
            </p>
            {tongCuTri && (
              <progress
                aria-label="Tiến độ gửi phiếu"
                value={muc.soPhieuDaGui}
                max={tongCuTri}
                className="w-full accent-blue-700"
              />
            )}
          </>
        )}
        <p className={LOP_CHU_PHU + ' mt-2'}>Kết quả từng phương án hiển thị sau khi phiên đóng.</p>
      </aside>
    </div>
  )
}

function ChiTietPhienDaDong({ token, muc }) {
  const [chiTiet, setChiTiet] = useState(null)
  const [loi, setLoi] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    layChiTietBieuQuyet(muc.cuocHopId, muc.bieuQuyetId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) setChiTiet(duLieu)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [muc.cuocHopId, muc.bieuQuyetId, token])

  return (
    <div className={LOP_NOI + ' space-y-2 text-sm'}>
      <h5 className="font-bold">Nội dung phiên</h5>
      {loi ? (
        <p role="alert">{loi}</p>
      ) : !chiTiet ? (
        <p role="status">Đang tải nội dung…</p>
      ) : (
        <>
          <p className="whitespace-pre-wrap wrap-anywhere">
            {chiTiet.noiDung || 'Phiên này không có nội dung bổ sung.'}
          </p>
          <NhanHoSo mau="xanh">
            {chiTiet.cheDoBieuQuyet === 'AN_DANH' ? 'Ẩn danh' : 'Công khai'}
          </NhanHoSo>
        </>
      )}
    </div>
  )
}

// Reset personal ballot state when the authenticated session or meeting changes,
// not when switching tabs inside the same meeting.
export default function BieuQuyetThamDu(props) {
  const { token, cuocHopId, nghiQuyetId, chiPhienDangMo } = props
  const [scope, setScope] = useState(() => ({
    token,
    cuocHopId,
    nghiQuyetId,
    chiPhienDangMo,
    version: 0,
  }))
  if (
    scope.token !== token ||
    scope.cuocHopId !== cuocHopId ||
    scope.nghiQuyetId !== nghiQuyetId ||
    scope.chiPhienDangMo !== chiPhienDangMo
  ) {
    setScope({ token, cuocHopId, nghiQuyetId, chiPhienDangMo, version: scope.version + 1 })
    return null
  }
  return <DanhSachPhieuCaNhan key={scope.version} {...props} />
}

function DanhSachPhieuCaNhan({
  token,
  cuocHopId,
  nghiQuyetId,
  chiPhienDangMo = false,
  hienKhiTrong = false,
}) {
  const phien = useDongBoDuLieu()
  const [duLieu, setDuLieu] = useState({})
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  const [sapXep, setSapXep] = useState('moi')
  const [lanTai, setLanTai] = useState(0)
  const [phienDangXem, setPhienDangXem] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    const apis = [
      ['DANG_MO', layDanhSachBieuQuyetThamDu],
      ...(chiPhienDangMo ? [] : [['DA_DONG', layDanhSachBieuQuyetDaDongCuaToi]]),
    ]
    for (const [trangThai, api] of apis) {
      api(token, controller.signal, cuocHopId)
        .then((ds) => {
          if (!controller.signal.aborted) setDuLieu((cu) => ({ ...cu, [trangThai]: { ds } }))
        })
        .catch((error) => {
          if (!controller.signal.aborted)
            setDuLieu((cu) => ({ ...cu, [trangThai]: { loi: error.message } }))
        })
    }
    return () => controller.abort()
  }, [token, cuocHopId, phien, lanTai, chiPhienDangMo])

  function daGuiPhieu(id) {
    setDuLieu((cu) => ({
      ...cu,
      DANG_MO: {
        ds: (cu.DANG_MO?.ds ?? []).map((muc) =>
          muc.bieuQuyetId === id ? { ...muc, daBoPhieu: true } : muc,
        ),
      },
    }))
  }
  const canLoc = (id) =>
    (duLieu[id]?.ds ?? [])
      .filter(
        (phien) =>
          (cuocHopId == null || phien.cuocHopId === cuocHopId) &&
          (nghiQuyetId == null || phien.nghiQuyetId === nghiQuyetId),
      )
      .map((phien) => ({ ...phien, trangThai: id }))
  // Hai API có thể trả cùng phiên khi trạng thái vừa chuyển sang đã đóng.
  const duyNhat = (ds) => [...new Map(ds.map((m) => [m.bieuQuyetId, m])).values()]
  const dong = chiPhienDangMo ? [] : duyNhat(canLoc('DA_DONG'))
  const idDaDong = new Set(dong.map((m) => m.bieuQuyetId))
  const mo = duyNhat(canLoc('DANG_MO')).filter((m) => !idDaDong.has(m.bieuQuyetId))
  const danhSach = [...mo, ...dong]
  const locNen = danhSach.filter(
    (muc) =>
      khopTuKhoa(
        [muc.tieuDeBieuQuyet ?? muc.tieuDe, muc.tieuDeCuocHop].filter(Boolean).join(' '),
        tuKhoa,
      ) && khopKhoangNgay(muc.thoiGianBatDau, khoangNgay),
  )
  const daLoc = locNen
    .filter((muc) => khopLocPhien(muc, boLoc))
    .sort(
      (a, b) =>
        Number(canBoPhieu(b)) - Number(canBoPhieu(a)) ||
        (sapXep === 'cu' ? 1 : -1) *
          (Date.parse(a.thoiGianBatDau) - Date.parse(b.thoiGianBatDau) ||
            a.bieuQuyetId - b.bieuQuyetId),
    )
  const loi = [duLieu.DANG_MO?.loi, !chiPhienDangMo && duLieu.DA_DONG?.loi].filter(Boolean)
  const dangTai = !duLieu.DANG_MO || (!chiPhienDangMo && !duLieu.DA_DONG)
  if (chiPhienDangMo && !hienKhiTrong && !loi.length && !mo.length) return null

  return (
    <section className={LOP_THE + ' space-y-4'} aria-label="Biểu quyết và kết quả">
      <TieuDeHoSo Icon={Vote} cap={cuocHopId ? 'h3' : 'h2'}>
        {chiPhienDangMo ? 'Phiếu biểu quyết của bạn' : 'Biểu quyết và kết quả'}
      </TieuDeHoSo>
      {!chiPhienDangMo && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['', 'Tổng số phiên', dangTai || loi.length ? null : danhSach.length, 'xanh'],
              [
                'CAN_BO_PHIEU',
                'Cần bỏ phiếu',
                duLieu.DANG_MO?.ds ? mo.filter(canBoPhieu).length : null,
                'vang',
              ],
              ['DANG_MO', 'Đang mở', duLieu.DANG_MO?.ds ? mo.length : null, 'vang'],
              ['DA_DONG', 'Đã đóng', duLieu.DA_DONG?.ds ? dong.length : null, 'luc'],
            ].map(([ma, ten, so, mau]) => (
              <button
                type="button"
                key={ten}
                aria-pressed={boLoc === ma}
                onClick={() => setBoLoc(ma)}
                className={`rounded-xl border p-3 text-left aria-pressed:ring-2 aria-pressed:ring-blue-500 ${MAU_THE[mau]}`}
              >
                <span className="block text-sm font-semibold">{ten}</span>
                <strong className="block text-2xl tabular-nums">{so ?? '—'}</strong>
              </button>
            ))}
          </div>
          <LocHoSo
            tuKhoa={tuKhoa}
            onTuKhoa={setTuKhoa}
            nhanTim="Tìm phiên hoặc cuộc họp"
            boLoc={boLoc}
            onBoLoc={setBoLoc}
            cacMuc={LOC_PHIEN.map(([ma, ten]) => [
              ma,
              ten,
              locNen.filter((muc) => khopLocPhien(muc, ma)).length,
            ])}
            khoangNgay={khoangNgay}
            onKhoangNgay={setKhoangNgay}
            tenKhoangNgay="Ngày mở biểu quyết"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold">Danh sách phiên biểu quyết ({daLoc.length})</h3>
            <select
              className={LOP_TRUONG + ' w-auto'}
              aria-label="Sắp xếp phiên biểu quyết"
              value={sapXep}
              onChange={(event) => setSapXep(event.target.value)}
            >
              <option value="moi">Mới nhất trước (ưu tiên chưa bỏ phiếu)</option>
              <option value="cu">Cũ nhất trước (ưu tiên chưa bỏ phiếu)</option>
            </select>
          </div>
        </>
      )}
      {loi.length > 0 && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 text-sm text-rose-800 phong-toi:text-phong-do"
        >
          {[...new Set(loi)].join(' ')}
          <NutBam type="button" kieu="phu" onClick={() => setLanTai((lan) => lan + 1)}>
            Tải lại
          </NutBam>
        </div>
      )}
      {dangTai && <p role="status">Đang tải biểu quyết…</p>}
      {!dangTai && !loi.length && !daLoc.length && (
        <p className={LOP_CHU_PHU}>
          {chiPhienDangMo
            ? 'Bạn không có phiên đang mở mà mình được quyền bỏ phiếu.'
            : 'Không có phiên biểu quyết phù hợp.'}
        </p>
      )}
      <PhanTrangCuocHop key={JSON.stringify([boLoc, tuKhoa, khoangNgay, sapXep])} danhSach={daLoc}>
        {(trang) => (
          <div className="space-y-3">
            {trang.map((muc) => {
              const dangMo = muc.trangThai === 'DANG_MO'
              const dangXem = phienDangXem === muc.bieuQuyetId
              const thoiLuong = soPhutGiuaHaiMoc(muc.thoiGianBatDau, muc.thoiGianKetThuc)
              return (
                <ThePhienBieuQuyet
                  key={muc.bieuQuyetId}
                  muc={muc}
                  hienDongHo={!dangXem || !daXacMinhPhieu(muc)}
                  benPhai={
                    !dangMo && (
                      <KetQuaBieuQuyetThamDu
                        token={token}
                        cuocHopId={muc.cuocHopId}
                        bieuQuyetId={muc.bieuQuyetId}
                      />
                    )
                  }
                >
                  {!cuocHopId && muc.tieuDeCuocHop && (
                    <p className={LOP_CHU_PHU}>{muc.tieuDeCuocHop}</p>
                  )}
                  {dangMo && !dangXem && muc.soPhieuDaGui != null && muc.soCuTri > 0 && (
                    <div className="flex items-center gap-3 text-sm">
                      <progress
                        aria-label="Tiến độ biểu quyết"
                        value={muc.soPhieuDaGui}
                        max={muc.soCuTri}
                        className="h-2 flex-1 accent-teal-600"
                      />
                      <strong>
                        Toàn phiên: {muc.soPhieuDaGui}/{muc.soCuTri} cử tri đã gửi phiếu
                      </strong>
                    </div>
                  )}
                  {thoiLuong > 0 && <p className={LOP_CHU_PHU}>Thời lượng {thoiLuong} phút</p>}
                  {dangMo && (
                    <>
                      {!daXacMinhPhieu(muc) ? (
                        <p
                          role="alert"
                          className="text-sm text-amber-800 phong-toi:text-phong-vang"
                        >
                          Chưa xác minh được phiếu cá nhân. Hãy tải lại hoặc liên hệ quản trị nếu
                          lỗi tiếp diễn.
                        </p>
                      ) : muc.daBoPhieu === true && !muc.choPhepSuaPhieu ? (
                        <NhanHoSo mau="luc">Phiếu của bạn: Đã gửi</NhanHoSo>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <NhanHoSo mau={muc.daBoPhieu ? 'luc' : 'vang'}>
                            {muc.daBoPhieu ? 'Phiếu của bạn: Đã gửi' : 'Phiếu của bạn: Chưa gửi'}
                          </NhanHoSo>
                          <button
                            type="button"
                            className={dangXem ? LOP_NUT_PHU : LOP_NUT_CHINH}
                            aria-expanded={dangXem}
                            onClick={() => setPhienDangXem(dangXem ? null : muc.bieuQuyetId)}
                          >
                            {dangXem
                              ? 'Đóng phiếu'
                              : muc.daBoPhieu
                                ? 'Sửa phiếu đã gửi'
                                : 'Bỏ phiếu'}
                          </button>
                        </div>
                      )}
                      {dangXem && daXacMinhPhieu(muc) && (
                        <PhieuDangMo
                          token={token}
                          muc={muc}
                          onDaGui={() => daGuiPhieu(muc.bieuQuyetId)}
                        />
                      )}
                    </>
                  )}
                  {!dangMo && (
                    <>
                      {muc.daBoPhieu == null && (
                        <p className={LOP_CHU_PHU}>
                          Chưa thể xác minh trạng thái phiếu ẩn danh cá nhân.
                        </p>
                      )}
                      <NutBam
                        type="button"
                        kieu="phu"
                        aria-expanded={dangXem}
                        onClick={() => setPhienDangXem(dangXem ? null : muc.bieuQuyetId)}
                      >
                        {dangXem ? 'Ẩn chi tiết' : 'Xem chi tiết'}
                      </NutBam>
                      {dangXem && <ChiTietPhienDaDong token={token} muc={muc} />}
                    </>
                  )}
                </ThePhienBieuQuyet>
              )
            })}
          </div>
        )}
      </PhanTrangCuocHop>
    </section>
  )
}
