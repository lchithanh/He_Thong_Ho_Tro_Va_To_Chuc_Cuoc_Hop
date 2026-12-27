import { kiemTraPhieuHopLe } from './dieuKienBauChon.js'
import { NUT, TEN_CHE_DO } from './hangSoBauChon.js'
import { MAU_TRANG_THAI, MAU_KET_QUA } from './hangSoBauChon.js'
import { KET_QUA, TRANG_THAI } from './hangSoBauChon.js'
import { DanhSachChon } from './DanhSachChon.jsx'
import NutBam from '../../components/giao-dien/NutBam.jsx'
import PhieuBauChon from './PhieuBauChon.jsx'
import KetQuaVongBau from './KetQuaVongBau.jsx'
import { NhacVongBau } from '../phong-hop/DieuHanhTrucTiep.jsx'
import { useState } from 'react'
import TienDoBoPhieu from '../../components/TienDoBoPhieu.jsx'
import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU, LOP_NOI, LOP_TRUONG } from '../../components/giaoDienPhongHop.js'

function VongBau({ muc, thanhVien, laChuTri, lanBauPhu, vongPhuId, dangGui, gui, chiXem, cheDo }) {
  const [daChon, setDaChon] = useState([])
  const [xacNhan, setXacNhan] = useState(false)
  const [daGuiTaiCho, setDaGuiTaiCho] = useState(false)
  const [cuTriIds, setCuTriIds] = useState([])
  const [lyDoDung, setLyDoDung] = useState('')
  const cuTriConCoMat = lanBauPhu
    ? (muc.cuTriBauPhu ?? [])
    : cuTriIds.filter((id) => thanhVien.some((nguoi) => nguoi.nguoiDungId === id))
  const { vong, ungVien, duocBoPhieu, daBoPhieu } = muc
  const { vongBauId, soVong, soNguoiDuocChon, soLuaChonMoiPhieu, trangThai } = vong
  const gioiHan = vong.kieuLuaChon === 'FREE' ? ungVien.length : soLuaChonMoiPhieu
  const phieuHopLe = kiemTraPhieuHopLe(daChon.length, gioiHan, vong.kieuLuaChon)
  const coTheBoPhieu =
    !chiXem && trangThai === 'DANG_MO' && duocBoPhieu && !daBoPhieu && !daGuiTaiCho
  const hienKetQua =
    ['DA_CHOT', 'CHO_PHAN_DINH'].includes(trangThai) ||
    (trangThai === 'DA_HUY' && muc.thongKe?.soDaBoPhieu > 0)
  const danhSachPhieu = new Map()
  if (cheDo === 'CONG_KHAI' && ['DA_CHOT', 'CHO_PHAN_DINH'].includes(trangThai)) {
    for (const p of muc.phieuCongKhai ?? []) {
      const row = danhSachPhieu.get(p.nguoiDungId) ?? { hoTen: p.hoTen, luaChon: [] }
      row.luaChon.push(
        ungVien.find((u) => u.ungVienId === p.ungVienId)?.hoTen ?? 'Ứng viên không còn thông tin',
      )
      danhSachPhieu.set(p.nguoiDungId, row)
    }
  }
  const soCuTri = muc.thongKe?.soCuTri
  const soDaBoPhieu = muc.thongKe?.soDaBoPhieu
  const soPhieu = soDaBoPhieu ?? Math.max(0, ...ungVien.map((muc) => muc.soLuotChon ?? 0))
  return (
    <section
      id={`bau-chon-${vongBauId}`}
      tabIndex={-1}
      className="em-flow-card em-ballot scroll-mt-32 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold">
          {lanBauPhu ? `Bầu phụ vòng ${soVong} · Lượt ${lanBauPhu}` : `Vòng ${soVong}`}
        </h4>
        <NhanHoSo mau={MAU_TRANG_THAI[trangThai]}>{TRANG_THAI[trangThai]}</NhanHoSo>
      </div>
      <p className={LOP_CHU_PHU}>
        {TEN_CHE_DO[cheDo] ?? TEN_CHE_DO.LICH_SU}
        {cheDo === 'AN_DANH'
          ? ' · Không hiển thị danh tính gắn với lựa chọn.'
          : cheDo === 'CONG_KHAI'
            ? ' · Xem phiếu từng người sau khi đóng vòng.'
            : ''}
      </p>
      {vong.lyDoDung && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Dừng khi chưa hoàn tất · Lý do: {vong.lyDoDung}
        </p>
      )}
      {trangThai === 'CHO_PHAN_DINH' && (
        <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          <strong>
            Cần bầu phụ ·{' '}
            {Math.max(0, soNguoiDuocChon - ungVien.filter((u) => u.ketQua === 'DUOC_CHON').length)}{' '}
            suất còn lại
          </strong>
          <p>
            Chỉ các ứng viên đồng phiếu ở vị trí quyết định:{' '}
            {ungVien
              .filter((u) => u.ketQua === 'DONG_PHIEU')
              .map((u) => u.hoTen)
              .join(', ')}
          </p>
          {vongPhuId && (
            <button
              type="button"
              className="mt-1 underline"
              onClick={() => {
                const el = document.getElementById('bau-chon-' + vongPhuId)
                el?.scrollIntoView({ block: 'start' })
                el?.focus()
              }}
            >
              Đến vòng bầu phụ
            </button>
          )}
        </div>
      )}
      {vongPhuId && trangThai === 'DA_CHOT' && (
        <p className={LOP_CHU_PHU}>
          Đã phân định. Số phiếu và trạng thái bên dưới thuộc lượt này; xem kết quả hợp nhất ở đầu
          cuộc bầu.
        </p>
      )}
      {laChuTri && !chiXem && trangThai === 'DANG_MO' && <NhacVongBau />}
      <dl className="em-flow-facts grid grid-cols-2 gap-3">
        <div>
          <dt>Số suất</dt>
          <dd>{soNguoiDuocChon}</dd>
        </div>
        <div>
          <dt>Lựa chọn mỗi phiếu</dt>
          <dd>
            {vong.kieuLuaChon === 'FREE'
              ? 'Tự do'
              : vong.kieuLuaChon === 'MAX_N'
                ? 'Tối đa ' + gioiHan
                : 'Đúng ' + gioiHan}
          </dd>
        </div>
      </dl>
      {(coTheBoPhieu || hienKetQua || (trangThai === 'DANG_MO' && soCuTri != null)) && (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(14rem,1fr)]">
          {coTheBoPhieu && (
            <PhieuBauChon
              phieuHopLe={phieuHopLe}
              dangGui={dangGui}
              xacNhan={xacNhan}
              setXacNhan={setXacNhan}
              gui={gui}
              vongBauId={vongBauId}
              daChon={daChon}
              setDaGuiTaiCho={setDaGuiTaiCho}
              vong={vong}
              setDaChon={setDaChon}
              ungVien={ungVien}

              gioiHan={gioiHan}
            />
          )}
          {hienKetQua && (
            <KetQuaVongBau
              trangThai={trangThai}
              ungVien={ungVien}
              MAU_KET_QUA={MAU_KET_QUA}
              KET_QUA={KET_QUA}
              soPhieu={soPhieu}
            />
          )}
          <aside className={LOP_NOI + ' space-y-3'}>
            <h5 className="font-bold">Theo dõi vòng bầu</h5>
            {soCuTri > 0 && (
              <TienDoBoPhieu
                nhan="Đã bỏ phiếu"
                daChon={soDaBoPhieu ?? 0}
                tong={soCuTri}
                mau="luc"
              />
            )}
            {coTheBoPhieu && (
              <>
                <TienDoBoPhieu nhan="Đã chọn" daChon={daChon.length} tong={gioiHan} />
                <p className={LOP_CHU_PHU}>
                  {vong.kieuLuaChon === 'FREE'
                    ? 'Chọn tự do'
                    : vong.kieuLuaChon === 'MAX_N'
                      ? 'Chọn tối đa ' + gioiHan
                      : 'Chọn đúng ' + gioiHan}{' '}
                  ứng viên để gửi phiếu.
                </p>
              </>
            )}
            {trangThai === 'DANG_MO' && (
              <p className={LOP_CHU_PHU}>Số lượt chọn từng ứng viên hiện sau khi đóng vòng.</p>
            )}
          </aside>
        </div>
      )}
      {cheDo === 'CONG_KHAI' && ['DA_CHOT', 'CHO_PHAN_DINH'].includes(trangThai) && (
        <details className="rounded-lg border border-slate-200 p-3 phong-toi:border-phong-vien">
          <summary className="cursor-pointer font-semibold">
            Chi tiết phiếu công khai ({danhSachPhieu.size} cử tri)
          </summary>
          {danhSachPhieu.size === 0 ? (
            <p className={LOP_CHU_PHU}>Không có phiếu công khai.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="p-2">Cử tri</th>
                    <th className="p-2">Ứng viên đã chọn</th>
                  </tr>
                </thead>
                <tbody>
                  {[...danhSachPhieu].map(([id, p]) => (
                    <tr key={id} className="border-t border-slate-200 phong-toi:border-phong-vien">
                      <td className="p-2">{p.hoTen}</td>
                      <td className="p-2">{p.luaChon.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </details>
      )}
      {(daBoPhieu || daGuiTaiCho) && trangThai === 'DANG_MO' && (
        <p role="status" className="em-ballot-receipt">
          Đã gửi phiếu. Chờ kết quả sau khi đóng vòng.
        </p>
      )}
      {!chiXem && laChuTri && trangThai === 'NHAP' && (
        <fieldset className="space-y-2" disabled={dangGui}>
          <legend>Cử tri được bỏ phiếu ({cuTriConCoMat.length})</legend>
          {lanBauPhu ? (
            <div className="space-y-1">
              <p className={LOP_CHU_PHU}>
                Bầu phụ dùng toàn bộ cử tri vòng trước còn có mặt, không bổ sung người mới.
              </p>
              {cuTriConCoMat.length ? (
                <ul className="list-disc ps-5">
                  {thanhVien
                    .filter((n) => cuTriConCoMat.includes(n.nguoiDungId))
                    .map((n) => (
                      <li key={n.nguoiDungId}>{n.hoTen}</li>
                    ))}
                </ul>
              ) : (
                <p>Không còn cử tri hợp lệ. Chờ cử tri trở lại hoặc dừng có lý do.</p>
              )}
            </div>
          ) : thanhVien.length > 0 ? (
            <>
              <button
                type="button"
                className="underline"
                onClick={() => setCuTriIds(thanhVien.map((nguoi) => nguoi.nguoiDungId))}
              >
                Chọn tất cả người có mặt
              </button>
              <DanhSachChon danhSach={thanhVien} daChon={cuTriConCoMat} setDaChon={setCuTriIds} />
            </>
          ) : (
            <p>Chưa có thành viên được điểm danh có mặt.</p>
          )}
          <button
            type="button"
            className={NUT}
            disabled={cuTriConCoMat.length === 0}
            onClick={() => gui(`/vong/${vongBauId}/mo`, { cuTriIds: cuTriConCoMat })}
          >
            Mở vòng bầu
          </button>
        </fieldset>
      )}
      {!chiXem && laChuTri && ['NHAP', 'DANG_MO', 'CHO_PHAN_DINH'].includes(trangThai) && (
        <details className="rounded-lg border border-amber-200 p-3">
          <summary className="cursor-pointer text-sm font-semibold text-amber-800">
            Dừng cuộc bầu chưa hoàn tất
          </summary>
          <p className={LOP_CHU_PHU}>
            Dừng các vòng còn dang dở. Phiếu và vòng đã chốt vẫn được lưu; không công bố người thắng
            chung cuộc.
          </p>
          <textarea
            aria-label="Lý do dừng cuộc bầu"
            className={LOP_TRUONG}
            maxLength={500}
            rows={2}
            value={lyDoDung}
            onChange={(e) => setLyDoDung(e.target.value)}
          />
          <NutBam
            type="button"
            kieu="phu"
            disabled={dangGui || !lyDoDung.trim()}
            onClick={() => {
              if (window.confirm('Dừng cuộc bầu này? Không thể mở lại các vòng đã dừng.'))
                gui(`/vong/${vongBauId}/dung`, { lyDo: lyDoDung.trim() })
            }}
          >
            Xác nhận dừng cuộc bầu
          </NutBam>
        </details>
      )}
      {!chiXem && laChuTri && trangThai === 'DANG_MO' && soDaBoPhieu === 0 && (
        <p role="status" className="text-sm text-amber-800">
          Chưa có phiếu — tiếp tục nhận phiếu hoặc dừng cuộc bầu có lý do.
        </p>
      )}
      {!chiXem && laChuTri && trangThai === 'DANG_MO' && (
        <NutBam
          type="button"
          kieu="phu"
          disabled={dangGui || soDaBoPhieu === 0}
          onClick={() => {
            if (
              window.confirm(
                'Đóng vòng bầu? Hệ thống sẽ ngừng nhận phiếu và công bố kết quả theo quy định.',
              )
            )
              gui(`/vong/${vongBauId}/dong`)
          }}
        >
          Đóng vòng và kiểm phiếu
        </NutBam>
      )}
    </section>
  )
}

export { VongBau }
