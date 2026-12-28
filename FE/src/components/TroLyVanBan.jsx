import { soSanhVanBan } from '../utils/soSanhVanBan.js'
import { ChoSoanThao } from './TrangThaiCho.jsx'
import { useState } from 'react'
import apiClient from '../api/apiClient.js'

export default function TroLyVanBan({
  cuocHopId,
  token,
  loai,
  onChen,
  disabled,
  nhanChen,
  noiDungDangSoan,
}) {
  const [nguon, setNguon] = useState(null)
  const [goiY, setGoiY] = useState(null)
  const [loi, setLoi] = useState('')
  const [dangTai, setDangTai] = useState(false)
  const [soSanh, setSoSanh] = useState(false)
  const id = cuocHopId + '|' + loai
  const banNguon = nguon?.id === id ? nguon.k : null
  const banGoiY = goiY?.id === id ? goiY.k : null
  async function tao(dungAi) {
    if (
      dungAi &&
      (!banNguon?.aiSanSang ||
        !window.confirm(
          `Gửi dữ liệu đã xem${banNguon.bienBanThamChieu ? ' gồm biên bản hiện hành (các khối kết quả trùng nhau chỉ gửi một lần)' : ''} tới ${banNguon.dichVu}? Chỉ tiếp tục nếu bạn có quyền chia sẻ các nội dung này.`,
        ))
    )
      return
    setSoSanh(false)
    setDangTai(true)
    setLoi('')
    setGoiY(null)
    if (!dungAi) setNguon(null)
    try {
      const k = await (
        await apiClient.post(
          `/api/cuoc-hop/${cuocHopId}/tro-ly-van-ban`,
          { loai, dungAi, maNguon: dungAi ? banNguon.maNguon : null },
          { token, thongBaoLoi: 'Không thể tạo bản gợi ý.' },
        )
      ).data
      if (dungAi) setGoiY({ id, k })
      else setNguon({ id, k })
    } catch (e) {
      setLoi(
        e.status >= 500 || /PreparedStatement|bad SQL|JDBC|SQLException/i.test(e.message)
          ? 'Không thể tổng hợp nguồn hoặc tạo gợi ý. Hãy thử lại hoặc báo quản trị viên.'
          : e.message,
      )
      if (dungAi && e.status === 409) {
        setNguon(null)
        setGoiY(null)
      }
    } finally {
      setDangTai(false)
    }
  }
  return (
    <section className="em-assistant space-y-3 rounded-lg border p-3">
      <h4 className="font-semibold">Trợ lý soạn văn bản</h4>
      <p className="text-xs text-slate-600">
        Xem nguồn nội bộ trước khi chọn gửi AI. Gợi ý AI được lưu vào lịch sử riêng của bạn. Bạn
        quyết định nội dung đưa vào bản nháp.
      </p>
      <button
        type="button"
        disabled={disabled || dangTai}
        className="em-action"
        onClick={() => tao(false)}
      >
        1. Tổng hợp và xem nguồn
      </button>
      {dangTai && <ChoSoanThao dungAi={Boolean(banNguon)} />}
      {loi && (
        <p role="alert" className="text-rose-700">
          {loi}
        </p>
      )}
      {banNguon && (
        <div className="space-y-2">
          <strong>Dữ liệu nguồn được phép xem</strong>
          {banNguon.bienBanThamChieu && (
            <details open className="rounded border p-2">
              <summary className="cursor-pointer font-semibold">
                Biên bản đã duyệt dùng cho AI
              </summary>
              <p className="my-1 text-xs">
                Phần này chỉ dùng làm căn cứ. Nút chèn nguồn bên dưới không sao chép toàn văn biên
                bản.
              </p>
              <pre className="max-h-60 overflow-auto whitespace-pre-wrap break-words text-sm">
                {banNguon.bienBanThamChieu}
              </pre>
            </details>
          )}
          <pre
            hidden={!banNguon.noiDung}
            className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded border bg-white p-3 text-sm"
          >
            {banNguon.noiDung}
          </pre>
          {banNguon.nguon.length > 0 && (
            <p className="text-xs">Nguồn: {banNguon.nguon.join(' · ')}</p>
          )}
          <p className="text-xs text-slate-600">{banNguon.canhBao}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="em-action"
              hidden={!banNguon.noiDung}
              disabled={disabled || dangTai || !banNguon.noiDung}
              onClick={(e) => onChen(e, banNguon.noiDung)}
            >
              {nhanChen || 'Chèn nguồn vào bản nháp'}
            </button>
            <button
              type="button"
              className="em-action"
              disabled={disabled || dangTai || !banNguon.aiSanSang}
              onClick={() => tao(true)}
            >
              2. Soạn bằng {banNguon.dichVu || 'AI'}
            </button>
          </div>
        </div>
      )}
      {banNguon && (
        <details className="rounded border p-2 text-sm">
          <summary className="cursor-pointer font-semibold">
            Lịch sử dự thảo của tôi · 5 lần gần nhất
          </summary>
          {(banGoiY?.lichSu ?? banNguon.lichSu ?? []).map((m) => (
            <details key={m.id} className="mt-2 border-t pt-2">
              <summary className="cursor-pointer">
                #{m.id} · {new Date(m.lucTao).toLocaleString('vi-VN')} ·{' '}
                {m.maNguon === banNguon.maNguon ? 'Khớp nguồn vừa xem' : 'Nguồn đã thay đổi'}
              </summary>
              <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words">
                {m.noiDung}
              </pre>
              {m.maNguon === banNguon.maNguon && (
                <button
                  type="button"
                  className="em-action"
                  disabled={disabled || dangTai}
                  onClick={(e) => onChen(e, m.noiDung)}
                >
                  Dùng lại dự thảo
                </button>
              )}
            </details>
          ))}
          {!(banGoiY?.lichSu ?? banNguon.lichSu)?.length && <p>Chưa có gợi ý đã lưu.</p>}
        </details>
      )}
      {banGoiY && (
        <div className="space-y-2">
          <strong>Dự thảo AI — cần kiểm tra lại</strong>
          {banGoiY.canhBao && (
            <p role="status" className="whitespace-pre-wrap rounded bg-amber-50 p-3 text-sm text-amber-900">
              <strong>Lưu ý cho thư ký</strong>{'\n'}
              {banGoiY.canhBao}
            </p>
          )}
          {noiDungDangSoan && (
            <details onToggle={(e) => setSoSanh(e.currentTarget.open)}>
              <summary className="cursor-pointer text-sm font-semibold">
                So sánh với nội dung đang soạn
              </summary>
              {soSanh && <ThayDoi ai={banGoiY.noiDung} nhap={noiDungDangSoan} />}
            </details>
          )}
          <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded border bg-white p-3 text-sm">
            {banGoiY.noiDung}
          </pre>
          <button
            type="button"
            className="em-action"
            disabled={disabled || dangTai}
            onClick={(e) => onChen(e, banGoiY.noiDung)}
          >
            {nhanChen || 'Chèn bản dự thảo AI'}
          </button>
        </div>
      )}
    </section>
  )
}

function ThayDoi({ ai, nhap }) {
  const dong = soSanhVanBan(ai, nhap).filter((d) => d.loai !== 'giong')
  return (
    <div className="max-h-64 overflow-auto whitespace-pre-wrap break-words text-sm">
      <p className="text-xs">− Chỉ có trong gợi ý AI · + Chỉ có trong bản đang soạn</p>
      {!dong.length && <p>Hai nội dung giống nhau.</p>}
      {dong.slice(0, 300).map((d, i) =>
        d.loai === 'them' ? (
          <p key={i} className="bg-emerald-50 text-emerald-900">
            + {d.noiDung}
          </p>
        ) : (
          <p key={i} className="bg-rose-50 text-rose-900">
            − {d.noiDung}
          </p>
        ),
      )}
      {dong.length > 300 && <p>Đang hiển thị 300/{dong.length} dòng thay đổi.</p>}
    </div>
  )
}
