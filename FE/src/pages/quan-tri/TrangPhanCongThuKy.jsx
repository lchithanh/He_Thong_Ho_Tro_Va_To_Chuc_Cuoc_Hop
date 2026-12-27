import BangPhanCong from './BangPhanCong.jsx'
import ThietLapThuKy from './ThietLapThuKy.jsx'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { PhanHoi, TieuDeTrang } from './GiaoDienQuanTri.jsx'
import {
  huyPhanCongThuKy,
  layDuLieuPhanCongThuKy,
  luuPhanCongThuKy,
} from '../../api/phanCongThuKyApi.js'

export default function PhanCongThuKy({ token }) {
  const phienDongBo = useDongBoDuLieu()
  const [duLieu, setDuLieu] = useState(null)
  const [loi, setLoi] = useState('')
  const [loiTai, setLoiTai] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [tuKhoa, setTuKhoa] = useState('')
  const [nhom, setNhom] = useState('lanh-dao')
  const [thongBao, setThongBao] = useState('')
  const [dangLuuId, setDangLuuId] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    layDuLieuPhanCongThuKy(token, controller.signal)
      .then((ketQua) => {
        if (controller.signal.aborted) return
        setDuLieu(ketQua)
        setLoiTai('')
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoiTai(error.message)
      })
    return () => controller.abort()
  }, [token, phienDongBo, lanTai])

  const phongTheoId = new Map(duLieu?.phongBan.map((phong) => [phong.phongBanId, phong]))
  const taiKhoan = duLieu?.nguoiDung.filter((muc) => muc.trangThai === 'HOAT_DONG') ?? []
  const lanhDao = taiKhoan.filter((muc) => muc.maVaiTro === 'LANH_DAO')
  const truongPhong = taiKhoan.filter(
    (muc) =>
      muc.maVaiTro === 'CAN_BO' &&
      phongTheoId.get(muc.phongBanId)?.truongPhongId === muc.nguoiDungId,
  )
  const chuSoHuuThuKy = new Map()
  for (const muc of duLieu?.phanCong ?? []) {
    const ids = chuSoHuuThuKy.get(muc.thuKyId) ?? []
    ids.push(muc.nguoiDuocHoTroId)
    chuSoHuuThuKy.set(muc.thuKyId, ids)
  }
  const thuKy = taiKhoan.filter((muc) => muc.maVaiTro === 'THU_KY')

  async function luu(event, nguoiDuocHoTroId) {
    event.preventDefault()
    if (dangLuuId !== null) return
    const huy = event.nativeEvent.submitter?.value === 'huy'
    const thuKyId = Number(new FormData(event.currentTarget).get('thuKyId'))
    if (!huy && thuKyId <= 0) return
    setDangLuuId(nguoiDuocHoTroId)
    setLoi('')
    setThongBao('')
    try {
      const phanCong = huy ? null : await luuPhanCongThuKy(nguoiDuocHoTroId, thuKyId, token)
      if (huy) await huyPhanCongThuKy(nguoiDuocHoTroId, token)
      setDuLieu((hienTai) => ({
        ...hienTai,
        phanCong: [
          ...hienTai.phanCong.filter((muc) => muc.nguoiDuocHoTroId !== nguoiDuocHoTroId),
          ...(phanCong ? [phanCong] : []),
        ],
      }))
      setLanTai((lan) => lan + 1)
      setThongBao(
        phanCong
          ? `Đã phân công ${phanCong.tenThuKy} cho ${phanCong.tenNguoiDuocHoTro}.`
          : 'Đã bỏ phân công thư ký mặc định.',
      )
    } catch (error) {
      setLoi(error.message)
    } finally {
      setDangLuuId(null)
    }
  }

  const tuTim = tuKhoa.trim().toLocaleLowerCase('vi')
  const phanCongTheoId = new Map(duLieu?.phanCong.map((item) => [item.nguoiDuocHoTroId, item]))
  const chuTheHopLe = new Set([...lanhDao, ...truongPhong].map((muc) => muc.nguoiDungId))
  const phanCongCanXuLy = (duLieu?.phanCong ?? []).filter(
    (muc) => !chuTheHopLe.has(muc.nguoiDuocHoTroId),
  )
  const danhSach = (nhom === 'lanh-dao' ? lanhDao : truongPhong).filter((muc) =>
    [
      muc.hoTen,
      muc.tenPhongBan || phongTheoId.get(muc.phongBanId)?.tenPhongBan,
      phanCongTheoId.get(muc.nguoiDungId)?.tenThuKy,
    ].some((giaTri) =>
      String(giaTri ?? '')
        .toLocaleLowerCase('vi')
        .includes(tuTim),
    ),
  )

  return (
    <section className="adm-page grid min-w-0 gap-5">
      <TieuDeTrang
        ten="Phân công thư ký"
        moTa="Chọn thư ký mặc định cho từng lãnh đạo hoặc trưởng phòng."
      />
      <PhanHoi loi={loiTai} onTaiLai={() => setLanTai((lan) => lan + 1)} />
      <PhanHoi loi={loi} thongBao={thongBao} />
      {!duLieu && !loiTai && (
        <p
          role="status"
          className="adm-empty adm-surface min-w-0 rounded-[14px] border border-[var(--adm-line)] bg-[var(--adm-surface)]"
        >
          Đang tải dữ liệu phân công…
        </p>
      )}
      {duLieu && (
        <BangPhanCong
          nhom={nhom}
          setNhom={setNhom}
          lanhDao={lanhDao}
          truongPhong={truongPhong}
          tuKhoa={tuKhoa}
          setTuKhoa={setTuKhoa}
          danhSach={danhSach}
          tuTim={tuTim}
          phanCongTheoId={phanCongTheoId}
          chuSoHuuThuKy={chuSoHuuThuKy}
          thuKy={thuKy}
          phongTheoId={phongTheoId}
          luu={luu}
          dangLuuId={dangLuuId}
        />
      )}
      {phanCongCanXuLy.length > 0 && (
        <ThietLapThuKy phanCongCanXuLy={phanCongCanXuLy} luu={luu} dangLuuId={dangLuuId} />
      )}
    </section>
  )
}
