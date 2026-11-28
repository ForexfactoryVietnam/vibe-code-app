// Bài học ngắn cho tab "Học". Mỗi bài: vài ý chính + 3 câu hỏi.
// Nội dung giáo dục, không phải tín hiệu hay lời khuyên đầu tư.

export type Question = { q: string; options: string[]; answer: number; explain: string };
export type Lesson = { id: string; title: string; points: string[]; quiz: Question[] };

export const LESSONS: Lesson[] = [
  {
    id: 'pip-lot',
    title: 'Pip và lot vàng',
    points: [
      '1 lot XAUUSD = 100 ounce vàng.',
      'Giá vàng đi 1 USD thì 1 lot lãi hoặc lỗ 100 USD.',
      'Trader Việt thường gọi 0,1 USD là 1 pip: 1 pip = 10 USD với 1 lot, 0,1 USD với 0,01 lot.',
    ],
    quiz: [
      { q: 'Bạn vào 0,1 lot vàng, giá chạy 5 USD. Lãi/lỗ là bao nhiêu?', options: ['5 USD', '50 USD', '500 USD'], answer: 1, explain: '0,1 lot × 100 oz × 5 USD = 50 USD.' },
      { q: '1 lot XAUUSD là bao nhiêu ounce?', options: ['1 oz', '100 oz', '100.000 oz'], answer: 1, explain: '100.000 là kích thước lot của cặp tiền như EURUSD, vàng là 100 oz.' },
      { q: 'Với 0,01 lot, 1 pip vàng (0,1 USD) đáng giá?', options: ['0,1 USD', '1 USD', '10 USD'], answer: 0, explain: '0,01 lot × 100 oz × 0,1 USD = 0,1 USD.' },
    ],
  },
  {
    id: 'spread',
    title: 'Spread và lúc spread giãn',
    points: [
      'Spread là chênh lệch giữa giá Mua (Ask) và giá Bán (Bid). Vào lệnh là bạn đã âm một khoản spread.',
      'Spread giãn mạnh khi ra tin lớn (NFP, CPI, FOMC), lúc chuyển ngày (khoảng 4–5 giờ sáng VN) và khi thanh khoản thấp.',
      'Stop loss quá sát có thể bị quét chỉ vì spread giãn, dù giá chart chưa chạm.',
    ],
    quiz: [
      { q: 'Lệnh Mua được khớp ở giá nào?', options: ['Giá Bid', 'Giá Ask', 'Giá trung bình'], answer: 1, explain: 'Mua khớp ở Ask, đóng lệnh Mua ở Bid.' },
      { q: 'Lúc nào spread vàng thường giãn mạnh?', options: ['Giữa phiên London yên tĩnh', 'Lúc ra tin NFP', 'Không bao giờ giãn'], answer: 1, explain: 'Tin mạnh làm thanh khoản mỏng, sàn nới spread.' },
      { q: 'Vì sao SL sát dễ bị quét lúc chuyển ngày?', options: ['Spread giãn', 'Sàn đóng cửa', 'Giá vàng ngừng chạy'], answer: 0, explain: 'Spread giãn có thể chạm SL của lệnh Bán dù nến chưa tới.' },
    ],
  },
  {
    id: 'rule-1',
    title: 'Quy tắc 1% vốn',
    points: [
      'Mỗi lệnh chỉ mất tối đa khoảng 1% vốn nếu chạm stop loss.',
      'Thua 10 lệnh liên tiếp với 1% mỗi lệnh, tài khoản vẫn còn khoảng 90%.',
      'Rủi ro 10% mỗi lệnh thì 5–6 lệnh thua là mất gần một nửa vốn.',
    ],
    quiz: [
      { q: 'Vốn 2.000 USD, rủi ro 1% là bao nhiêu?', options: ['2 USD', '20 USD', '200 USD'], answer: 1, explain: '2.000 × 1% = 20 USD.' },
      { q: 'Vì sao nên giữ rủi ro nhỏ mỗi lệnh?', options: ['Để sống sót qua chuỗi thua', 'Để thắng nhiều hơn', 'Để sàn giảm phí'], answer: 0, explain: 'Chuỗi thua luôn đến; rủi ro nhỏ giúp còn vốn để chờ cơ hội.' },
      { q: 'Thua 10 lệnh, mỗi lệnh 1% vốn còn lại, tài khoản còn khoảng?', options: ['50%', '90%', '0%'], answer: 1, explain: '0,99^10 ≈ 0,904, tức còn khoảng 90%.' },
    ],
  },
  {
    id: 'stop-loss',
    title: 'Đặt stop loss trước, tính lot sau',
    points: [
      'Đặt stop loss ở chỗ mà nếu giá tới đó thì ý tưởng vào lệnh đã sai (sau đáy/đỉnh gần nhất).',
      'Sau đó mới tính lot từ khoảng cách stop và số tiền chấp nhận mất (tab Công cụ).',
      'Không dời stop loss ra xa khi giá chạy ngược.',
    ],
    quiz: [
      { q: 'Thứ tự đúng là?', options: ['Chọn lot rồi đặt SL', 'Đặt SL rồi tính lot', 'Không cần SL'], answer: 1, explain: 'SL theo cấu trúc giá, lot theo số tiền rủi ro.' },
      { q: 'Giá chạy ngược gần chạm SL, nên làm gì?', options: ['Dời SL xa hơn', 'Giữ SL như kế hoạch', 'Nhồi thêm lệnh'], answer: 1, explain: 'Dời SL làm khoản lỗ lớn hơn kế hoạch.' },
      { q: 'SL rộng hơn thì lot nên?', options: ['Lớn hơn', 'Nhỏ hơn', 'Giữ nguyên'], answer: 1, explain: 'Cùng số tiền rủi ro, stop rộng thì phải giảm lot.' },
    ],
  },
  {
    id: 'rr',
    title: 'Tỷ lệ R:R',
    points: [
      'R:R so sánh phần có thể mất (R) với phần có thể được.',
      'R:R 1:2 nghĩa là mất 1 phần, được 2 phần nếu đúng.',
      'R:R càng cao thì tỷ lệ thắng cần để hoà vốn càng thấp: 1:1 cần 50%, 1:2 cần khoảng 33%, 1:3 cần 25%.',
    ],
    quiz: [
      { q: 'Vào 2650, SL 2645, TP 2660. R:R là?', options: ['1:1', '1:2', '1:3'], answer: 1, explain: 'Rủi ro 5 USD, mục tiêu 10 USD.' },
      { q: 'Với R:R 1:3, cần thắng tối thiểu bao nhiêu % để hoà vốn?', options: ['25%', '50%', '75%'], answer: 0, explain: '1 ÷ (1 + 3) = 25%, chưa tính spread và phí.' },
      { q: 'Điều nào đúng?', options: ['R:R cao luôn tốt hơn', 'TP quá xa có thể ít khi chạm', 'Không cần TP'], answer: 1, explain: 'R:R phải đi cùng xác suất thực tế giá chạm TP.' },
    ],
  },
  {
    id: 'news',
    title: 'Tin đỏ: NFP, CPI, FOMC',
    points: [
      'NFP (bảng lương phi nông nghiệp Mỹ) thường ra thứ Sáu đầu tháng, 19:30 giờ VN khi Mỹ theo giờ mùa hè, 20:30 vào mùa đông.',
      'CPI (lạm phát Mỹ) ra cùng khung giờ đó, khoảng giữa tháng.',
      'FOMC công bố lãi suất khoảng 01:00–02:00 sáng VN. Quanh các tin này giá vàng giật mạnh hai chiều, spread giãn.',
    ],
    quiz: [
      { q: 'NFP thường ra vào ngày nào?', options: ['Thứ Hai đầu tháng', 'Thứ Sáu đầu tháng', 'Mỗi ngày'], answer: 1, explain: 'Bộ Lao động Mỹ công bố vào thứ Sáu đầu tháng (có ngoại lệ).' },
      { q: 'Kết quả FOMC thường ra lúc mấy giờ VN?', options: ['Khoảng 01:00–02:00 sáng', '09:00 sáng', '15:00 chiều'], answer: 0, explain: '14:00 giờ New York = 01:00 (mùa hè) hoặc 02:00 (mùa đông) giờ VN.' },
      { q: 'Cách an toàn cho người mới quanh tin đỏ?', options: ['Vào lot lớn đón tin', 'Giảm lot hoặc đứng ngoài', 'Bỏ stop loss'], answer: 1, explain: 'Giá giật hai chiều và trượt giá có thể vượt stop loss.' },
    ],
  },
  {
    id: 'sessions',
    title: 'Phiên giao dịch theo giờ VN',
    points: [
      'Phiên Á (Tokyo) thường biên độ nhỏ với vàng.',
      'London mở khoảng 14:00–15:00 giờ VN, New York khoảng 19:00–20:00.',
      'Khoảng giao nhau London–New York biến động mạnh nhất trong ngày. Xem giờ chính xác ở thẻ Phiên trên Trang chủ.',
    ],
    quiz: [
      { q: 'Khung nào vàng thường biến động mạnh nhất?', options: ['Giao phiên London–New York', 'Giữa phiên Á', 'Cuối tuần'], answer: 0, explain: 'Hai thị trường lớn nhất cùng mở, thanh khoản cao.' },
      { q: 'Vì sao giờ mở phiên London theo giờ VN thay đổi trong năm?', options: ['Anh đổi giờ mùa hè', 'Việt Nam đổi giờ', 'Sàn tự đổi'], answer: 0, explain: 'Việt Nam không đổi giờ, Anh và Mỹ có giờ mùa hè.' },
      { q: 'Thị trường vàng giao ngay đóng cửa khi nào?', options: ['Cuối tuần', 'Mỗi tối', 'Không bao giờ'], answer: 0, explain: 'Từ tối thứ Sáu giờ New York tới sáng thứ Hai giờ VN.' },
    ],
  },
  {
    id: 'leverage',
    title: 'Đòn bẩy và ký quỹ',
    points: [
      'Đòn bẩy cho phép mở khối lượng lớn với ít ký quỹ, nhưng lãi lỗ tính trên toàn bộ khối lượng.',
      'Nếu tính lot từ stop loss và % rủi ro, đòn bẩy không làm thay đổi số tiền bạn mất mỗi lệnh.',
      'Mở lot quá lớn so với vốn dễ bị gọi ký quỹ (margin call) và sàn tự đóng lệnh (stop out).',
    ],
    quiz: [
      { q: 'Đòn bẩy cao nguy hiểm nhất khi?', options: ['Dùng để mở lot quá lớn', 'Tính lot theo % rủi ro', 'Đặt stop loss'], answer: 0, explain: 'Nguy hiểm đến từ khối lượng quá lớn, không phải con số đòn bẩy.' },
      { q: 'Stop out là gì?', options: ['Sàn tự đóng lệnh khi ký quỹ không đủ', 'Lệnh chốt lời', 'Phí qua đêm'], answer: 0, explain: 'Khi mức ký quỹ xuống dưới ngưỡng, sàn đóng lệnh lỗ.' },
      { q: 'Lãi lỗ được tính trên?', options: ['Số tiền ký quỹ', 'Toàn bộ khối lượng lệnh', 'Số dư ban đầu'], answer: 1, explain: '0,1 lot vàng vẫn là 10 oz dù chỉ ký quỹ vài chục USD.' },
    ],
  },
  {
    id: 'fomo',
    title: 'FOMO và gỡ lệnh',
    points: [
      'FOMO: sợ lỡ sóng nên vào lệnh không theo kế hoạch.',
      'Gỡ lệnh: thua xong vào lot to hơn để lấy lại ngay, thường làm khoản lỗ lớn hơn.',
      'Cách chặn: đặt giới hạn số lệnh thua mỗi ngày (ví dụ 2–3 lệnh) rồi nghỉ.',
    ],
    quiz: [
      { q: 'Vừa thua 2 lệnh liên tiếp, nên?', options: ['Nhân đôi lot để gỡ', 'Dừng lại, xem nhật ký', 'Bỏ stop loss'], answer: 1, explain: 'Giao dịch khi đang cay cú là nguồn lỗ lớn nhất.' },
      { q: 'Giá vừa tăng mạnh, bạn chưa có lệnh. Hành động kỷ luật là?', options: ['Đuổi theo ngay', 'Chờ thiết lập theo kế hoạch', 'Vào lệnh ngược lại'], answer: 1, explain: 'Như chú ếch: chờ đúng tầm mới nhảy.' },
      { q: 'Cách hạn chế gỡ lệnh?', options: ['Giới hạn số lệnh thua mỗi ngày', 'Tăng đòn bẩy', 'Theo dõi giá cả đêm'], answer: 0, explain: 'Quy tắc dừng giúp cắt vòng lặp cảm xúc.' },
    ],
  },
  {
    id: 'journal',
    title: 'Viết nhật ký giao dịch',
    points: [
      'Ghi mỗi lệnh: mã, hướng, lot, kết quả, có đúng kế hoạch không và lý do vào lệnh.',
      'Sau 20–30 lệnh, xem lại: thắng/thua ở mã nào, phiên nào, lỗi lặp lại nào.',
      'Lệnh thua đúng kế hoạch vẫn là lệnh tốt; lệnh thắng phá kế hoạch là thói quen xấu.',
    ],
    quiz: [
      { q: 'Lệnh thua nhưng làm đúng kế hoạch là?', options: ['Lệnh tệ', 'Lệnh chấp nhận được', 'Không cần ghi'], answer: 1, explain: 'Kết quả từng lệnh có yếu tố may rủi; kỷ luật mới lặp lại được.' },
      { q: 'Nên xem lại nhật ký sau khoảng?', options: ['1 lệnh', '20–30 lệnh', 'Không bao giờ'], answer: 1, explain: 'Cần đủ mẫu để thấy quy luật.' },
      { q: 'Thông tin nào giúp tìm lỗi lặp lại?', options: ['Lý do vào lệnh và cảm xúc', 'Màu nến yêu thích', 'Tên sàn'], answer: 0, explain: 'Ghi chú lý do và cảm xúc cho thấy khi nào bạn phá kỷ luật.' },
    ],
  },
];
