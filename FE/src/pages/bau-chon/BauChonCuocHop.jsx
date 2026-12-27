import { useBauChon } from './useBauChon.js'
import { khopVong } from './dieuKienBauChon.js'
import { TEN_CHE_DO, BO_LOC } from './hangSoBauChon.js'
import { TongHopBauChon } from './TongHopBauChon.jsx'
import { VongBau } from './VongBau.jsx'
import { DeCuMo } from './DeCuMo.jsx'
import BieuMauBauChon from './BieuMauBauChon.jsx'
import { useEffect, useState } from 'react'
import PhanTrangCuocHop from '../../components/PhanTrangCuocHop.jsx'
import Award from 'lucide-react/dist/esm/icons/award.mjs'
import {
  HopThoaiHoSo,
  LocHoSo,
  NutTaoHoSo,
  TieuDeHoSo,
} from '../../components/GiaoDienPhongHop.jsx'
import { khopTuKhoa, LOP_CHU_PHU, LOP_THE } from '../../components/giaoDienPhongHop.js'

export default function BauChonCuocHop({
  cuocHopId,
  token,
  chiXem = false,
  hienTieuDe = true,
  phienCanMo,
}) {
  const { duLieu, loi, setLoi, dangGui, guiYeuCauBauChon } = useBauChon(cuocHopId, token)
  // Giữ bộ lọc ứng viên khi đóng và mở lại hộp thoại.
  const [nguonUngVien, setNguonUngVien] = useState('inside')
  const [timUngVien, setTimUngVien] = useState('')
  const [moForm, setMoForm] = useState(false)
  const [tuKhoa, setTuKhoa] = useState('')
  const [boLoc, setBoLoc] = useState('')
  const locNen = duLieu?.cuocBau.filter(({ cuocBau }) => khopTuKhoa(cuocBau.tieuDe, tuKhoa))
  const hienThi = locNen?.filter((muc) => khopVong(muc, boLoc))
  const moDungPhien = phienCanMo?.startsWith('bau-chon-') || phienCanMo?.startsWith('de-cu-')
  useEffect(() => {
    if (moDungPhien) {
      setTuKhoa('')
      setBoLoc('')
    }
  }, [phienCanMo, moDungPhien])
  const chiMucCanMo = moDungPhien
    ? hienThi?.findIndex(
        (muc) =>
          phienCanMo === 'de-cu-' + muc.cuocBau.cuocBauId ||
          muc.cacVong.some(({ vong }) => phienCanMo === 'bau-chon-' + vong.vongBauId),
      )
    : -1

  function dongForm() {
    setMoForm(false)
    setLoi('')
  }

  return (
    <div className="space-y-4 text-sm">
      <div className={LOP_THE + ' space-y-4'}>
        <TieuDeHoSo
          Icon={Award}
          cap={hienTieuDe ? 'h2' : 'h3'}
          thaoTac={
            duLieu?.laChuTri &&
            !chiXem && (
              <NutTaoHoSo
                disabled={dangGui}
                onClick={() => {
                  setLoi('')
                  setMoForm(true)
                }}
              >
                Tạo cuộc bầu chọn
              </NutTaoHoSo>
            )
          }
        >
          Danh sách cuộc bầu chọn
        </TieuDeHoSo>
        {duLieu?.cuocBau.length > 0 && (
          <LocHoSo
            tuKhoa={tuKhoa}
            onTuKhoa={setTuKhoa}
            nhanTim="Tìm cuộc bầu chọn"
            boLoc={boLoc}
            onBoLoc={setBoLoc}
            cacMuc={BO_LOC.map(([ma, ten]) => [
              ma,
              ten,
              locNen?.filter((muc) => khopVong(muc, ma)).length,
            ])}
          />
        )}
        {loi && !moForm && (
          <p role="alert" className="text-red-800 phong-toi:text-phong-do">
            {loi}
          </p>
        )}
        {!duLieu && !loi && (
          <p role="status" className={LOP_CHU_PHU}>
            Đang tải cuộc bầu chọn…
          </p>
        )}
        {hienThi?.length === 0 && (
          <p role="status" className={LOP_CHU_PHU}>
            {duLieu.cuocBau.length
              ? 'Không tìm thấy cuộc bầu chọn phù hợp.'
              : 'Cuộc họp chưa có cuộc bầu chọn.'}
          </p>
        )}
      </div>
      {duLieu?.laChuTri && !chiXem && moForm && (
        <HopThoaiHoSo Icon={Award} tieuDe="Tạo cuộc bầu chọn" dangLuu={dangGui} onDong={dongForm}>
          <BieuMauBauChon
            duLieu={duLieu}
            dangGui={dangGui}
            loi={loi}
            nguonUngVien={nguonUngVien}
            setNguonUngVien={setNguonUngVien}
            timUngVien={timUngVien}
            setTimUngVien={setTimUngVien}
            onDong={dongForm}
            onGui={guiYeuCauBauChon}
            onThanhCong={() => {
              setBoLoc('')
              setTuKhoa('')
              dongForm()
            }}
          />
        </HopThoaiHoSo>
      )}
      <PhanTrangCuocHop
        key={JSON.stringify([tuKhoa, boLoc])}
        danhSach={hienThi}
        chiMucCanMo={chiMucCanMo}
      >
        {(trang) =>
          trang.map((mucBau) => {
            const { cuocBau, cacVong } = mucBau
            return (
              <article className={LOP_THE + ' space-y-3'} key={cuocBau.cuocBauId}>
                <TieuDeHoSo
                  Icon={Award}
                  cap="h4"
                  phu={TEN_CHE_DO[cuocBau.cheDoBauChon] ?? TEN_CHE_DO.LICH_SU}
                >
                  {cuocBau.tieuDe}
                </TieuDeHoSo>
                <DeCuMo
                  muc={mucBau}
                  danhSach={duLieu.ungVienCoTheChon ?? []}
                  laChuTri={duLieu.laChuTri}
                  chiXem={chiXem}
                  dangGui={dangGui}
                  gui={guiYeuCauBauChon}
                />
                {mucBau.ketQuaTongHop && <TongHopBauChon ketQua={mucBau.ketQuaTongHop} />}
                {cacVong.map((muc, i) => (
                  <VongBau
                    key={muc.vong.vongBauId}
                    muc={muc}
                    cheDo={cuocBau.cheDoBauChon}
                    thanhVien={
                      cuocBau.choDeCu
                        ? duLieu.thanhVien.filter((n) =>
                            mucBau.cuTriDeCuIds.includes(n.nguoiDungId),
                          )
                        : duLieu.thanhVien
                    }
                    laChuTri={duLieu.laChuTri}
                    dangGui={dangGui}
                    gui={guiYeuCauBauChon}
                    chiXem={chiXem}
                    vongPhuId={
                      cacVong.find(
                        (x) =>
                          x.vong.vongTruocId === muc.vong.vongBauId &&
                          x.vong.soVong === muc.vong.soVong,
                      )?.vong.vongBauId
                    }
                    lanBauPhu={
                      cacVong.slice(0, i).filter(({ vong }) => vong.soVong === muc.vong.soVong)
                        .length
                    }
                  />
                ))}
              </article>
            )
          })
        }
      </PhanTrangCuocHop>
    </div>
  )
}
