from layout import article_page

PATH = "/kien-thuc/may-tinh-luong-tu-pha-vi-bitcoin/"

CONTENT = """
<h2 id="tra-loi-ngan">Trả lời ngắn</h2>
<p><b>Hiện tại thì không.</b> Chưa có máy tính lượng tử nào đủ mạnh để lấy được khóa riêng của một ví Bitcoin. Nhưng nguy cơ là thật và đang đến gần hơn dự kiến: nghiên cứu của Google công bố tháng 3/2026 cho thấy một máy lượng tử có <b>dưới 500.000 qubit vật lý</b> về lý thuyết có thể phá khóa của một ví trong vài phút. Cộng đồng Bitcoin đã bắt đầu chuẩn bị nâng cấp, còn người dùng có vài việc đơn giản nên làm ngay.</p>

<h2 id="vi-sao">Máy tính lượng tử tấn công vào đâu?</h2>
<p>Ví Bitcoin có hai lớp bảo vệ khác nhau, và máy tính lượng tử tác động lên chúng rất khác nhau:</p>
<table>
<tr><th>Thành phần</th><th>Thuật toán</th><th>Thuật toán lượng tử</th><th>Mức độ nguy hiểm</th></tr>
<tr><td>Chữ ký giao dịch (khóa riêng → khóa công khai)</td><td>ECDSA, Schnorr trên đường cong secp256k1</td><td><b>Shor</b>: giải bài toán logarit rời rạc trên đường cong elliptic</td><td><b>Cao</b>: có khóa công khai là tính ra được khóa riêng</td></tr>
<tr><td>Đào coin, địa chỉ ví, liên kết khối</td><td>SHA-256, RIPEMD-160</td><td><b>Grover</b>: tăng tốc theo căn bậc hai</td><td><b>Thấp</b>: SHA-256 vẫn giữ khoảng 128 bit an toàn</td></tr>
</table>
<p>Nói cách khác, <a href="/kien-thuc/sha-256-la-gi/">SHA-256 vẫn ổn</a>. Điểm yếu là chữ ký số. Trên máy tính thường, tính ngược từ khóa công khai ra khóa riêng mất thời gian dài hơn tuổi vũ trụ. Thuật toán Shor (Peter Shor, 1994) chạy trên một máy lượng tử đủ lớn và có sửa lỗi thì làm được việc này trong thời gian ngắn.</p>

<h2 id="google-2026">Nghiên cứu của Google năm 2026 nói gì?</h2>
<p>Ngày 31/3/2026, nhóm Google Quantum AI công bố ước tính mới cho việc phá mật mã đường cong elliptic 256 bit, đúng loại Bitcoin dùng:</p>
<ul>
<li>Cần khoảng <b>1.200–1.450 qubit logic</b> (qubit đã được sửa lỗi) và 70–90 triệu cổng Toffoli.</li>
<li>Tương đương <b>dưới 500.000 qubit vật lý</b> trên kiến trúc siêu dẫn, giảm khoảng 20 lần so với ước tính trước đó (khoảng 9 triệu qubit, năm 2023).</li>
<li>Nếu máy đã được “chuẩn bị sẵn”, phần việc sau khi thấy khóa công khai chỉ mất khoảng <b>9 phút</b>, ngắn hơn thời gian trung bình 10 phút một khối Bitcoin.</li>
<li>Google không công bố chi tiết mạch tấn công, mà chỉ đưa ra bằng chứng không tiết lộ (zero-knowledge proof) để người khác kiểm chứng kết quả.</li>
</ul>
<p>Cùng tháng đó Google cũng đặt mục tiêu chuyển hệ thống của mình sang mật mã hậu lượng tử trước năm 2029 và khuyến nghị ngành công nghệ theo cùng lộ trình.</p>

<h2 id="hien-tai">Máy lượng tử hiện nay mạnh đến đâu?</h2>
<p>Các bộ xử lý lượng tử tiên tiến nhất hiện có từ khoảng 100 đến hơn 1.000 qubit vật lý. Ví dụ chip Willow của Google (cuối 2024) có 105 qubit. Như vậy vẫn còn thiếu <b>hàng trăm đến hàng nghìn lần</b> so với mốc 500.000 qubit. Khó hơn nữa là các qubit đó phải đủ ít lỗi để chạy liên tục hàng chục triệu phép toán. Sửa lỗi lượng tử mới được chứng minh ở quy mô thí nghiệm nhỏ.</p>
<p>Về thời điểm, các chuyên gia không thống nhất. Tạp chí công nghệ heise (Đức) đánh giá một cỗ máy đủ sức phá Bitcoin có thể xuất hiện vào nửa sau thập niên 2030. Một số hãng phần cứng đặt mục tiêu hàng triệu qubit vào khoảng năm 2030. Không ai biết chắc, và đó chính là lý do phải chuẩn bị từ bây giờ: nâng cấp một mạng lưới phi tập trung như Bitcoin thường mất nhiều năm.</p>

<h2 id="vi-nao-rui-ro">Ví nào có rủi ro, ví nào an toàn hơn?</h2>
<p>Mấu chốt: máy lượng tử cần <b>khóa công khai</b>. Địa chỉ ví thông thường chỉ là mã băm của khóa công khai, nên chừng nào bạn chưa tiêu tiền từ địa chỉ đó, khóa công khai chưa lộ ra.</p>
<table>
<tr><th>Loại</th><th>Khóa công khai lộ khi nào?</th><th>Rủi ro lượng tử</th></tr>
<tr><td>P2PK (đầu ra kiểu cũ, chủ yếu từ năm 2009–2010, gồm nhiều coin thời Satoshi)</td><td>Luôn hiển thị trên blockchain</td><td>Cao nhất. Khoảng 1,7 triệu BTC</td></tr>
<tr><td>Địa chỉ đã từng gửi tiền đi rồi tiếp tục nhận tiền (dùng lại địa chỉ)</td><td>Đã lộ từ lần chi tiêu đầu tiên</td><td>Cao</td></tr>
<tr><td>Taproot (<code>bc1p…</code>)</td><td>Khóa (đã biến đổi) nằm ngay trong đầu ra</td><td>Có rủi ro trong kịch bản lượng tử</td></tr>
<tr><td>P2PKH / SegWit (<code>1…</code>, <code>bc1q…</code>) chưa từng chi tiêu</td><td>Chỉ lộ khi bạn gửi giao dịch</td><td>Thấp. Rủi ro chủ yếu trong vài phút giao dịch chờ xác nhận</td></tr>
</table>
<p>Theo số liệu trong nghiên cứu của Google được báo chí dẫn lại, khoảng <b>6,9 triệu BTC</b> hiện nằm ở các đầu ra đã lộ khóa công khai, trong đó khoảng 2,3 triệu BTC không di chuyển ít nhất 5 năm. Đây là lý do nhiều người lo “coin của Satoshi” có thể bị đánh cắp trước tiên nếu không có biện pháp.</p>
<div class="warn"><b>Rủi ro “cửa sổ giao dịch”:</b> khi bạn gửi một giao dịch, khóa công khai xuất hiện trong mempool cho đến khi được đào vào khối. Với ước tính 9 phút của Google, kẻ có máy lượng tử về lý thuyết có thể tính khóa riêng và gửi giao dịch tranh chấp phí cao hơn. Đây là lý do Bitcoin cần thay chữ ký, không chỉ khuyên người dùng cẩn thận.</div>

<h2 id="bitcoin-lam-gi">Cộng đồng Bitcoin đang làm gì?</h2>
<ul>
<li><b>Chuẩn mật mã hậu lượng tử đã có:</b> tháng 8/2024, NIST ban hành FIPS 203 (ML-KEM, trao đổi khóa), FIPS 204 (ML-DSA, chữ ký) và FIPS 205 (SLH-DSA, chữ ký dựa trên hàm băm). Đây là “nguyên liệu” cho các đề xuất nâng cấp blockchain.</li>
<li><b>BIP-360 (Pay to Merkle Root, P2MR):</b> được đưa vào kho đề xuất cải tiến Bitcoin (BIPs) tháng 2/2026. Đề xuất tạo loại đầu ra mới giống Taproot nhưng bỏ đường chi tiêu bằng khóa, để khóa công khai không lộ sẵn trên chuỗi. Lưu ý: được đưa vào kho <b>không có nghĩa là đã được chấp thuận hay kích hoạt</b>, và BIP-360 chưa thêm chữ ký hậu lượng tử. Nó là bước chuẩn bị đầu tiên.</li>
<li><b>BIP-361 (bản nháp):</b> đề xuất loại bỏ dần chữ ký cũ theo từng giai đoạn: trước hết chặn gửi tiền mới vào loại địa chỉ dễ tổn thương, sau đó vô hiệu chữ ký ECDSA/Schnorr, khiến coin không chuyển đổi bị đóng băng. Đây là đề xuất gây tranh cãi lớn.</li>
</ul>
<p>Mọi thay đổi như vậy cần soft fork với sự đồng thuận rộng rãi của người dùng, thợ đào và nhà phát triển ví. Vì vậy hãy cảnh giác với bất kỳ ai nói “Bitcoin đã kháng lượng tử” hoặc “Bitcoin sắp bị phá vỡ ngày mai”. Cả hai đều không đúng.</p>

<h2 id="nen-lam-gi">Người giữ Bitcoin nên làm gì ngay bây giờ?</h2>
<ol>
<li><b>Không dùng lại địa chỉ.</b> Các ví hiện đại (HD wallet) tự tạo địa chỉ mới mỗi lần nhận. Hãy dùng địa chỉ mới thay vì gửi một địa chỉ cố định cho mọi người.</li>
<li><b>Biết coin của bạn nằm ở đâu.</b> Nếu địa chỉ đã từng chi tiêu mà vẫn còn số dư lớn, chuyển phần còn lại sang một địa chỉ mới chưa dùng của chính ví bạn là thói quen tốt, ngay cả khi không nghĩ đến lượng tử.</li>
<li><b>Ưu tiên tự giữ khóa với ví uy tín và cập nhật phần mềm.</b> Khi Bitcoin có loại địa chỉ kháng lượng tử chính thức, ví sẽ là nơi đầu tiên hỗ trợ. <a href="/cong-cu-hash/#tep">Kiểm tra SHA-256</a> file cài đặt trước khi cài.</li>
<li><b>Cảnh giác lừa đảo “coin kháng lượng tử”.</b> Kẻ gian thường lợi dụng tin tức lượng tử để dụ chuyển tiền sang “ví an toàn” hoặc mua token mới. Không có nâng cấp chính thức nào yêu cầu bạn gửi coin cho ai.</li>
<li><b>Theo dõi tin từ nguồn gốc:</b> danh sách thư bitcoin-dev, kho BIPs trên GitHub, thông báo từ nhà phát triển ví bạn dùng.</li>
</ol>
"""

