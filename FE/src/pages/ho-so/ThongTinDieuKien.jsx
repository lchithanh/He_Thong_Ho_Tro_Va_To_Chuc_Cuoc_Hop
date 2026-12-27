export function ThongTinDieuKien({
  baoCao,
  tyLe,
  onMoLoiMoi,
  biKhoa,
  dangLuu,
  dangTai,
  dangBatDau,
  diemDanh,
}) {
  return (
    <div className="em-readiness-list">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">
          {baoCao.coMat}/{baoCao.tongMoi} có mặt · Tính tỷ lệ: {tyLe.coMat}/{tyLe.tong} (
          {tyLe.hienThi}%) · Yêu cầu {baoCao.tyLeToiThieu}%
        </span>
        {baoCao.moDiemDanhLuc && (
          <span className="text-slate-500">
            · Mở điểm danh từ {new Date(baoCao.moDiemDanhLuc).toLocaleString('vi-VN')}
          </span>
        )}
      </div>
      {baoCao.thieuBatBuoc?.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <p className="font-semibold">
            Còn {baoCao.thieuBatBuoc.length} người bắt buộc chưa có mặt
          </p>
          <ul className="mt-2 space-y-1">
            {baoCao.thieuBatBuoc.map((m) => (
              <li key={m.id}>
                {m.hoTen} ·{' '}
                {{
                  CHUA_MOI: 'Chưa gửi lời mời',
                  DA_HUY: 'Đã thu hồi — cần mời lại',
                  TU_CHOI: 'Từ chối / xin vắng',
                  CHO_PHAN_HOI: 'Chưa phản hồi',
                }[m.trangThaiMoi] || 'Chưa xác nhận có mặt'}
              </li>
            ))}
          </ul>
          {onMoLoiMoi && (
            <button
              type="button"
              disabled={biKhoa}
              onClick={onMoLoiMoi}
              className="mt-2 text-sm font-semibold underline"
            >
              Xử lý lời mời và thành viên
            </button>
          )}
        </div>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        {baoCao.danhSachThamDu.map((muc) => (
          <div
            key={`${muc.khachNgoai}-${muc.id}`}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3"
          >
            <div>
              <p className="text-xs font-medium text-slate-500">
                {muc.vaiTro} ·{' '}
                {{
                  TU_CHOI: 'Từ chối',
                  DA_XAC_NHAN: 'Đã nhận lời',
                  DONG_Y: 'Đã nhận lời',
                  CHO_PHAN_HOI: 'Chưa phản hồi',
                  PHAN_CONG: 'Được phân công',
                }[muc.trangThaiMoi] || muc.trangThaiMoi}
              </p>
              <p className="font-semibold">{muc.hoTen || 'Chưa phân công'}</p>
              {muc.loaiThamDu && muc.trangThaiMoi !== 'PHAN_CONG' && (
                <p className="text-xs text-slate-600">
                  {
                    {
                      THONG_THUONG: 'Khách thường · không tính tỷ lệ',
                      DU_THINH: 'Dự thính · không tính tỷ lệ',
                      BAT_BUOC: 'Bắt buộc tham dự',
                      NAM_THONG_TIN: 'Nắm thông tin · không tính tỷ lệ',
                      CHUA_PHAN_LOAI: 'Chưa phân loại · tính tỷ lệ',
                    }[muc.loaiThamDu]
                  }
                </p>
              )}
              {muc.trangThaiMoi === 'TU_CHOI' && (
                <p className="text-xs text-amber-700">
                  Cần xác nhận lại lời mời trước khi điểm danh.
                </p>
              )}
              <span className={muc.daCoMat ? 'text-sm text-emerald-700' : 'text-sm text-amber-700'}>
                {muc.daCoMat
                  ? 'Đã xác nhận có mặt'
                  : muc.hoatDong
                    ? 'Chưa xác nhận có mặt'
                    : 'Chưa có người hợp lệ'}
              </span>
            </div>
            {baoCao.duocDiemDanh && muc.id != null && muc.hoatDong && muc.coTheDiemDanh && (
              <button
                type="button"
                disabled={dangLuu || dangTai || dangBatDau}
                onClick={() => diemDanh(muc, !muc.daCoMat)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {muc.daCoMat ? 'Ghi vắng mặt' : 'Xác nhận có mặt'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
