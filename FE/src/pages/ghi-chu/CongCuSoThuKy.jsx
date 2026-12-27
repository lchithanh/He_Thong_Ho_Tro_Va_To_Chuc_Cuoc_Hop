import NotebookPen from 'lucide-react/dist/esm/icons/notebook-pen.mjs'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import Mic from 'lucide-react/dist/esm/icons/mic.mjs'
import LayoutDashboard from 'lucide-react/dist/esm/icons/layout-dashboard.mjs'
import History from 'lucide-react/dist/esm/icons/history.mjs'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import Vote from 'lucide-react/dist/esm/icons/vote.mjs'
import Award from 'lucide-react/dist/esm/icons/award.mjs'

export function CongCuSoThuKy({
  ds,
  sanSang,
  chot,
  nguoiDangGhi,
  doiNguoi,
  focusNhap,
  congCuHienTai,
  setMucCongCu,
  xemTruoc,
  nhatKy,
  danhSach,
  onMoMuc,
  mucDuocMo,
  setTapTrung,
  congCuDuocMo,
  coNghiQuyet,
}) {
  return (
    <nav
      aria-label="Không gian ghi chú và nguồn dữ liệu"
      className="so-tay-nguon border-slate-200 phong-toi:border-phong-vien bg-white phong-toi:bg-phong-mat p-3 text-sm"
    >
      <h4 className="px-2 pb-2 text-xs font-bold uppercase">Thành viên dự họp ({ds.length})</h4>
      <p className="px-2 pb-2 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
        Đang có mặt:{' '}
        {ds.filter((n) => n.trangThaiThamDu === 'CO_MAT' && !n.thoiGianRoiCuocHop).length}/
        {ds.length} thành viên nội bộ
      </p>
      <ul className="em-notebook-members">
        {ds.map((member) => (
          <li key={member.nguoiDungId ?? member.hoTen}>
            <button
              type="button"
              className="so-tay-lien-ket"
              disabled={!sanSang || chot}
              aria-pressed={nguoiDangGhi === member.hoTen}
              onClick={() => {
                doiNguoi(member.hoTen)
                focusNhap()
              }}
            >
              <Users size={14} />
              <span>{member.hoTen}</span>
              <small>
                {member.thoiGianRoiCuocHop
                  ? 'Đã rời'
                  : member.trangThaiThamDu === 'CO_MAT'
                    ? 'Có mặt'
                    : member.trangThaiThamDu === 'VANG_MAT'
                      ? 'Vắng mặt'
                      : 'Chưa điểm danh'}
              </small>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="so-tay-lien-ket"
        aria-pressed={congCuHienTai === 'ai'}
        onClick={() => setMucCongCu('ai')}
      >
        <Mic size={17} /> Ghi âm &amp; AI
      </button>
      <details>
        <summary className="cursor-pointer px-2 py-2 font-semibold">Công cụ cuộc họp</summary>
        <button
          type="button"
          aria-pressed={xemTruoc}
          onClick={() => {
            setMucCongCu('bien-ban')
            focusNhap()
          }}
          className="so-tay-lien-ket"
        >
          <LayoutDashboard size={17} /> Tổng hợp ghi chú
        </button>
        <button
          type="button"
          onClick={() => nhatKy.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })}
          className="so-tay-lien-ket"
        >
          <History size={17} /> Nhật ký ghi chú{' '}
          <span className="ml-auto text-xs tabular-nums text-slate-500 phong-toi:text-phong-chu-phu">
            {danhSach?.length ?? '—'}
          </span>
        </button>
        <button
          type="button"
          aria-pressed={congCuHienTai === 'thong-tin'}
          className="so-tay-lien-ket"
          onClick={() => setMucCongCu('thong-tin')}
        >
          <FileText size={17} /> Thông tin họp
        </button>
        {onMoMuc && mucDuocMo.includes('diem-danh') && (
          <button
            type="button"
            className="so-tay-lien-ket"
            onClick={() => {
              setTapTrung(false)
              onMoMuc('diem-danh')
            }}
          >
            <Users size={17} /> Điểm danh
          </button>
        )}
        {congCuDuocMo.includes('bieu-quyet') && (
          <button
            type="button"
            aria-pressed={congCuHienTai === 'bieu-quyet'}
            className="so-tay-lien-ket"
            onClick={() => setMucCongCu('bieu-quyet')}
          >
            <Vote size={17} /> Biểu quyết
          </button>
        )}
        {congCuDuocMo.includes('bau-chon') && (
          <button
            type="button"
            aria-pressed={congCuHienTai === 'bau-chon'}
            className="so-tay-lien-ket"
            onClick={() => setMucCongCu('bau-chon')}
          >
            <Award size={17} /> Bầu chọn
          </button>
        )}
        {coNghiQuyet ? (
          <button
            type="button"
            className="so-tay-lien-ket"
            aria-pressed={congCuHienTai === 'nghi-quyet'}
            onClick={() => setMucCongCu('nghi-quyet')}
          >
            <FileText size={17} /> Nghị quyết
          </button>
        ) : (
          onMoMuc &&
          mucDuocMo.includes('nghi-quyet') && (
            <button
              type="button"
              className="so-tay-lien-ket"
              onClick={() => {
                setTapTrung(false)
                onMoMuc('nghi-quyet')
              }}
            >
              <FileText size={17} /> Nghị quyết
            </button>
          )
        )}
        <div className="so-tay-nguon-nhom mt-3 border-t border-slate-200 phong-toi:border-phong-vien pt-3">
          <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500 phong-toi:text-phong-chu-phu">
            Nguồn dữ liệu cuộc họp
          </p>
          <button type="button" onClick={focusNhap} disabled={!sanSang} className="so-tay-lien-ket">
            <NotebookPen size={17} /> Ghi chú thư ký{' '}
            <span className="ml-auto text-xs tabular-nums text-slate-500 phong-toi:text-phong-chu-phu">
              {danhSach?.length ?? '—'}
            </span>
          </button>
          {onMoMuc && mucDuocMo.includes('tai-lieu') && (
            <button
              type="button"
              className="so-tay-lien-ket"
              onClick={() => {
                setTapTrung(false)
                onMoMuc('tai-lieu')
              }}
            >
              <FileText size={17} /> Hồ sơ và tài liệu
            </button>
          )}
          <p className="px-2 pt-3 text-xs leading-5 text-slate-500 phong-toi:text-phong-chu-phu">
            Dự thảo cập nhật từ ghi chú đã lưu.
          </p>
        </div>
      </details>
    </nav>
  )
}