FAQS = [
    ("Máy tính lượng tử có phá được Bitcoin vào năm 2026 không?",
     "Không. Máy lượng tử lớn nhất hiện nay còn thiếu hàng trăm đến hàng nghìn lần số qubit cần thiết và chưa có sửa lỗi ở quy mô lớn. Nghiên cứu của Google năm 2026 chỉ ước tính tài nguyên cần thiết, không phải một cuộc tấn công thực tế."),
    ("Bao lâu nữa máy tính lượng tử có thể phá ví Bitcoin?",
     "Không ai biết chắc. Một số đánh giá cho rằng có thể vào nửa sau thập niên 2030; Google khuyến nghị hoàn tất chuyển sang mật mã hậu lượng tử trước năm 2029 để có biên an toàn."),
    ("Ví Bitcoin của tôi có an toàn trước máy tính lượng tử không?",
     "Nếu tiền nằm ở địa chỉ chưa từng chi tiêu dạng 1… hoặc bc1q…, khóa công khai chưa lộ nên rủi ro thấp hơn. Địa chỉ đã dùng lại, đầu ra P2PK cũ và Taproot có khóa công khai lộ trên chuỗi nên rủi ro cao hơn trong kịch bản lượng tử."),
    ("Máy tính lượng tử có phá được SHA-256 và việc đào Bitcoin không?",
     "Thuật toán Grover chỉ tăng tốc theo căn bậc hai, nên SHA-256 vẫn giữ khoảng 128 bit an toàn. Phần dễ tổn thương là chữ ký ECDSA/Schnorr, không phải đào coin."),
    ("BIP-360 là gì, đã được kích hoạt chưa?",
     "BIP-360 (Pay to Merkle Root) là đề xuất loại đầu ra mới giúp không lộ khóa công khai sẵn trên chuỗi. Nó được đưa vào kho BIPs tháng 2/2026 nhưng chưa được kích hoạt và chưa bổ sung chữ ký hậu lượng tử."),
]

