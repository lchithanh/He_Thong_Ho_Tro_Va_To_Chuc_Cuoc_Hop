import { buttons } from './styles.js'

export function KetQuaPhienAm({
  buocHienTai,
  ketQuaPhanTich,
  setBuocHienTai,
  hoSo,
  danhSachPhienAm,
  canXacNhan,
  canhBao,
  setTabKetQua,
  tabKetQua,
  onChenGhiChu,
  dangXuLy,
  dangSua,
  moChenGhiChu,
  ketQuaAI,
  hienThiMuc,
  doiChieu,
  tenTruong,
  tenTrangThai,
}) {
  return (
    <section hidden={buocHienTai !== 'ket-qua'} className="space-y-3">
      {!ketQuaPhanTich && (
        <div className="ai-phan-noi-dung">
          <h4 className="font-semibold">Chưa có kết quả phân tích</h4>
          <p className="mt-1 text-xs text-slate-500">
            Chọn phiên âm để phân tích hoặc mở kết quả đã lưu trong lịch sử.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className={buttons.primary}
              onClick={() => setBuocHienTai('phien-am')}
            >
              Chọn phiên âm
            </button>
            <button
              type="button"
              className={buttons.secondary}
              onClick={() => setBuocHienTai('lich-su')}
            >
              Xem lịch sử
            </button>
          </div>
        </div>
      )}
      {buocHienTai === 'ket-qua' && ketQuaPhanTich && (
        <div className="space-y-3">
          <div className="ai-phan-noi-dung">
            <strong>
              {hoSo.cheDoPhanTich === 'TAM_THOI'
                ? 'Phân tích tạm thời'
                : hoSo.cheDoPhanTich === 'SAU_HOP'
                  ? 'Phân tích sau cuộc họp'
                  : 'Phân tích đã lưu'}
            </strong>
            <p className="mt-1 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
              {hoSo.model} · Phiên âm #{hoSo.phienAmId} V{hoSo.phienBan}
            </p>
            {danhSachPhienAm.find((t) => t.phienAmId === hoSo.phienAmId)?.phienBan !==
              hoSo.phienBan && (
              <p role="alert" className="mt-2 text-amber-700 phong-toi:text-phong-vang">
                Kết quả không còn khớp phiên bản phiên âm hiện tại.
              </p>
            )}
          </div>
          <div className="ai-ra-soat" role="status">
            <strong>
              {canXacNhan || canhBao.length
                ? 'Cần rà soát trước khi sử dụng'
                : 'Kết quả chỉ dùng tham khảo'}
            </strong>
            <p className="text-xs">
              {canXacNhan} mục đối chiếu chưa xác nhận · {canhBao.length} cảnh báo AI. Kết quả bỏ
              phiếu lấy từ hệ thống, không lấy từ lời phiên âm.
            </p>
            {!!(canXacNhan || canhBao.length) && (
              <button
                type="button"
                className="text-xs font-semibold underline"
                onClick={() => setTabKetQua('doi-chieu')}
              >
                Xem mục cần rà soát
              </button>
            )}
          </div>
          <nav className="ai-buoc ai-ket-qua-tabs" aria-label="Nội dung phân tích">
            {[
              ['tom-tat', 'Tổng hợp'],
              ['doi-chieu', 'Đối chiếu'],
              ['nhiem-vu', 'Ghi nhận công việc'],
            ].map(([id, label]) => (
              <button
                type="button"
                key={id}
                aria-pressed={tabKetQua === id}
                onClick={() => setTabKetQua(id)}
              >
                {label}
              </button>
            ))}
          </nav>
          {tabKetQua === 'tom-tat' && onChenGhiChu && (
            <div className="flex flex-wrap gap-2">
              {[
                ['Tóm tắt', ketQuaPhanTich.tomTat],
                ['Thảo luận', ketQuaPhanTich.thaoLuan?.join('\n')],
                ['Kết luận dự kiến', ketQuaPhanTich.quyetDinhDuKien?.join('\n')],
                [
                  'Nhiệm vụ',
                  ketQuaPhanTich.nhiemVu
                    ?.map((n) => [n.noiDung, n.phuTrach, n.thoiHan].filter(Boolean).join(' · '))
                    .join('\n'),
                ],
              ]
                .filter(([, v]) => v?.trim())
                .map(([label, value]) => (
                  <button
                    key={label}
                    type="button"
                    className={buttons.secondary}
                    disabled={!!dangXuLy || dangSua}
                    onClick={() =>
                      moChenGhiChu(
                        value,
                        'AI · ' + label + ' · Phiên âm #' + hoSo.phienAmId + ' V' + hoSo.phienBan,
                        {
                          phienAmId: hoSo.phienAmId,
                          phienBan: hoSo.phienBan,
                          ketQuaAiId: ketQuaAI.ketQuaAiId,
                          loai: {
                            'Tóm tắt': 'TOM_TAT',
                            'Thảo luận': 'THAO_LUAN',
                            'Kết luận dự kiến': 'KET_LUAN_DU_KIEN',
                            'Nhiệm vụ': 'NHIEM_VU',
                          }[label],
                        },
                      )
                    }
                  >
                    Chèn {label === 'Nhiệm vụ' ? 'công việc được nhắc' : label.toLowerCase()}
                  </button>
                ))}
            </div>
          )}
          {tabKetQua === 'tom-tat' && (
            <div className="space-y-3">
              {hienThiMuc('Tóm tắt', [ketQuaPhanTich.tomTat])}
              {hienThiMuc('Thảo luận', ketQuaPhanTich.thaoLuan)}
              {hienThiMuc('Kết luận dự kiến', ketQuaPhanTich.quyetDinhDuKien)}
              {hienThiMuc('Vấn đề tồn đọng', ketQuaPhanTich.vanDeTonDong)}
            </div>
          )}
          {tabKetQua === 'nhiem-vu' && (
            <section className="space-y-2">
              <h4 className="font-semibold">Công việc được nhắc trong phiên âm</h4>
              <p className="text-xs text-slate-500">
                Chỉ là nội dung tham khảo để ghi chú, không tạo giao việc trên hệ thống.
              </p>
              {!ketQuaPhanTich.nhiemVu?.length && <p>Chưa có nội dung.</p>}
              {ketQuaPhanTich.nhiemVu?.map((n, i) => (
                <div key={i} className="ai-phan-noi-dung">
                  <strong className="font-medium">{n.noiDung}</strong>
                  <p className="mt-1 text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                    {n.phuTrach || 'Chưa xác định'} · {n.thoiHan || 'Chưa xác định thời hạn'}
                  </p>
                </div>
              ))}
            </section>
          )}
          {tabKetQua === 'doi-chieu' && (
            <div className="space-y-3">
              {canhBao.length > 0 && (
                <section className="ai-ra-soat">
                  <strong>Cảnh báo từ AI</strong>
                  <ul className="list-disc space-y-1 pl-4">
                    {canhBao.map((x, i) => (
                      <li key={i}>{x.replace(/^\[CAN_RA_SOAT\]\s*/, '')}</li>
                    ))}
                  </ul>
                </section>
              )}
              {hienThiMuc(
                'Thông tin thiếu',
                (ketQuaPhanTich.thongTinThieu ?? []).filter((x) => !x.startsWith('[CAN_RA_SOAT]')),
              )}
              <h4 className="font-semibold">Đối chiếu dữ liệu</h4>
              {doiChieu.length === 0 && (
                <p className="text-xs text-slate-500">Không có mục đối chiếu đã lưu.</p>
              )}
              {doiChieu.map((d, i) => (
                <article key={i} className="ai-phan-noi-dung space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <strong>{tenTruong[d.truong] ?? d.truong}</strong>
                    <span
                      className={
                        'ai-trang-thai ' +
                        (d.trangThai === 'KHOP'
                          ? 'ai-khop'
                          : d.trangThai === 'SAI_LECH'
                            ? 'ai-sai-lech'
                            : 'ai-can-xac-nhan')
                      }
                    >
                      {tenTrangThai[d.trangThai] ?? d.trangThai}
                    </span>
                  </div>
                  <div className="ai-doi-chieu">
                    <div>
                      <h5>AI / phiên âm</h5>
                      <p className="whitespace-pre-wrap">{d.ai ?? 'Chưa có'}</p>
                    </div>
                    <div>
                      <h5>Dữ liệu hệ thống</h5>
                      <p className="whitespace-pre-wrap">{d.heThong ?? 'Chưa có'}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
