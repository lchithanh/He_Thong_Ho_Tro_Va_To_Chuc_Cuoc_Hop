import CongCuHoSo from '../sau-hop/CongCuHoSo.jsx'
import { vanBanHienHanh } from '../tham-du/khoTaiLieu.js'
import { LOP_KHUNG, LOP_PHU } from './hienThiTep.js'
import { DINH_DANG, LOP_CHON } from './hienThiTep.js'
import { LOP_CHUA_CHON, LOP_O_NHAP } from './hienThiTep.js'
import { TOI_DA_BYTE, layDinhDang } from './hienThiTep.js'
import { KhoTaiLieu } from './KhoTaiLieu.jsx'
import { NhomNghiQuyet } from './NhomNghiQuyet.jsx'
import { NhomVanBan } from './NhomVanBan.jsx'
import { TongHopSauHop } from './TongHopSauHop.jsx'
import NutBam from '../../components/giao-dien/NutBam.jsx'
import TaiLenTaiLieu from './TaiLenTaiLieu.jsx'
import DongHoSoCuocHop from '../../components/DongHoSoCuocHop.jsx'
import { useEffect, useRef, useState } from 'react'
import CloudUpload from 'lucide-react/dist/esm/icons/cloud-upload.mjs'
import ClipboardList from 'lucide-react/dist/esm/icons/clipboard-list.mjs'
import { chiaSeTepPhongHop, layHoSoPhongHop } from '../../api/hoSoPhongHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'

const CAC_NHOM = [
  { id: 'keHoach', ten: 'Kế hoạch & tài liệu họp' },
  { id: 'nghiQuyet', ten: 'Nghị quyết' },
  { id: 'chiaSe', ten: 'Tài liệu trong cuộc họp' },
  { id: 'bienBan', ten: 'Biên bản cuộc họp' },
  { id: 'ketLuan', ten: 'Kết luận cuộc họp' },
]

function demSoTaiLieu(hoSo, id) {
  if (!hoSo) return null
  if (id === 'bienBan' || id === 'ketLuan') return hoSo[id]?.taiLieu.length ?? 0
  if (id === 'nghiQuyet') return hoSo.nghiQuyet.filter((muc) => muc.taiLieuId).length
  return hoSo[id].length
}