SRCS = [
    ("The Block (31/3/2026): Google warns quantum computing may break bitcoin earlier than thought", "https://www.theblock.co/news/regulation/2026-03-31-google-quantum-computing-earlier-395814"),
    ("PostQuantum.com: phân tích nghiên cứu ECDLP của Google", "https://postquantum.com/security-pqc/google-quantum-bitcoin-ecdlp/"),
    ("heise online: Quantencomputer könnten Bitcoin-Verschlüsselung in wenigen Jahren knacken", "https://heise.de/-11244911"),
    ("Bitcoin Magazine (2/2026): BIP-360 được đưa vào kho BIPs", "https://bitcoinmagazine.com/news/bitcoin-advances-toward-quantum-resistance"),
    ("Cointelegraph: BIP-360 thay đổi gì và không thay đổi gì", "https://cointelegraph.com/news/bitcoin-s-quantum-upgrade-path-what-bip-360-changes-and-what-it-does-not"),
    ("The Block (15/4/2026): đề xuất loại bỏ dần chữ ký cũ", "https://www.theblock.co/news/ecosystems/2026-04-15-bitcoin-researchers-propose-phased-sunset-of-legacy-signatures-to-address-quantum-risks-397556"),
    ("NIST (8/2024): công bố FIPS 203, 204, 205", "https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards"),
]

