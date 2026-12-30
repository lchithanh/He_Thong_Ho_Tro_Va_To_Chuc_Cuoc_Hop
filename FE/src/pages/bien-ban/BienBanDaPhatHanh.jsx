import { useState, useRef, useEffect } from 'react'
import HieuLucVanBan from '../../components/HieuLucVanBan.jsx'
import { nhanHieuLuc } from '../../components/nhanHieuLuc.js'
import BanXemTruocVanBan from '../van-ban/BanXemTruocVanBan.jsx'
import ChiaKhungVanBan from '../van-ban/ChiaKhungVanBan.jsx'
import TaiLieuKetLuan from '../ket-luan/TaiLieuKetLuan.jsx'
import SoSanhPhienBan from '../../components/SoSanhPhienBan.jsx'
import { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'

const tabs = [
  ['tep', 'Tệp & điều chỉnh'],
  ['thong-tin', 'Thông tin'],
  ['lich-su', 'Lịch sử'],
  ['nguon', 'Ghi chú gốc'],
]
const date = (d) => (d ? new Date(d).toLocaleString('vi-VN') : 'Chưa ghi nhận')
export default function BienBanDaPhatHanh({
  bienBan,
  cuocHopId,
  token,
  tenChuTri,
  phienBan,
  loiPhienBan,
  ghiChuGoc,
  loiGhiChuGoc,
  lanTai,
  onTaiLai,
  onTaiGhiChu,
}) {
  const [tab, setTab] = useState('tep')
  const [toanManHinh, setToanManHinh] = useState(false)
  const [loi, setLoi] = useState('')
  const root = useRef(null)
  useEffect(() => {
    const change = () => setToanManHinh(document.fullscreenElement === root.current)
    document.addEventListener('fullscreenchange', change)
    return () => document.removeEventListener('fullscreenchange', change)
  }, [])
  const hl = bienBan.hieuLuc,
    thuHoi = hl?.trangThai === 'DA_THU_HOI'
  const title = hl?.tieuDe ?? bienBan.tieuDe
  // A withdrawn effective version must not fall back to the previously issued content.
  const content = thuHoi
    ? 'Văn bản đã thu hồi. Nội dung bản trước chỉ dùng để tra cứu lịch sử.'
    : hl
      ? hl.noiDung
      : bienBan.noiDungChinhThuc
  const status = nhanHieuLuc(bienBan, 'Đã phát hành')
  return (
    <section ref={root} className="em-published-minutes">
      <header className="em-published-heading">
        <div className="min-w-0">
          <p className="text-xs font-semibold">Biên bản #{bienBan.bienBanId}</p>
          <h3 className="text-lg font-bold break-words">{title}</h3>
          <p className="text-xs mt-1">
            {status} · Phát hành {date(bienBan.ngayPhatHanh)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onTaiLai} className="em-action">
            Làm mới
          </button>
          {document.fullscreenEnabled && (
            <button
              type="button"
              className="em-action"
              onClick={async () => {
                try {
                  if (document.fullscreenElement === root.current) await document.exitFullscreen()
                  else await root.current?.requestFullscreen()
                } catch {
                  setLoi('Không thể mở toàn màn hình.')
                }
              }}
            >
              {toanManHinh ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            </button>
          )}
        </div>
        {loi && (
          <p role="alert" className="text-xs">
            {loi}
          </p>
        )}
      </header>
      {thuHoi && (
        <p role="alert" className="rounded border border-rose-300 p-3 text-rose-700">
          Đã thu hồi. Không sử dụng làm văn bản hiện hành.
        </p>
      )}
      <ChiaKhungVanBan className="em-published-grid" tyLeMacDinh={69} khoaLuu="bien-ban-phat-hanh">
        <div className="min-w-0">
          <BanXemTruocVanBan
            token={token}
            key={hl?.phienBan ?? bienBan.bienBanId}
            cheDoDoc
            vanBanDaPhatHanh
            tenLoai="Biên bản cuộc họp"
            tieuDe={title}
            noiDung={content}
            trangThai={status}
            tenNguoiKy={tenChuTri}
            ngayPhatHanh={hl?.lichSu?.at(-1)?.thoiDiem ?? bienBan.ngayPhatHanh}
          />
        </div>
        <aside className="em-published-side">
          <nav aria-label="Hồ sơ văn bản phát hành" className="em-bb-tabs">
            {tabs.map(([id, label]) => (
              <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </nav>
          <div className="em-published-side-body">
            <div hidden={tab !== 'tep'} className="space-y-3">
              <HieuLucVanBan
                vanBan={bienBan}
                token={token}
                cuocHopId={cuocHopId}
                loai="bien-ban"
                onDaXuLy={onTaiLai}
              />
              <details className="em-document-tools">
                <summary>Tệp đính kèm gốc</summary>
                <TaiLieuKetLuan
                  loai="bien-ban"
                  cuocHopId={cuocHopId}
                  token={token}
                  choPhepTaiLen={false}
                  phienLamMoi={lanTai}
                />
              </details>
            </div>
            <div hidden={tab !== 'thong-tin'}>
              <dl className="space-y-3 text-sm">
                {[
                  ['Người soạn', bienBan.tenNguoiSoan],
                  ['Người duyệt', bienBan.tenNguoiDuyet],
                  ['Ngày soạn', date(bienBan.ngaySoan)],
                  ['Ngày trình', date(bienBan.ngayTrinhDuyet)],
                  ['Ngày duyệt', date(bienBan.ngayDuyet)],
                  ['Ngày phát hành', date(bienBan.ngayPhatHanh)],
                ].map(([label, value]) => (
                  <div key={label} className="border-b pb-2">
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="font-semibold">{value || 'Chưa ghi nhận'}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div hidden={tab !== 'lich-su'} className="space-y-3">
              <h4 className="font-semibold">Lịch sử soạn và duyệt · {phienBan.length} bản</h4>
              {loiPhienBan && <p role="alert">{loiPhienBan}</p>}
              <SoSanhPhienBan phienBan={phienBan} />
              {phienBan.map((muc) => (
                <details key={muc.phienBanId} className="em-document-tools">
                  <summary>
                    Phiên bản {muc.soPhienBan}
                    {muc.ghiChuThayDoi ? ' · ' + muc.ghiChuThayDoi : ''}
                  </summary>
                  <NoiDungSoanThao noiDung={muc.noiDung} />
                </details>
              ))}
              <p className="text-xs">
                Lịch sử điều chỉnh sau phát hành nằm trong tab Tệp & điều chỉnh.
              </p>
            </div>
            <div hidden={tab !== 'nguon'} className="space-y-2">
              <h4 className="font-semibold">Nhật ký ghi chú · Chỉ đọc</h4>
              {loiGhiChuGoc && (
                <p role="alert">
                  {loiGhiChuGoc}{' '}
                  <button type="button" className="underline" onClick={onTaiGhiChu}>
                    Tải lại ghi chú
                  </button>
                </p>
              )}
              {!loiGhiChuGoc && ghiChuGoc === null && <p>Đang tải…</p>}
              {ghiChuGoc?.length === 0 && <p>Chưa có ghi chú.</p>}
              {ghiChuGoc?.map((g) => (
                <article key={g.ghiChuId} className="border-b py-2 text-sm">
                  <strong>{g.nguoiPhatBieu || 'Chưa chỉ định'}</strong>
                  <p className="whitespace-pre-wrap">{g.yKienChinh}</p>
                  <p className="whitespace-pre-wrap">{g.noiDungChot}</p>
                </article>
              ))}
            </div>
          </div>
        </aside>
      </ChiaKhungVanBan>
    </section>
  )
}
