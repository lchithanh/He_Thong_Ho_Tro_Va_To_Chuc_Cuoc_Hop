import Vote from 'lucide-react/dist/esm/icons/vote.mjs'
import { LocHoSo, TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { khopTuKhoa, LOP_CHU_PHU, LOP_NUT_CHINH, LOP_NUT_PHU, LOP_THE } from '../../components/giaoDienPhongHop.js'
import ThePhienBieuQuyet from '../../components/ThePhienBieuQuyet.jsx'
import { khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import {
  layChiTietBieuQuyet,
  layDanhSachBieuQuyetThamDu,
} from '../../api/bieuQuyetApi.js'
import FormBoPhieu from '../../components/FormBoPhieu.jsx'
import KetQuaBieuQuyetThamDu from './KetQuaBieuQuyetThamDu.jsx'

const LOC_PHIEN = [['', 'Tất cả'], ['mo', 'Đang mở'], ['dong', 'Đã đóng']]

export default function BieuQuyetThamDu({ token, cuocHopId: cuocHopIdLoc, nghiQuyetId, chiPhienDangMo = false }) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [loiDanhSach, setLoiDanhSach] = useState('')
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  const [lanTai, setLanTai] = useState(0)
  const [phienDangXem, setPhienDangXem] = useState(null)
  const [chiTiet, setChiTiet] = useState(null)
  const [loiChiTiet, setLoiChiTiet] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    layDanhSachBieuQuyetThamDu(token, controller.signal, cuocHopIdLoc)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setDanhSach(cuocHopIdLoc == null ? duLieu : duLieu.filter((muc) => muc.cuocHopId === cuocHopIdLoc))
          setLoiDanhSach('')
        }
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiDanhSach(loi.message)
      })

    return () => controller.abort()
  }, [token, lanTai, phienDongBo, cuocHopIdLoc])

  useEffect(() => {
    if (!phienDangXem) return

    const controller = new AbortController()
    const { cuocHopId, bieuQuyetId } = phienDangXem

    layChiTietBieuQuyet(cuocHopId, bieuQuyetId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setChiTiet(duLieu)
          setLoiChiTiet('')
        }
      })
      .catch((loi) => {
        if (!controller.signal.aborted) setLoiChiTiet(loi.message)
      })

    return () => controller.abort()
  }, [phienDangXem, token, phienDongBo])

  function taiLaiDanhSach() {
    setDanhSach(null)
    setLoiDanhSach('')
    setPhienDangXem(null)
    setChiTiet(null)
    setLoiChiTiet('')
    setLanTai((hienTai) => hienTai + 1)
  }

  function xemPhien(muc) {
    setChiTiet(null)
    setLoiChiTiet('')
    setPhienDangXem({ ...muc })
  }

  const luaChon = chiTiet?.luaChon ?? chiTiet?.danhSachLuaChon

  const danhSachLoc = danhSach?.filter((muc) => (nghiQuyetId == null || muc.nghiQuyetId === nghiQuyetId)
    && khopTuKhoa([muc.tieuDeBieuQuyet ?? muc.tieuDe, muc.tieuDeCuocHop].filter(Boolean).join(' '), tuKhoa)
    && khopKhoangNgay(muc.thoiGianBatDau, khoangNgay))
  const nhomTheoCuocHop = new Map()
  for (const phien of danhSachLoc ?? []) {
    const nhom = nhomTheoCuocHop.get(phien.cuocHopId) ?? []
    nhom.push(phien)
    nhomTheoCuocHop.set(phien.cuocHopId, nhom)
  }

  if (chiPhienDangMo && !loiDanhSach && !danhSachLoc?.length) return null

  return (
    <div className="space-y-3">
      {!chiPhienDangMo && <section className={LOP_THE + ' space-y-3'}>
        <TieuDeHoSo Icon={Vote} cap="h2">Biểu quyết và kết quả</TieuDeHoSo>
        <LocHoSo tuKhoa={tuKhoa} onTuKhoa={setTuKhoa} nhanTim="Tìm tên phiên hoặc cuộc họp"
          boLoc={boLoc} onBoLoc={setBoLoc} cacMuc={LOC_PHIEN}
          khoangNgay={khoangNgay} onKhoangNgay={setKhoangNgay} tenKhoangNgay="Ngày mở biểu quyết" />
      </section>}
      {boLoc !== 'dong' && <section className={LOP_THE + ' space-y-3' + (chiPhienDangMo ? ' mt-4' : '')}>
        <TieuDeHoSo Icon={Vote} cap={cuocHopIdLoc ? 'h3' : 'h2'}
          thaoTac={<button type="button" onClick={taiLaiDanhSach} className={LOP_NUT_PHU}>Tải lại</button>}>
          Phiên đang mở
        </TieuDeHoSo>

        {loiDanhSach && <p role="alert">{loiDanhSach}</p>}
        {!loiDanhSach && danhSach === null && <p role="status">Đang tải biểu quyết…</p>}
        {danhSachLoc?.length === 0 && <p className={LOP_CHU_PHU}>Không có phiên đang mở phù hợp.</p>}

        {[...nhomTheoCuocHop.entries()].map(([cuocHopId, cacPhien]) => (
          <section key={cuocHopId} className="space-y-3">
            {!cuocHopIdLoc && <h3 className="font-semibold">{cacPhien[0].tieuDeCuocHop || `Cuộc họp #${cuocHopId}`}</h3>}
            {cacPhien.map((muc) => (
              <ThePhienBieuQuyet key={muc.bieuQuyetId} muc={muc} trangThai="DANG_MO">
                <button
                  type="button"
                  onClick={() => xemPhien(muc)}
                  disabled={phienDangXem?.bieuQuyetId === muc.bieuQuyetId && !loiChiTiet}
                  className={LOP_NUT_CHINH}
                >
                  Bỏ phiếu
                </button>

                {phienDangXem?.bieuQuyetId === muc.bieuQuyetId && (
                  <div className="space-y-2 border-t border-slate-200 phong-toi:border-phong-vien pt-3">
                    {loiChiTiet && <p role="alert">{loiChiTiet}</p>}
                    {!loiChiTiet && !chiTiet && <p role="status">Đang tải phương án…</p>}
                    {chiTiet && (
                      Array.isArray(luaChon) && luaChon.length > 0 ? (
                        <FormBoPhieu
                          key={muc.bieuQuyetId}
                          cuocHopId={muc.cuocHopId}
                          chiTiet={chiTiet}
                          luaChon={luaChon}
                          token={token}
                          hienTieuDe={false}
                        />
                      ) : (
                        <p role="alert">Không tải được các phương án bỏ phiếu.</p>
                      )
                    )}
                  </div>
                )}
              </ThePhienBieuQuyet>
            ))}
          </section>
        ))}
      </section>}
      {!chiPhienDangMo && boLoc !== 'mo' && <KetQuaBieuQuyetThamDu token={token} cuocHopId={cuocHopIdLoc}
        nghiQuyetId={nghiQuyetId} tuKhoa={tuKhoa} khoangNgay={khoangNgay} />}
    </div>
  )
  
}