export default function HoSoTaiLieuPhongHop({
  cuocHopId,
  token,
  onQuanLyHoSo,
  hienTongHopSauHop = false,
  duocXuatHoSo = false,
  tieuDeCuocHop,
  chiKeHoach = false,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [nhomTaiLieu, setNhom] = useState('keHoach')
  const nhom = chiKeHoach ? 'keHoach' : nhomTaiLieu
  const [hoSo, setHoSo] = useState(null)
  const vanBan = hoSo ? vanBanHienHanh(hoSo).map(([ma]) => ma) : []
  const [loiTai, setLoiTai] = useState('')
  const [thongBaoChiaSe, setThongBaoChiaSe] = useState(null)
  const [dangTaiLen, setDangTaiLen] = useState(false)
  const [tepDaChon, setTepDaChon] = useState(null)
  const [ghiChu, setGhiChu] = useState('')
  const [dangKeoTep, setDangKeoTep] = useState(false)
  const [lanChiaSe, setLanChiaSe] = useState(0)
  const oChonTep = useRef(null)
  const [lanTai, setLanTai] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    layHoSoPhongHop(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setHoSo(duLieu)
        setLoiTai('')
      })
      .catch((loi) => {
        if (controller.signal.aborted) return
        if (loi.status === 403 || loi.status === 404) setHoSo(null)
        setLoiTai(loi.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo, lanTai])

  function chonTep(file) {
    if (!file || dangTaiLen) return
    if (!DINH_DANG[layDinhDang(file.name)] || file.size > TOI_DA_BYTE || file.size === 0) {
      setThongBaoChiaSe({
        loi: true,
        noiDung: 'Chọn tệp PDF, Word hoặc Excel có nội dung, dung lượng tối đa 10 MB.',
      })
      setTepDaChon(null)
      return
    }
    setThongBaoChiaSe(null)
    setTepDaChon(file)
  }

  function thaTep(event) {
    event.preventDefault()
    setDangKeoTep(false)
    if (dangTaiLen) return
    if (event.dataTransfer.files.length > 1) {
      setThongBaoChiaSe({ loi: true, noiDung: 'Kéo thả một tệp mỗi lần.' })
      return
    }
    chonTep(event.dataTransfer.files[0])
  }

  async function taiLen(event) {
    event.preventDefault()
    if (dangTaiLen || !hoSo?.coTheTaiLen || !tepDaChon) return
    setDangTaiLen(true)
    setThongBaoChiaSe(null)
    try {
      await chiaSeTepPhongHop(cuocHopId, tepDaChon, token, ghiChu)
      setTepDaChon(null)
      setGhiChu('')
      setLanChiaSe((lan) => lan + 1)
      setLanTai((lan) => lan + 1)
      setThongBaoChiaSe({ noiDung: 'Đã chia sẻ tài liệu cho thành viên cuộc họp.' })
    } catch (loi) {
      setThongBaoChiaSe({ loi: true, noiDung: loi.message })
    } finally {
      setDangTaiLen(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {!chiKeHoach && (
          <nav aria-label="Nhóm tài liệu phòng họp" className="flex flex-wrap gap-2">
            {CAC_NHOM.map(({ id, ten }) => {
              const soTep = demSoTaiLieu(hoSo, id)
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={ten}
                  aria-pressed={nhom === id}
                  onClick={() => setNhom(id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold ${nhom === id ? LOP_CHON : LOP_CHUA_CHON}`}
                >
                  {ten}
                  {soTep != null && (
                    <span
                      aria-hidden="true"
                      className={`min-w-5 rounded-full px-1.5 text-center text-xs leading-5 ${
                        nhom === id
                          ? 'bg-amber-300 text-slate-900'
                          : 'bg-slate-200 text-slate-700 phong-toi:bg-phong-nen phong-toi:text-phong-chu-phu'
                      }`}
                    >
                      {soTep}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        )}
        {onQuanLyHoSo && (
          <NutBam type="button" onClick={onQuanLyHoSo} kieu="phu">
            Quản lý hồ sơ
          </NutBam>
        )}
      </div>

      {loiTai && (
        <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">
          {loiTai}
        </p>
      )}
      {!hoSo && !loiTai && (
        <p role="status" className={LOP_PHU}>
          Đang tải hồ sơ cuộc họp…
        </p>
      )}
      {hoSo && hienTongHopSauHop && duocXuatHoSo && (
        <CongCuHoSo
          token={token}
          moRong={false}
          hop={{
            id: cuocHopId,
            tieuDe: tieuDeCuocHop,
            dieuHanh: duocXuatHoSo,
            coBienBan: vanBan.includes('bien-ban'),
            coKetLuan: vanBan.includes('ket-luan'),
          }}
        />
      )}
      {hoSo && hienTongHopSauHop && nhom === 'keHoach' && (
        <>
          <DongHoSoCuocHop key={cuocHopId} cuocHopId={cuocHopId} token={token} />
          <TongHopSauHop key={'tong-' + cuocHopId} cuocHopId={cuocHopId} token={token} />
        </>
      )}
      {hoSo && nhom === 'keHoach' && (
        <div className="space-y-4">
          {hoSo.noiDungDuKien && (
            <section className={LOP_KHUNG}>
              <h3 className="flex items-center gap-2 font-bold">
                <ClipboardList size={19} aria-hidden="true" /> Chương trình họp
              </h3>
              <p className="mt-2 whitespace-pre-wrap wrap-anywhere text-sm">{hoSo.noiDungDuKien}</p>
            </section>
          )}
          <KhoTaiLieu
            ten="Tài liệu kế hoạch đã duyệt"
            danhSach={hoSo.keHoach}
            token={token}
            rong="Kế hoạch đã duyệt chưa có tệp đính kèm."
          />
        </div>
      )}
      {hoSo && nhom === 'nghiQuyet' && (
        <NhomNghiQuyet danhSach={hoSo.nghiQuyet} token={token} cuocHopId={cuocHopId} />
      )}
      {hoSo && nhom === 'chiaSe' && (
        <div className="em-shared-files">
          {hoSo.noiDungDuKien && (
            <section className={LOP_KHUNG}>
              <h3 className="flex items-center gap-2 font-bold">
                <ClipboardList size={18} /> Chương trình họp
              </h3>
              <p className="mt-2 whitespace-pre-wrap wrap-anywhere text-sm">{hoSo.noiDungDuKien}</p>
            </section>
          )}
          {hoSo.coTheTaiLen && (
            <section className={`${LOP_KHUNG} space-y-3`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-2 font-bold">
                    <CloudUpload size={19} aria-hidden="true" /> Tải lên và chia sẻ tệp
                  </h3>
                  <p className={LOP_PHU}>PDF, Word, Excel · tối đa 10 MB mỗi tệp</p>
                </div>
                <span className="rounded-full bg-green-50 px-2 py-1 text-xs font-semibold text-green-800 phong-toi:bg-phong-nhan-luc phong-toi:text-phong-luc">
                  Thành viên được chia sẻ
                </span>
              </div>
              <TaiLenTaiLieu
                taiLen={taiLen}
                dangTaiLen={dangTaiLen}
                setDangKeoTep={setDangKeoTep}
                thaTep={thaTep}
                dangKeoTep={dangKeoTep}
                oChonTep={oChonTep}
                chonTep={chonTep}
                LOP_CHUA_CHON={LOP_CHUA_CHON}
                LOP_PHU={LOP_PHU}
                tepDaChon={tepDaChon}
                setTepDaChon={setTepDaChon}
                ghiChu={ghiChu}
                setGhiChu={setGhiChu}
                LOP_O_NHAP={LOP_O_NHAP}
              />
              {thongBaoChiaSe && (
                <p
                  role={thongBaoChiaSe.loi ? 'alert' : 'status'}
                  className={
                    thongBaoChiaSe.loi ? 'text-sm text-red-800 phong-toi:text-phong-do' : LOP_PHU
                  }
                >
                  {thongBaoChiaSe.noiDung}
                </p>
              )}
            </section>
          )}
          <KhoTaiLieu
            key={lanChiaSe}
            ten="Tệp đã chia sẻ"
            danhSach={hoSo.chiaSe}
            token={token}
            coNguoiGui
            rong="Chưa có tệp nào được chia sẻ trong cuộc họp."
          />
        </div>
      )}
      {hoSo && nhom === 'bienBan' && (
        <NhomVanBan
          loai="bien-ban"
          cuocHopId={cuocHopId}
          vanBan={hoSo.bienBan}
          token={token}
          ten="Biên bản cuộc họp"
        />
      )}
      {hoSo && nhom === 'ketLuan' && (
        <NhomVanBan
          loai="ket-luan"
          cuocHopId={cuocHopId}
          vanBan={hoSo.ketLuan}
          token={token}
          ten="Kết luận cuộc họp"
        />
      )}
    </div>
  )
}
export { TheTepHoSo } from './TheTepHoSo.jsx'
