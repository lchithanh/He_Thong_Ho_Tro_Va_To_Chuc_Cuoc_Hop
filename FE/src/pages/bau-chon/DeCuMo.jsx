import { NUT } from './hangSoBauChon.js'
import NutBam from '../../components/giao-dien/NutBam.jsx'
import BieuMauDeCu from './BieuMauDeCu.jsx'
import { useState } from 'react'
import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_CHU_PHU, LOP_NOI, LOP_TRUONG } from '../../components/giaoDienPhongHop.js'

function DeCuMo({ muc, danhSach, laChuTri, chiXem, dangGui, gui }) {
  const { cuocBau, deCu = [], duocDeCu } = muc
  const [kieu, setKieu] = useState(cuocBau.kieuDeCu === 'MANUAL' ? 'MANUAL' : 'ACCOUNT')
  const [nguoi, setNguoi] = useState('')
  const [tim, setTim] = useState('')
  const [ten, setTen] = useState('')
  const [donVi, setDonVi] = useState('')
  const [chucVu, setChucVu] = useState('')
  const [lyDo, setLyDo] = useState({})
  const [lyDoHuy, setLyDoHuy] = useState('')
  const goc = '/' + cuocBau.cuocBauId
  const choDuyet = deCu.filter((u) => u.trangThai === 'CHO_DUYET')
  const daDeCu = deCu.filter((u) => u.doToiDeCu).length
  const dangMo = cuocBau.trangThaiDeCu === 'DANG_DE_CU'
  if (!cuocBau.choDeCu) return null
  return (
    <section id={'de-cu-' + cuocBau.cuocBauId} tabIndex={-1} className={LOP_NOI + ' space-y-3'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold">Danh sách đề cử</h4>
        <NhanHoSo mau={dangMo ? 'vang' : 'luc'}>
          {dangMo
            ? 'Đang đề cử'
            : cuocBau.trangThaiDeCu === 'DA_HUY'
              ? 'Đã hủy'
              : 'Đã chốt danh sách'}
        </NhanHoSo>
      </div>
      <ul className="space-y-2">
        {deCu.map((u) => (
          <li key={u.ungVienId} className="rounded-lg border border-slate-200 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong>{u.hoTen}</strong>
                <p className={LOP_CHU_PHU}>
                  {[u.donVi, u.chucVu].filter(Boolean).join(' · ')}
                  {u.nguoiDungId == null ? ' · Ngoài hệ thống' : ''}
                </p>
              </div>
              <NhanHoSo
                mau={u.trangThai === 'DA_DUYET' ? 'luc' : u.trangThai === 'TU_CHOI' ? 'do' : 'vang'}
              >
                {{ DA_DUYET: 'Chấp nhận', TU_CHOI: 'Từ chối', CHO_DUYET: 'Chờ duyệt' }[u.trangThai]}
              </NhanHoSo>
            </div>
            <p className={LOP_CHU_PHU}>
              {u.soNguoiDeCu ? u.soNguoiDeCu + ' lượt đề cử' : 'Chủ trì chỉ định'}
              {u.doToiDeCu ? ' · Bạn đã đề cử' : ''}
            </p>
            {u.lyDo && <p>Lý do: {u.lyDo}</p>}
            {laChuTri && !chiXem && dangMo && u.trangThai === 'CHO_DUYET' && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className={NUT}
                  disabled={dangGui}
                  onClick={() => gui(goc + '/de-cu/' + u.ungVienId + '/duyet', { dongY: true })}
                >
                  Chấp nhận
                </button>
                <input
                  className={LOP_TRUONG}
                  placeholder="Lý do từ chối"
                  maxLength={500}
                  value={lyDo[u.ungVienId] ?? ''}
                  onChange={(e) => setLyDo((old) => ({ ...old, [u.ungVienId]: e.target.value }))}
                />
                <NutBam
                  type="button"
                  kieu="phu"
                  disabled={dangGui || !lyDo[u.ungVienId]?.trim()}
                  onClick={() =>
                    gui(goc + '/de-cu/' + u.ungVienId + '/duyet', {
                      dongY: false,
                      lyDo: lyDo[u.ungVienId],
                    })
                  }
                >
                  Từ chối
                </NutBam>
              </div>
            )}
          </li>
        ))}
      </ul>
      {!deCu.length && <p>Chưa có ứng viên.</p>}
      {cuocBau.lyDoHuyDeCu && <p>Lý do hủy: {cuocBau.lyDoHuyDeCu}</p>}
      {!chiXem && dangMo && duocDeCu && (
        <BieuMauDeCu
          gui={gui}
          goc={goc}
          kieu={kieu}
          nguoi={nguoi}
          ten={ten}
          donVi={donVi}
          chucVu={chucVu}
          setNguoi={setNguoi}
          setTen={setTen}
          setDonVi={setDonVi}
          setChucVu={setChucVu}
          dangGui={dangGui}
          daDeCu={daDeCu}
          cuocBau={cuocBau}
          setKieu={setKieu}
          tim={tim}
          setTim={setTim}
          danhSach={danhSach}
          NUT={NUT}
        />
      )}
      {dangMo && laChuTri && !chiXem && (
        <button
          type="button"
          className={NUT}
          disabled={dangGui || choDuyet.length > 0 || !deCu.some((u) => u.trangThai === 'DA_DUYET')}
          onClick={() => gui(goc + '/chot-de-cu')}
        >
          Chốt danh sách và tạo vòng 1
        </button>
      )}
      {dangMo && laChuTri && !chiXem && (
        <div className="flex flex-wrap gap-2">
          <input
            className={LOP_TRUONG}
            placeholder="Lý do hủy lượt đề cử"
            maxLength={500}
            value={lyDoHuy}
            onChange={(e) => setLyDoHuy(e.target.value)}
          />
          <NutBam
            type="button"
            kieu="phu"
            disabled={dangGui || !lyDoHuy.trim()}
            onClick={() => gui(goc + '/huy-de-cu', { lyDo: lyDoHuy })}
          >
            Hủy đề cử
          </NutBam>
        </div>
      )}
      {dangMo && laChuTri && choDuyet.length > 0 && (
        <p className={LOP_CHU_PHU}>Cần xử lý {choDuyet.length} đề cử trước khi chốt.</p>
      )}
    </section>
  )
}

export { DeCuMo }
