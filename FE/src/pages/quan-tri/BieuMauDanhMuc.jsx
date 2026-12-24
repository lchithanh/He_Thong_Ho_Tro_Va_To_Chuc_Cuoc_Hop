import { TINH_TRANG_THIET_BI } from '../quantri/danhMucQuanTri.js'

export default function BieuMauDanhMuc({
  luuThongTin,
  dangLuu,
  loai,
  Truong,
  mucChon,
  LuaChon,
  phongBan,
  lienQuan,
  id,
  vaiTro,
  TEN_VAI_TRO,
  tenChinh,
  danhTu,
  moForm,
  chuaCoLuaChon,
}) {
  return (
    <form onSubmit={luuThongTin} className="adm-form grid gap-[15px]">
      <fieldset disabled={dangLuu} className="adm-form-grid grid grid-cols-2 gap-[13px]">
        {loai === 'users' ? (
          <>
            <Truong ten="hoTen" nhan="Họ và tên" muc={mucChon} required maxLength={150} />
            <Truong ten="email" nhan="Email" muc={mucChon} type="email" required maxLength={190} />
            <Truong ten="maNhanVien" nhan="Mã nhân viên" muc={mucChon} maxLength={30} />
            <Truong
              ten="soDienThoai"
              nhan="Số điện thoại"
              muc={mucChon}
              type="tel"
              maxLength={25}
            />
            <Truong ten="chucVu" nhan="Chức vụ" muc={mucChon} maxLength={120} />
            <LuaChon
              ten="phongBanId"
              nhan="Phòng ban"
              giaTri={mucChon.phongBanId}
              tuyChon={phongBan.map((muc) => [muc.phongBanId, muc.tenPhongBan])}
              disabled={!lienQuan}
              trong="Chưa gán phòng ban"
            />
            {!id && (
              <>
                <Truong
                  ten="tenDangNhap"
                  nhan="Tên đăng nhập"
                  muc={mucChon}
                  required
                  maxLength={80}
                />
                <Truong
                  ten="matKhau"
                  nhan="Mật khẩu ban đầu"
                  muc={mucChon}
                  type="password"
                  autoComplete="new-password"
                  required
                />
                <LuaChon
                  ten="vaiTroId"
                  nhan="Vai trò"
                  tuyChon={(vaiTro ?? []).map((muc) => [
                    muc.vaiTroId,
                    muc.tenVaiTro || TEN_VAI_TRO[muc.maVaiTro],
                  ])}
                  trong={vaiTro?.length ? 'Chọn vai trò' : 'Chưa có vai trò khả dụng'}
                  required
                />
              </>
            )}
          </>
        ) : (
          <>
            <Truong
              ten={tenChinh}
              nhan={`Tên ${danhTu}`}
              muc={mucChon}
              required
              maxLength={loai === 'meeting-rooms' ? 120 : 150}
              rong
            />
            {loai === 'meeting-rooms' && (
              <>
                <Truong ten="viTri" nhan="Vị trí" muc={mucChon} maxLength={255} />
                <Truong
                  ten="sucChua"
                  nhan="Sức chứa (người)"
                  muc={mucChon}
                  type="number"
                  min="1"
                  required
                />
              </>
            )}
            {loai === 'equipment' && (
              <>
                <Truong ten="maThietBi" nhan="Mã thiết bị" muc={mucChon} maxLength={50} />
                <Truong
                  ten="soLuong"
                  nhan="Số lượng"
                  muc={mucChon}
                  type="number"
                  min="1"
                  macDinh={1}
                  required
                />
                <LuaChon
                  ten="tinhTrang"
                  nhan="Tình trạng"
                  giaTri={mucChon.tinhTrang ?? 'TOT'}
                  tuyChon={Object.entries(TINH_TRANG_THIET_BI).map(([ma, [nhan]]) => [ma, nhan])}
                  required
                />
                <LuaChon
                  ten="phongHopId"
                  nhan="Phòng họp"
                  giaTri={mucChon.phongHopId}
                  trong="Chưa gắn phòng họp"
                  disabled={!lienQuan}
                  tuyChon={(lienQuan ?? []).map((muc) => [muc.phongHopId, muc.tenPhongHop])}
                />
              </>
            )}
            <Truong
              ten={loai === 'equipment' ? 'ghiChu' : 'moTa'}
              nhan={loai === 'equipment' ? 'Ghi chú' : 'Mô tả'}
              muc={mucChon}
              nhieuDong
              rong
            />
          </>
        )}
      </fieldset>
      <div className="adm-form-actions flex flex-wrap justify-end gap-[7px]">
        <button
          type="button"
          className="adm-btn adm-secondary"
          onClick={() => moForm(null)}
          disabled={dangLuu}
        >
          Đóng
        </button>
        <button
          type="submit"
          className="adm-btn adm-primary"
          disabled={
            dangLuu || chuaCoLuaChon || ((loai === 'users' || loai === 'equipment') && !lienQuan)
          }
        >
          {dangLuu ? 'Đang lưu…' : id ? 'Lưu thông tin' : `Thêm ${danhTu}`}
        </button>
      </div>
    </form>
  )
}
