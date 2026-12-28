import { useState } from 'react'
import DauTrangPhongHop from '../src/pages/phong-hop/DauTrangPhongHop.jsx'
import DieuHuongPhongHop from '../src/pages/phong-hop/DieuHuongPhongHop.jsx'
import { taoDieuHuong } from '../src/pages/phong-hop/mucPhongHop.js'
import { LOP_NHAN } from '../src/pages/phong-hop/hienThiThanhVien.js'
import { hoSoMau, nguoiDung } from './duLieu.js'

export default function PhongMau() {
  const [muc, chon] = useState('noi-dung')
  const { cacNhom, nhomHienTai, mucQuyetDinh } = taoDieuHuong(muc, {
    daTai: true,
    dangHop: true,
    laThuKy: true,
    coMat: true,
  })
  const nhom = cacNhom.find((item) => item.id === nhomHienTai)
  return (
    <div className="em-live em-live-reference phong-hop em-live-standard">
      <DauTrangPhongHop
        hop={hoSoMau[0]}
        nguoiDung={nguoiDung}
        dangHop
        vaiTro="Thư ký tổ chức"
        LOP_NHAN={LOP_NHAN}
      />
      <div className="em-live-navigation">
        <DieuHuongPhongHop
          cacNhom={cacNhom}
          nhomHienTai={nhomHienTai}
          mucQuyetDinh={mucQuyetDinh}
          soViec={{ 'bau-chon': 1, 'bieu-quyet': 2 }}
          chonNhom={(id) => chon(id === 'quyet-dinh' ? 'bieu-quyet' : id)}
        />
      </div>
      <section
        role="tabpanel"
        id="noi-dung-muc-phong-hop"
        aria-labelledby={'phong-hop-tab-' + nhomHienTai}
        className="p-5"
      >
        <h2 className="font-bold">{nhom.ten}</h2>
        <p className="mt-2 text-sm">
          Bản mẫu chỉ hiển thị đầu trang và thanh điều hướng của thư ký.
        </p>
      </section>
    </div>
  )
}
