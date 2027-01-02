// Chỉ chèn phần thân. Đầu trang và chữ ký do bản xem trước và dịch vụ xuất tệp tạo.
export const bienBan = [
  ['I. THỜI GIAN, ĐỊA ĐIỂM', '1. Thời gian bắt đầu: … giờ … phút, ngày … tháng … năm …\n2. Địa điểm: …'],
  [
    'II. THÀNH PHẦN THAM DỰ',
    [
      '1. Chủ trì: … – Chức vụ: …',
      '2. Thư ký: … – Chức vụ: …',
      '3. Thành viên tham dự: …/… người.',
      '4. Đại biểu mời: …',
      '5. Vắng mặt: … người (có lý do: …, không lý do: …).',
    ].join('\n'),
  ],
  [
    'III. NỘI DUNG CUỘC HỌP',
    [
      '1. Tuyên bố lý do và chương trình làm việc: …',
      '2. Báo cáo, trình bày nội dung: …',
      '3. Thảo luận, đóng góp ý kiến và giải trình: …',
      '4. Kết quả biểu quyết (nếu có): Tán thành …/… (…%), không tán thành …/… (…%), không ý kiến …/… (…%).',
      '5. Kết luận của người chủ trì: …',
      'Phân công thực hiện: Giao … thực hiện …, hoàn thành trước ngày …',
    ].join('\n'),
  ],
  [
    'IV. KẾT THÚC',
    'Cuộc họp kết thúc vào hồi … giờ … phút cùng ngày. Việc thông qua biên bản: …\nBiên bản được lập thành … bản, lưu tại …/.',
  ],
]

export const ketLuan = [
  [
    '',
    'Ngày … tháng … năm …, tại …, ông/bà … đã chủ trì cuộc họp về việc …\nTham dự cuộc họp có …\nSau khi nghe … báo cáo và các ý kiến thảo luận, … kết luận như sau:',
  ],
  ['1. Đánh giá chung', 'Ghi nhận …\nNhững hạn chế cần khắc phục: …'],
  [
    '2. Các nhiệm vụ trọng tâm và phân công thực hiện',
    'Giao … chủ trì, phối hợp với … thực hiện …, báo cáo trước ngày …\nĐề nghị … phối hợp cung cấp …\n… thông báo để các cơ quan, đơn vị và cá nhân có liên quan biết, tổ chức triển khai thực hiện./.',
  ],
]

export function noiDungMau(cacMuc) {
  return cacMuc.map(([ten, noiDung]) => (ten ? '**' + ten + '**\n' + noiDung : noiDung)).join('\n')
}
