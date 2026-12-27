import NutBam from '../../components/giao-dien/NutBam.jsx'
import Vote from 'lucide-react/dist/esm/icons/vote.mjs'
import { LocHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import {
  khopTuKhoa,
  LOP_CHU_PHU,
  LOP_THE,
  LOP_NOI,
  LOP_NUT_CHINH,
  LOP_NUT_PHU,
  LOP_NUT_XOA,
} from '../../components/giaoDienPhongHop.js'
import BangKetQuaBieuQuyet from '../../components/BangKetQuaBieuQuyet.jsx'
import ThePhienBieuQuyet from '../../components/ThePhienBieuQuyet.jsx'
import { TRANG_THAI_BIEU_QUYET } from '../../components/trangThaiBieuQuyet.js'
import { khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import {
  dongBieuQuyet,
  layLichSuBieuQuyetLai,
  taoBieuQuyetLai,
  layDanhSachBieuQuyetCuaChuTri,
  layKetQuaBieuQuyet,
  moBieuQuyet,
  xoaBieuQuyet,
} from '../../api/bieuQuyetApi.js'

const BO_LOC = [['', 'Tất cả'], ...Object.entries(TRANG_THAI_BIEU_QUYET)]

export default function DanhSachBieuQuyetChuTri({
  cuocHopId,
  token,
  dangDienRa,
  lanTao,
  nghiQuyetId,
  onSua,
  phienCanMo,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [loi, setLoi] = useState('')
  const [idDangMo, setIdDangMo] = useState(null)
  const [idDangXuLyKetQua, setIdDangXuLyKetQua] = useState(null)
  const [ketQuaDangXem, setKetQuaDangXem] = useState(null)
  const [lichSuLai, setLichSuLai] = useState([])
  const [luotTai, setLuotTai] = useState(0)
  const [thongBao, setThongBao] = useState('')
  const [dangXoa, setDangXoa] = useState(false)
  const dangXuLy = idDangMo !== null || idDangXuLyKetQua !== null || dangXoa
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  useEffect(() => {
    if (phienCanMo?.startsWith('bieu-quyet-')) {
      setTuKhoa('')
      setBoLoc('')
      setKhoangNgay({})
    }
  }, [phienCanMo])
  const danhSachLoc =
    nghiQuyetId == null ? danhSach : danhSach?.filter((muc) => muc.nghiQuyetId === nghiQuyetId)

  const hienThi = danhSachLoc?.filter(
    (muc) =>
      (!boLoc || muc.trangThai === boLoc) &&
      khopTuKhoa(muc.tieuDe, tuKhoa) &&
      khopKhoangNgay(muc.thoiGianBatDau, khoangNgay),
  )

  async function xuLyXoa(muc) {
    if (dangXuLy || !window.confirm(`Xóa bản nháp “${muc.tieuDe}”?`)) return
    setDangXoa(true)
    setLoi('')
    try {
      await xoaBieuQuyet(cuocHopId, muc.bieuQuyetId, token)
      setDanhSach((hienTai) => hienTai?.filter((phien) => phien.bieuQuyetId !== muc.bieuQuyetId))
    } catch (error) {
      setLoi(error.message)
    } finally {
      setDangXoa(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()

    layDanhSachBieuQuyetCuaChuTri(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhSach(duLieu)
        setLoi('')
      })
      .catch((loiTai) => {
        if (!controller.signal.aborted) setLoi(loiTai.message)
      })

    layLichSuBieuQuyetLai(cuocHopId, token, controller.signal)
      .then((d) => {
        if (!controller.signal.aborted) setLichSuLai(d)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [cuocHopId, token, lanTao, phienDongBo, luotTai])

  async function xuLyLai(id, duLieu) {
    if (dangXuLy) return
    setIdDangXuLyKetQua(id)
    setLoi('')
    setThongBao('')
    try {
      const moi = await taoBieuQuyetLai(cuocHopId, id, duLieu, token)
      setThongBao(
        'Đã tạo bản nháp biểu quyết lại #' +
          moi.bieuQuyetId +
          '. Kiểm tra cử tri rồi mở phiên mới.',
      )
      setKetQuaDangXem(null)
      setBoLoc('NHAP')
      setTuKhoa('')
      setKhoangNgay({})
      setLuotTai((n) => n + 1)
    } catch (e) {
      setLoi(e.message)
    } finally {
      setIdDangXuLyKetQua(null)
    }
  }

  async function xuLyMo(bieuQuyetId) {
    if (dangXuLy) return

    setIdDangMo(bieuQuyetId)
    setLoi('')

    try {
      await moBieuQuyet(cuocHopId, bieuQuyetId, token)
      setDanhSach(await layDanhSachBieuQuyetCuaChuTri(cuocHopId, token))
      if (boLoc === 'NHAP') setBoLoc('DANG_MO')
    } catch (loiMo) {
      setLoi(loiMo.message)
    } finally {
      setIdDangMo(null)
    }
  }

  async function xuLyKetQua(bieuQuyetId, canDong) {
    if (dangXuLy) return

    setIdDangXuLyKetQua(bieuQuyetId)
    setKetQuaDangXem(null)
    setLoi('')

    try {
      const ketQua = canDong
        ? await dongBieuQuyet(cuocHopId, bieuQuyetId, token)
        : await layKetQuaBieuQuyet(cuocHopId, bieuQuyetId, token)

      if (canDong) {
        setDanhSach((hienTai) =>
          hienTai.map((muc) =>
            muc.bieuQuyetId === bieuQuyetId ? { ...muc, trangThai: 'DA_DONG' } : muc,
          ),
        )
      }

      if (canDong && boLoc === 'DANG_MO') setBoLoc('DA_DONG')
      setKetQuaDangXem({ bieuQuyetId, duLieu: ketQua })
    } catch (loiXuLy) {
      setLoi(loiXuLy.message)
    } finally {
      setIdDangXuLyKetQua(null)
    }
  }
  return (
    <div className="space-y-3">
      <div className={LOP_THE + ' space-y-4'}>
        <TieuDeHoSo Icon={Vote}>Biểu quyết của cuộc họp</TieuDeHoSo>
        {danhSachLoc?.length > 0 && (
          <LocHoSo
            tuKhoa={tuKhoa}
            onTuKhoa={setTuKhoa}
            nhanTim="Tìm biểu quyết"
            boLoc={boLoc}
            onBoLoc={setBoLoc}
            cacMuc={BO_LOC}
            khoangNgay={khoangNgay}
            onKhoangNgay={setKhoangNgay}
            tenKhoangNgay="Ngày mở biểu quyết"
          />
        )}
        {thongBao && (
          <p role="status" className="text-sm text-emerald-700">
            {thongBao}
          </p>
        )}
        {loi && (
          <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">
            {loi}
          </p>
        )}
        {!loi && danhSach === null && (
          <p role="status" className={LOP_CHU_PHU}>
            Đang tải biểu quyết…
          </p>
        )}
        {hienThi?.length === 0 && (
          <p role="status" className={LOP_CHU_PHU}>
            {danhSachLoc.length
              ? 'Không tìm thấy biểu quyết phù hợp.'
              : 'Cuộc họp chưa có biểu quyết.'}
          </p>
        )}
      </div>

      {hienThi?.map((muc) => (
        <ThePhienBieuQuyet key={muc.bieuQuyetId} id={`bieu-quyet-${muc.bieuQuyetId}`} muc={muc}>
          {lichSuLai
            .filter((l) => l.phienMoiId === muc.bieuQuyetId)
            .map((l) => (
              <p key={l.phienGocId} className={LOP_CHU_PHU}>
                Biểu quyết lại từ phiên #{l.phienGocId} · {l.lyDo}
              </p>
            ))}
          {lichSuLai
            .filter(
              (l) =>
                l.phienGocId === muc.bieuQuyetId &&
                danhSach?.some((b) => b.bieuQuyetId === l.phienMoiId),
            )
            .map((l) => (
              <p key={l.phienMoiId} className={LOP_CHU_PHU}>
                Đã có phiên biểu quyết lại #{l.phienMoiId}
              </p>
            ))}
          <div className="flex flex-wrap gap-2">
            {dangDienRa && muc.trangThai === 'NHAP' && (
              <NutBam
                type="button"
                disabled={dangXuLy}
                onClick={() => xuLyMo(muc.bieuQuyetId)}
                kieu="chinh"
              >
                {idDangMo === muc.bieuQuyetId ? 'Đang mở…' : 'Mở biểu quyết'}
              </NutBam>
            )}
            {onSua && muc.trangThai === 'NHAP' && (
              <>
                {lichSuLai.some((l) => l.phienMoiId === muc.bieuQuyetId) ? (
                  <span className={LOP_CHU_PHU}>
                    Đã khóa cấu hình biểu quyết lại. Xóa bản nháp và tạo lại nếu cần đổi thời lượng.
                  </span>
                ) : (
                  <NutBam
                    type="button"
                    disabled={dangXuLy}
                    onClick={() => onSua(muc.bieuQuyetId)}
                    kieu="phu"
                  >
                    Cập nhật
                  </NutBam>
                )}
                <NutBam
                  type="button"
                  disabled={dangXuLy}
                  onClick={() => xuLyXoa(muc)}
                  kieu="nguyHiem"
                >
                  Xóa bản nháp
                </NutBam>
              </>
            )}
            {['DANG_MO', 'DA_DONG'].includes(muc.trangThai) && (
              <button
                type="button"
                disabled={dangXuLy}
                onClick={() => xuLyKetQua(muc.bieuQuyetId, muc.trangThai === 'DANG_MO')}
                className={muc.trangThai === 'DANG_MO' ? LOP_NUT_XOA : LOP_NUT_PHU}
              >
                {idDangXuLyKetQua === muc.bieuQuyetId
                  ? 'Đang xử lý…'
                  : muc.trangThai === 'DANG_MO'
                    ? 'Đóng biểu quyết'
                    : 'Xem kết quả'}
              </button>
            )}
          </div>

          {ketQuaDangXem?.bieuQuyetId === muc.bieuQuyetId && (
            <div className={LOP_NOI + ' space-y-3 text-sm'}>
              <p className="font-semibold">Kết quả biểu quyết</p>
              <BangKetQuaBieuQuyet ketQua={ketQuaDangXem.duLieu} hienLyDo />
              {dangDienRa &&
                !lichSuLai.some(
                  (l) =>
                    l.phienGocId === muc.bieuQuyetId &&
                    danhSach?.some((b) => b.bieuQuyetId === l.phienMoiId),
                ) &&
                (muc.nghiQuyetId != null
                  ? ['KHONG_DU_DIEU_KIEN', 'CHUA_DAT_DA_SO'].includes(
                      ketQuaDangXem.duLieu.ketQuaNghiQuyet,
                    )
                  : !ketQuaDangXem.duLieu.datTyLeThamGia ||
                    ketQuaDangXem.duLieu.hoaPhieu ||
                    ketQuaDangXem.duLieu.tongSoPhieu === 0 ||
                    ketQuaDangXem.duLieu.luaChonThangId == null) && (
                  <FormBieuQuyetLai
                    key={muc.bieuQuyetId}
                    dangXuLy={dangXuLy}
                    gui={(d) => xuLyLai(muc.bieuQuyetId, d)}
                  />
                )}
            </div>
          )}
        </ThePhienBieuQuyet>
      ))}
    </div>
  )
}

function FormBieuQuyetLai({ dangXuLy, gui }) {
  const [lyDo, setLyDo] = useState('')
  const [phut, setPhut] = useState(5)
  return (
    <details className="border-t border-slate-200 pt-3">
      <summary className="cursor-pointer font-semibold">Tạo lần biểu quyết lại</summary>
      <form
        className="mt-2 space-y-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (lyDo.trim()) gui({ lyDo: lyDo.trim(), thoiLuongPhut: Number(phut) })
        }}
      >
        <p className={LOP_CHU_PHU}>
          Giữ nguyên kết quả và phiếu cũ. Tạo bản nháp mới từ nội dung và cử tri cũ; kiểm tra trước
          khi mở.
        </p>
        <label className="block">
          Lý do{' '}
          <textarea
            className="w-full rounded-lg border p-2"
            rows={2}
            required
            maxLength={500}
            value={lyDo}
            onChange={(e) => setLyDo(e.target.value)}
          />
        </label>
        <label className="block">
          Thời lượng (phút){' '}
          <input
            type="number"
            min={1}
            max={120}
            required
            className="rounded-lg border p-1"
            value={phut}
            onChange={(e) => setPhut(e.target.value)}
          />
        </label>
        <button className={LOP_NUT_CHINH} disabled={dangXuLy || !lyDo.trim()}>
          Tạo bản nháp biểu quyết lại
        </button>
      </form>
    </details>
  )
}
