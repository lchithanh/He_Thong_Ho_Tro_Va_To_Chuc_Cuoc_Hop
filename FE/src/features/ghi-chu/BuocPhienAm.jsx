import { aiApi } from '../../api/aiApi.js'
import PhienAmHieuChinh from './PhienAmHieuChinh.jsx'
import { buttons, field } from './styles.js'

export function BuocPhienAm({
  buocHienTai,
  danhSachPhienAm,
  mucDaChon,
  dangXuLy,
  dangSua,
  chonPhienAm,
  phienAmDangChon,
  hienBanGoc,
  setHienBanGoc,
  banNhap,
  setBanNhap,
  thucHienTacVu,
  cuocHopId,
  token,
  taiLaiDuLieu,
  setDangSua,
  setThongBao,
  onChenGhiChu,
  moChenGhiChu,
  dangGhiAm,
  hop,
  setKetQuaAI,
  setBuocHienTai,
  setTabKetQua,
  setLichSu,
}) {
  return (
    <section hidden={buocHienTai !== 'phien-am'} className="space-y-3">
      <h4 className="font-semibold">Phiên âm</h4>
      {!danhSachPhienAm.length && (
        <p className="text-sm text-slate-500">
          Chưa có phiên âm. Tải bản ghi và phiên âm ở mục Ghi âm.
        </p>
      )}
      <select
        className={field}
        value={mucDaChon ?? ''}
        disabled={!!dangXuLy || dangSua}
        onChange={(e) => chonPhienAm(Number(e.target.value))}
      >
        <option value="" disabled>
          Chọn phiên âm
        </option>
        {danhSachPhienAm.map((t) => (
          <option key={t.phienAmId} value={t.phienAmId}>
            #{t.phienAmId} · V{t.phienBan}
          </option>
        ))}
      </select>
      {buocHienTai === 'phien-am' && phienAmDangChon && (
        <>
          <p className="text-xs text-teal-700">
            Phiên âm #{phienAmDangChon.phienAmId} · V{phienAmDangChon.phienBan} · Đã lưu
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={hienBanGoc}
              className={hienBanGoc ? buttons.primary : buttons.secondary}
              disabled={dangSua}
              onClick={() => setHienBanGoc(true)}
            >
              Bản gốc
            </button>
            <button
              type="button"
              aria-pressed={!hienBanGoc}
              className={!hienBanGoc ? buttons.primary : buttons.secondary}
              disabled={dangSua}
              onClick={() => setHienBanGoc(false)}
            >
              Bản hiện tại
            </button>
          </div>
          {dangSua ? (
            <>
              <textarea
                className={field}
                rows={8}
                maxLength={200000}
                value={banNhap}
                onChange={(e) => setBanNhap(e.target.value)}
              />
              <div className="space-y-1">
                <h5 className="text-xs font-semibold">Xem trước phần hiệu chỉnh</h5>
                <PhienAmHieuChinh goc={phienAmDangChon.noiDungGoc} hienTai={banNhap} />
              </div>
              <button
                type="button"
                className={buttons.primary}
                disabled={!!dangXuLy || !banNhap.trim()}
                onClick={() =>
                  thucHienTacVu('Đang lưu…', async () => {
                    await aiApi.edit(
                      cuocHopId,
                      token,
                      phienAmDangChon.phienAmId,
                      phienAmDangChon.phienBan,
                      banNhap,
                    )
                    await taiLaiDuLieu()
                    setDangSua(false)
                    setHienBanGoc(false)
                    setThongBao('Đã lưu hiệu chỉnh')
                  })
                }
              >
                Lưu hiệu chỉnh
              </button>
              <button type="button" disabled={!!dangXuLy} onClick={() => setDangSua(false)}>
                Hủy
              </button>
            </>
          ) : (
            <>
              {!hienBanGoc && phienAmDangChon.noiDungHieuChinh ? (
                <PhienAmHieuChinh
                  goc={phienAmDangChon.noiDungGoc}
                  hienTai={phienAmDangChon.noiDungHieuChinh}
                />
              ) : (
                <p className="max-h-72 overflow-auto whitespace-pre-wrap break-words border p-2">
                  {phienAmDangChon.noiDungGoc}
                </p>
              )}
              <button
                type="button"
                className={buttons.secondary}
                disabled={!!dangXuLy}
                onClick={() => {
                  setBanNhap(phienAmDangChon.noiDungHieuChinh || phienAmDangChon.noiDungGoc)
                  setDangSua(true)
                }}
              >
                Hiệu chỉnh
              </button>
              <button
                type="button"
                className={buttons.secondary}
                disabled={!!dangXuLy}
                onClick={() =>
                  thucHienTacVu('Đang sao chép…', async () => {
                    await navigator.clipboard.writeText(
                      hienBanGoc
                        ? phienAmDangChon.noiDungGoc
                        : phienAmDangChon.noiDungHieuChinh || phienAmDangChon.noiDungGoc,
                    )
                    setThongBao('Đã sao chép phiên âm')
                  })
                }
              >
                Sao chép
              </button>
              {onChenGhiChu && (
                <button
                  type="button"
                  className={buttons.secondary}
                  disabled={!!dangXuLy}
                  onClick={() => {
                    moChenGhiChu(
                      hienBanGoc
                        ? phienAmDangChon.noiDungGoc
                        : phienAmDangChon.noiDungHieuChinh || phienAmDangChon.noiDungGoc,
                      `Phiên âm #${phienAmDangChon.phienAmId} · ${hienBanGoc ? 'Bản gốc' : 'V' + phienAmDangChon.phienBan}`,
                      {
                        phienAmId: phienAmDangChon.phienAmId,
                        phienBan: hienBanGoc ? 1 : phienAmDangChon.phienBan,
                        ketQuaAiId: null,
                        loai: hienBanGoc ? 'BAN_GOC' : 'PHIEN_AM',
                      },
                    )
                  }}
                >
                  Chèn vào ghi chú
                </button>
              )}
            </>
          )}
          <button
            type="button"
            className={buttons.primary}
            disabled={
              !!dangXuLy ||
              dangSua ||
              dangGhiAm ||
              !['DA_KET_THUC', 'DANG_DIEN_RA'].includes(hop?.trangThai)
            }
            onClick={() => {
              if (window.confirm('Đồng ý gửi phiên âm đến Gemini để phân tích?'))
                thucHienTacVu('Gemini đang phân tích…', async () => {
                  setKetQuaAI(
                    await aiApi.analyze(
                      cuocHopId,
                      token,
                      phienAmDangChon.phienAmId,
                      phienAmDangChon.phienBan,
                    ),
                  )
                  setBuocHienTai('ket-qua')
                  setTabKetQua('tom-tat')
                  setLichSu(await aiApi.history(cuocHopId, token))
                  setThongBao('Phân tích hoàn tất')
                })
            }}
          >
            {hop?.trangThai === 'DANG_DIEN_RA' ? 'Phân tích tạm thời' : 'Phân tích cuộc họp'}
          </button>
        </>
      )}
    </section>
  )
}
