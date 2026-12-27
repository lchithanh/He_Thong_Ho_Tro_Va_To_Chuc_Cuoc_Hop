import { useCallback, useEffect, useMemo, useState } from 'react'
import AlertTriangle from 'lucide-react/dist/esm/icons/alert-triangle.mjs'
import CheckCircle2 from 'lucide-react/dist/esm/icons/check-circle-2.mjs'
import CircleHelp from 'lucide-react/dist/esm/icons/circle-help.mjs'
import FileSearch from 'lucide-react/dist/esm/icons/file-search.mjs'
import RefreshCw from 'lucide-react/dist/esm/icons/refresh-cw.mjs'
import Search from 'lucide-react/dist/esm/icons/search.mjs'
import ShieldCheck from 'lucide-react/dist/esm/icons/shield-check.mjs'
import apiClient from '../../api/apiClient.js'

const DINH_DANG_SO = new Intl.NumberFormat('vi-VN')
const NHAN_VAN_DE = {
  THIEU_DUONG_DAN: 'Thiếu đường dẫn',
  THIEU_TEP: 'Không tìm thấy tệp',
  DUONG_DAN_KHONG_HOP_LE: 'Đường dẫn không hợp lệ',
  SAI_KICH_THUOC: 'Sai dung lượng',
  KHONG_DOC_DUOC: 'Không đọc được tệp',
  KHONG_RO_NHOM_TEP: 'Chưa phân loại',
}
const DINH_DANG_DUNG_LUONG = (bytes) => {
  if (bytes == null) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 ** 2).toFixed(2)} MB`
}

export default function DoiSoatKhoTep({ token }) {
  const [baoCao, setBaoCao] = useState(null)
  const [dangTai, setDangTai] = useState(false)
  const [loi, setLoi] = useState('')
  const [tuKhoa, setTuKhoa] = useState('')
  const [maVanDe, setMaVanDe] = useState('TAT_CA')
  const [lanTai, setLanTai] = useState(0)

  const taiBaoCao = useCallback(
    async (signal) => {
      setDangTai(true)
      setLoi('')
      try {
        const response = await apiClient.get('/api/admin/kho-tep/doi-soat', {
          token,
          signal,
          thongBaoLoi: 'Không tải được báo cáo đối soát kho tệp.',
        })
        const data = response.data
        setBaoCao(data)
      } catch (error) {
        if (error.name !== 'AbortError') {
          setLoi(
            error.status === 401
              ? 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng xuất và đăng nhập lại.'
              : error.status === 403
                ? 'Tài khoản hiện tại không có quyền đối soát kho tệp.'
                : error.message || 'Không thể kết nối đến máy chủ.',
          )
        }
      } finally {
        if (!signal?.aborted) setDangTai(false)
      }
    },
    [token],
  )

  useEffect(() => {
    const controller = new AbortController()
    taiBaoCao(controller.signal)
    return () => controller.abort()
  }, [taiBaoCao, lanTai])

  const chiTiet = useMemo(() => baoCao?.chiTiet ?? [], [baoCao?.chiTiet])
  const danhSachLoc = useMemo(() => {
    const q = tuKhoa.trim().toLocaleLowerCase('vi')
    return chiTiet.filter((item) => {
      const dungMa = maVanDe === 'TAT_CA' || item.maVanDe === maVanDe
      const noiDung = [item.tenFile, item.duongDanLuu, item.taiLieuId, item.cuocHopId, item.moTa]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase('vi')
      return dungMa && (!q || noiDung.includes(q))
    })
  }, [chiTiet, maVanDe, tuKhoa])

  const thongKeVanDe = Object.entries(baoCao?.thongKeVanDe ?? {}).sort(([a], [b]) =>
    (NHAN_VAN_DE[a] || a).localeCompare(NHAN_VAN_DE[b] || b, 'vi'),
  )

  return (
    <div className="adm-page grid min-w-0 gap-5">
      <header className="adm-page-title flex flex-wrap items-center justify-between gap-[13px]">
        <div>
          <h1>Đối soát kho tệp</h1>
          <p>Kiểm tra metadata tài liệu trong hệ thống với tệp đang lưu trên máy chủ.</p>
        </div>
        <button
          type="button"
          className="adm-btn adm-primary"
          onClick={() => setLanTai((n) => n + 1)}
          disabled={dangTai}
        >
          <RefreshCw size={16} className={dangTai ? 'adm-spin' : ''} />{' '}
          {dangTai ? 'Đang đối soát…' : 'Đối soát lại'}
        </button>
      </header>

      <div className="adm-feedback m-0 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border border-transparent px-3 py-[9px] adm-feedback-info">
        <ShieldCheck size={18} />
        <span>
          <strong>Chế độ chỉ đọc.</strong> Báo cáo chỉ kiểm tra dữ liệu; không tự động sửa database,
          xóa hoặc di chuyển tệp.
        </span>
      </div>

      {loi && (
        <p
          className="adm-feedback m-0 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border border-transparent px-3 py-[9px] adm-error"
          role="alert"
        >
          {loi}
        </p>
      )}

      <section className="adm-stat-grid adm-file-stats" aria-label="Kết quả đối soát">
        <article className="adm-stat">
          <span className="adm-stat-top">
            <span className="adm-tile-icon" data-mau="lam">
              <FileSearch size={20} />
            </span>
          </span>
          <span className="adm-stat-label">Tổng bản ghi đã kiểm tra</span>
          <span className="adm-stat-value">
            {baoCao ? DINH_DANG_SO.format(baoCao.tongSoBanGhi) : '—'}
          </span>
          <span className="adm-stat-note">Trong bảng tài liệu cuộc họp</span>
        </article>
        <article className="adm-stat">
          <span className="adm-stat-top">
            <span className="adm-tile-icon" data-mau="xanh">
              <CheckCircle2 size={20} />
            </span>
          </span>
          <span className="adm-stat-label">Tệp hợp lệ</span>
          <span className="adm-stat-value">{baoCao ? DINH_DANG_SO.format(baoCao.hopLe) : '—'}</span>
          <span className="adm-stat-note">Đường dẫn và tệp được xác minh</span>
        </article>
        <article className="adm-stat">
          <span className="adm-stat-top">
            <span className="adm-tile-icon" data-mau="vang">
              <AlertTriangle size={20} />
            </span>
          </span>
          <span className="adm-stat-label">Cần kiểm tra</span>
          <span className="adm-stat-value">
            {baoCao ? DINH_DANG_SO.format(baoCao.canKiemTra) : '—'}
          </span>
          <span className="adm-stat-note">Có vấn đề cần quản trị viên xem xét</span>
        </article>
        <article className="adm-stat">
          <span className="adm-stat-top">
            <span className="adm-tile-icon" data-mau="tim">
              <ShieldCheck size={20} />
            </span>
          </span>
          <span className="adm-stat-label">Phạm vi kiểm tra</span>
          <span className="adm-file-scope">Chỉ đọc</span>
          <span className="adm-stat-note">Không thay đổi dữ liệu gốc</span>
        </article>
      </section>

      {thongKeVanDe.length > 0 && (
        <section className="adm-surface min-w-0 rounded-[14px] border border-[var(--adm-line)] bg-[var(--adm-surface)]">
          <div className="adm-section-heading">
            <h2>Phân loại vấn đề</h2>
          </div>
          <div className="adm-file-issue-list">
            {thongKeVanDe.map(([ma, soLuong]) => (
              <button
                type="button"
                key={ma}
                className="adm-file-issue"
                aria-pressed={maVanDe === ma}
                onClick={() => setMaVanDe((current) => (current === ma ? 'TAT_CA' : ma))}
              >
                <span>{NHAN_VAN_DE[ma] || ma}</span>
                <strong>{DINH_DANG_SO.format(soLuong)}</strong>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="adm-surface min-w-0 rounded-[14px] border border-[var(--adm-line)] bg-[var(--adm-surface)]">
        <div className="adm-section-heading adm-file-table-heading">
          <div>
            <h2>Chi tiết bản ghi cần kiểm tra</h2>
            <p className="adm-muted">
              Chỉ liệt kê bản ghi có vấn đề trong phạm vi đối soát hiện tại.
            </p>
          </div>
        </div>
        <div className="adm-toolbar">
          <label className="adm-search flex w-[min(100%,290px)] items-center gap-2 rounded-lg border border-[var(--adm-line)] bg-white px-2.5 text-[var(--adm-muted)]">
            <Search size={16} />
            <input
              value={tuKhoa}
              onChange={(event) => setTuKhoa(event.target.value)}
              placeholder="Tìm tên tệp, mã tài liệu, đường dẫn…"
            />
          </label>
          <select
            className="adm-input adm-filter"
            value={maVanDe}
            onChange={(event) => setMaVanDe(event.target.value)}
          >
            <option value="TAT_CA">Tất cả vấn đề</option>
            {thongKeVanDe.map(([ma]) => (
              <option key={ma} value={ma}>
                {NHAN_VAN_DE[ma] || ma}
              </option>
            ))}
          </select>
          <span className="adm-result">{DINH_DANG_SO.format(danhSachLoc.length)} kết quả</span>
        </div>
        <div className="adm-table-scroll">
          <table className="adm-table adm-file-table">
            <thead>
              <tr>
                <th>Mã tài liệu / cuộc họp</th>
                <th>Tên tệp</th>
                <th>Vấn đề</th>
                <th>Dung lượng DB</th>
                <th>Dung lượng thực</th>
                <th>Đường dẫn lưu</th>
              </tr>
            </thead>
            <tbody>
              {danhSachLoc.map((item) => (
                <tr key={item.taiLieuId}>
                  <td>
                    <strong>#{item.taiLieuId}</strong>
                    <small>Cuộc họp: {item.cuocHopId ?? '—'}</small>
                  </td>
                  <td>
                    <strong>{item.tenFile || 'Chưa có tên'}</strong>
                    <small>{item.loaiTaiLieu || 'Chưa phân loại'}</small>
                  </td>
                  <td>
                    <span className="adm-status" data-mau="do">
                      {NHAN_VAN_DE[item.maVanDe] || item.maVanDe}
                    </span>
                    <small>{item.moTa}</small>
                  </td>
                  <td>{DINH_DANG_DUNG_LUONG(item.kichThuocDatabase)}</td>
                  <td>{DINH_DANG_DUNG_LUONG(item.kichThuocThucTe)}</td>
                  <td className="adm-file-path">{item.duongDanLuu || '—'}</td>
                </tr>
              ))}
              {!dangTai && danhSachLoc.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <p className="adm-empty">
                      {baoCao
                        ? chiTiet.length
                          ? 'Không có kết quả phù hợp bộ lọc.'
                          : 'Không phát hiện bản ghi có vấn đề trong phạm vi kiểm tra.'
                        : 'Chưa có dữ liệu đối soát.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <p className="adm-muted adm-file-footnote">
        <CircleHelp size={14} /> Phạm vi hiện tại: các bản ghi trong bảng tai_lieu_cuoc_hop thuộc 5
        nhóm tài liệu đã cấu hình. Các kho tệp riêng khác chưa nằm trong báo cáo này.
      </p>
    </div>
  )
}
