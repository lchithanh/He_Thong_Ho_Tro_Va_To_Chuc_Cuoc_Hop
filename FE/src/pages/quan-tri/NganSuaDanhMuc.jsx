import { TRANG_THAI_PHONG_CO_THE_LUU, TEN_VAI_TRO } from './hienThiDanhMuc.js'
import { Truong, LuaChon } from './TruongDanhMuc.jsx'
import BieuMauDanhMuc from './BieuMauDanhMuc.jsx'
import { TRANG_THAI_PHONG, TRANG_THAI_TAI_KHOAN } from './danhMucQuanTri.js'
import { NganChinhSua, PhanHoi, TrangThai } from './GiaoDienQuanTri.jsx'

export function NganSuaDanhMuc({
  id,
  danhTu,
  mucChon,
  tenChinh,
  dangLuu,
  moForm,
  loi,
  luuThongTin,
  loai,
  phongBan,
  lienQuan,
  vaiTro,
  chuaCoLuaChon,
  luuThaoTac,
  truongPhong,
  luu,
  laTaiKhoanHienTai,
  trangThaiTaiKhoanMoi,
}) {
  return (
    <NganChinhSua
      tieuDe={id ? `Chỉnh sửa ${danhTu}` : `Thêm ${danhTu}`}
      moTa={id ? mucChon[tenChinh] : undefined}
      dangLuu={dangLuu}
      onDong={() => moForm(null)}
    >
      <PhanHoi loi={loi} />
      <BieuMauDanhMuc
        luuThongTin={luuThongTin}
        dangLuu={dangLuu}
        loai={loai}
        Truong={Truong}
        mucChon={mucChon}
        LuaChon={LuaChon}
        phongBan={phongBan}
        lienQuan={lienQuan}
        id={id}
        vaiTro={vaiTro}
        TEN_VAI_TRO={TEN_VAI_TRO}
        tenChinh={tenChinh}
        danhTu={danhTu}
        moForm={moForm}
        chuaCoLuaChon={chuaCoLuaChon}
      />

      {id && loai === 'departments' && (
        <form
          className="adm-subform"
          onSubmit={(event) =>
            luuThaoTac(event, 'leader', 'truongPhongId', true, 'Đã phân công trưởng phòng.')
          }
        >
          <LuaChon
            ten="truongPhongId"
            nhan="Trưởng phòng"
            giaTri={mucChon.truongPhongId}
            trong={
              truongPhong.length ? 'Chọn cán bộ trong phòng ban' : 'Chưa có cán bộ đủ điều kiện'
            }
            tuyChon={truongPhong.map((muc) => [muc.nguoiDungId, muc.hoTen])}
            disabled={dangLuu || !truongPhong.length}
            required
          />
          <div className="adm-form-actions flex flex-wrap justify-end gap-[7px]">
            <button
              type="submit"
              className="adm-btn adm-secondary"
              disabled={dangLuu || !truongPhong.length}
            >
              Phân công
            </button>
            {mucChon.truongPhongId && (
              <button
                type="button"
                className="adm-btn adm-secondary adm-danger-text"
                disabled={dangLuu}
                onClick={() =>
                  luu(
                    `departments/${id}/leader`,
                    'PATCH',
                    { truongPhongId: null },
                    'Đã bỏ phân công trưởng phòng.',
                  )
                }
              >
                Bỏ phân công
              </button>
            )}
          </div>
        </form>
      )}
      {id && loai === 'meeting-rooms' && (
        <form
          className="adm-subform"
          onSubmit={(event) =>
            luuThaoTac(event, 'status', 'trangThai', false, 'Đã cập nhật trạng thái phòng.')
          }
        >
          <p className="text-sm">
            Khi phòng không sẵn sàng, hệ thống cảnh báo người phụ trách và người được mời của các
            lịch đã công bố. Lịch đã xác nhận vẫn được lưu để xử lý đổi phòng hoặc dời lịch.
          </p>
          <LuaChon
            ten="trangThai"
            nhan="Trạng thái phòng"
            giaTri={mucChon.trangThai}
            trong={
              TRANG_THAI_PHONG_CO_THE_LUU.includes(mucChon.trangThai)
                ? undefined
                : 'Chọn trạng thái mới'
            }
            tuyChon={TRANG_THAI_PHONG_CO_THE_LUU.map((ma) => [ma, TRANG_THAI_PHONG[ma][0]])}
            disabled={dangLuu}
            required
          />
          <button type="submit" className="adm-btn adm-secondary" disabled={dangLuu}>
            Lưu trạng thái
          </button>
        </form>
      )}
      {id && loai === 'users' && !laTaiKhoanHienTai && (
        <form
          className="adm-subform"
          onSubmit={(event) =>
            luuThaoTac(event, 'vai-tro', 'vaiTroId', true, 'Đã cập nhật vai trò.')
          }
        >
          <LuaChon
            ten="vaiTroId"
            nhan="Vai trò"
            giaTri={mucChon.vaiTroId}
            trong={vaiTro?.length ? 'Chọn vai trò' : 'Chưa có vai trò khả dụng'}
            tuyChon={(vaiTro ?? []).map((muc) => [
              muc.vaiTroId,
              muc.tenVaiTro || TEN_VAI_TRO[muc.maVaiTro],
            ])}
            disabled={dangLuu || !vaiTro?.length}
            required
          />
          <button
            type="submit"
            className="adm-btn adm-secondary"
            disabled={dangLuu || !vaiTro?.length}
          >
            Lưu vai trò
          </button>
        </form>
      )}
      {id && loai === 'users' && !laTaiKhoanHienTai && (
        <form
          className="adm-subform"
          onSubmit={(event) =>
            luuThaoTac(event, 'status', 'trangThai', false, 'Đã cập nhật trạng thái tài khoản.')
          }
        >
          <span>
            Trạng thái tài khoản{' '}
            <TrangThai
              ten={TRANG_THAI_TAI_KHOAN[mucChon.trangThai]?.[0] ?? mucChon.trangThai}
              mau={TRANG_THAI_TAI_KHOAN[mucChon.trangThai]?.[1]}
            />
          </span>
          <button
            name="trangThai"
            value={trangThaiTaiKhoanMoi}
            type="submit"
            className={`adm-btn adm-secondary ${trangThaiTaiKhoanMoi === 'BI_KHOA' ? 'adm-danger-text' : ''}`}
            disabled={dangLuu}
          >
            {trangThaiTaiKhoanMoi === 'BI_KHOA' ? 'Khóa tài khoản' : 'Kích hoạt tài khoản'}
          </button>
        </form>
      )}
    </NganChinhSua>
  )
}