TOC = [("tra-loi-ngan", "Trả lời ngắn"), ("vi-sao", "Lượng tử tấn công vào đâu"), ("google-2026", "Nghiên cứu Google 2026"),
       ("hien-tai", "Máy lượng tử hiện nay"), ("vi-nao-rui-ro", "Ví nào có rủi ro"), ("bitcoin-lam-gi", "Bitcoin đang làm gì"),
       ("nen-lam-gi", "Bạn nên làm gì"), ("hoi-dap", "Câu hỏi thường gặp")]


def build():
    return article_page(
        path=PATH,
        title="Máy tính lượng tử có phá được ví Bitcoin không? Sự thật 2026",
        h1="Máy tính lượng tử có phá được ví Bitcoin không? Sự thật và việc nên làm",
        description="Máy tính lượng tử đe dọa chữ ký ECDSA của Bitcoin chứ không phải SHA-256. Nghiên cứu Google 2026, ví nào có rủi ro, BIP-360 là gì và người giữ BTC nên làm gì ngay.",
        keywords="máy tính lượng tử bitcoin, quantum bitcoin, lượng tử phá ví bitcoin, thuật toán shor, bip-360, p2mr, mật mã hậu lượng tử, ví bitcoin an toàn, ecdsa lượng tử",
        date_pub="2026-12-03", date_mod="2026-12-03", read_min=10, crumb_name="Máy tính lượng tử và ví Bitcoin",
        lead="Mỗi khi có tin “máy tính lượng tử đột phá”, giá Bitcoin lại bị đem ra bàn tán. Sự thật nằm ở giữa: chưa nguy hiểm hôm nay, nhưng đủ nghiêm túc để cả Google lẫn cộng đồng Bitcoin hành động.",
        tldr=["Hiện chưa có máy lượng tử nào phá được ví Bitcoin.",
              "Thứ bị đe dọa là chữ ký ECDSA/Schnorr (thuật toán Shor), không phải SHA-256.",
              "Google (3/2026): dưới 500.000 qubit vật lý có thể đủ, khoảng 9 phút mỗi khóa sau khi chuẩn bị.",
              "Khoảng 6,9 triệu BTC đang ở đầu ra đã lộ khóa công khai.",
              "Việc nên làm: không dùng lại địa chỉ, cập nhật ví, cảnh giác lừa đảo “coin kháng lượng tử”."],
        toc=TOC, content=CONTENT, faqs=FAQS, srcs=SRCS)
