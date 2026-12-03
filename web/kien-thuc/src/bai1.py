from layout import article_page

PATH = "/kien-thuc/sha-256-la-gi/"

CHAIN_SVG = """
<figure>
<svg class="diagram" viewBox="0 0 720 170" role="img" aria-label="Mỗi khối Bitcoin chứa mã băm SHA-256 của khối trước, tạo thành chuỗi">
<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#00b37e"/></marker></defs>
<g font-family="Be Vietnam Pro,Arial" font-size="13">
<g><rect x="10" y="20" width="200" height="130" rx="12" fill="none" stroke="#00b37e" stroke-width="2"/>
<text x="110" y="44" text-anchor="middle" font-weight="700" fill="currentColor">Khối 100</text>
<text x="24" y="72" fill="currentColor">Hash khối trước: 00000…9a1</text><text x="24" y="96" fill="currentColor">Gốc Merkle giao dịch</text><text x="24" y="120" fill="currentColor">Thời gian · nonce</text></g>
<g><rect x="260" y="20" width="200" height="130" rx="12" fill="none" stroke="#00b37e" stroke-width="2"/>
<text x="360" y="44" text-anchor="middle" font-weight="700" fill="currentColor">Khối 101</text>
<text x="274" y="72" fill="#f7931a" font-weight="700">Hash khối trước: 00000…c7e</text><text x="274" y="96" fill="currentColor">Gốc Merkle giao dịch</text><text x="274" y="120" fill="currentColor">Thời gian · nonce</text></g>
<g><rect x="510" y="20" width="200" height="130" rx="12" fill="none" stroke="#00b37e" stroke-width="2"/>
<text x="610" y="44" text-anchor="middle" font-weight="700" fill="currentColor">Khối 102</text>
<text x="524" y="72" fill="#f7931a" font-weight="700">Hash khối trước: 00000…41b</text><text x="524" y="96" fill="currentColor">Gốc Merkle giao dịch</text><text x="524" y="120" fill="currentColor">Thời gian · nonce</text></g>
<path d="M212 85H256" stroke="#00b37e" stroke-width="2.5" marker-end="url(#ar)"/><path d="M462 85H506" stroke="#00b37e" stroke-width="2.5" marker-end="url(#ar)"/>
</g></svg>
<figcaption>Sửa một giao dịch trong khối 100 làm mã băm của nó đổi, kéo theo khối 101, 102… đều sai. Kẻ gian phải đào lại toàn bộ các khối phía sau.</figcaption>
</figure>
"""

CONTENT = f"""
<h2 id="la-gi">SHA-256 là gì? Hiểu trong 1 phút</h2>
<p><b>SHA-256</b> (Secure Hash Algorithm 256-bit) là một <b>hàm băm mật mã</b>: bạn đưa vào bất kỳ dữ liệu nào, một chữ, một hợp đồng hay cả bộ phim, nó luôn trả ra một chuỗi cố định dài 256 bit, thường viết thành <b>64 ký tự hex</b> (0–9, a–f). Thuật toán do Cơ quan An ninh Quốc gia Mỹ (NSA) thiết kế và được Viện Tiêu chuẩn và Công nghệ Mỹ (NIST) công bố năm 2001 trong họ SHA-2, chuẩn hiện hành là FIPS 180-4.</p>
<p>Hãy nghĩ về nó như <b>dấu vân tay của dữ liệu</b>. Từ dấu vân tay bạn không dựng lại được con người, nhưng có thể kiểm tra rất nhanh hai thứ có phải là một hay không.</p>
<pre><code>SHA-256("frogvu") = db839e28f81c4c15886b7673b9f5df7e8e7fda1d206ee0ff7dc79dde29740154
SHA-256("Frogvu") = 0ecd0069c046ba8922edb44ca1b54c36064a846c2805e29d2eb629e5a4fd1e02</code></pre>
<p>Chỉ đổi chữ “f” thường thành “F” hoa, kết quả thay đổi hoàn toàn. Bạn có thể tự thử trong <a href="/cong-cu-hash/#van-ban">công cụ hash của frogvu.com</a>.</p>

<h2 id="tinh-chat">4 tính chất khiến SHA-256 đáng tin</h2>
<table>
<tr><th>Tính chất</th><th>Nghĩa là gì</th><th>Ví dụ đời thường</th></tr>
<tr><td><b>Xác định</b></td><td>Cùng đầu vào luôn ra cùng kết quả</td><td>Mọi máy tính trên thế giới tính SHA-256("frogvu") đều ra cùng một chuỗi</td></tr>
<tr><td><b>Hiệu ứng tuyết lở</b></td><td>Đổi 1 bit đầu vào, khoảng một nửa số bit đầu ra thay đổi</td><td>“frogvu” và “Frogvu” cho hai mã không liên quan</td></tr>
<tr><td><b>Một chiều</b></td><td>Không thể tính ngược từ mã băm ra dữ liệu gốc</td><td>Có mã băm mật khẩu cũng không suy ra mật khẩu (trừ khi đoán trúng)</td></tr>
<tr><td><b>Chống va chạm</b></td><td>Gần như không thể tìm hai dữ liệu khác nhau có cùng mã băm</td><td>Không ai làm giả được một tệp có cùng “vân tay” với tệp gốc</td></tr>
</table>
<p>Có 2<sup>256</sup> giá trị đầu ra khả dĩ, tức khoảng 1,16 × 10<sup>77</sup>, gần bằng số nguyên tử ước tính trong vũ trụ quan sát được (khoảng 10<sup>78</sup>–10<sup>82</sup>). Đến nay chưa ai công bố được một cặp va chạm nào của SHA-256 đầy đủ.</p>
<div class="warn"><b>Băm khác mã hóa.</b> Mã hóa (như AES) có khóa để giải ngược. Băm thì không có khóa và không “giải mã” được. Những trang quảng cáo “giải mã SHA-256” chỉ tra bảng các chuỗi phổ biến đã băm sẵn.</div>

<h2 id="bitcoin">SHA-256 làm gì trong Bitcoin?</h2>
<p>Satoshi Nakamoto chọn SHA-256 làm “xương sống” của Bitcoin từ năm 2009. Nó xuất hiện ở ít nhất 4 chỗ quan trọng.</p>
<h3>1. Đào coin (Proof of Work)</h3>
<p>Mỗi khối có một tiêu đề 80 byte. Thợ đào băm tiêu đề này bằng <b>SHA-256 hai lần</b> (gọi là SHA-256d) và liên tục đổi con số <code>nonce</code> cho đến khi kết quả nhỏ hơn một ngưỡng mục tiêu, tức mã băm bắt đầu bằng rất nhiều số 0. Vì SHA-256 không đoán trước được, cách duy nhất là thử hàng tỷ tỷ lần. Toàn mạng Bitcoin hiện thực hiện hơn 10<sup>20</sup> phép băm mỗi giây, và độ khó tự điều chỉnh mỗi 2.016 khối (khoảng 2 tuần) để giữ nhịp trung bình 10 phút một khối.</p>
<p>Bạn có thể tự mô phỏng quá trình này trong mục <a href="/cong-cu-hash/#dao">“Thử đào Bitcoin”</a>: chỉ cần thêm một số 0 là thời gian chờ tăng khoảng 16 lần.</p>
<h3>2. Nối các khối thành chuỗi</h3>
<p>Mỗi khối lưu mã băm của khối trước. Nếu ai đó sửa một giao dịch cũ, mã băm của khối đó đổi, làm đứt toàn bộ chuỗi phía sau. Để sửa thành công, kẻ gian phải đào lại tất cả các khối sau nhanh hơn phần còn lại của mạng, điều gần như bất khả thi.</p>
{CHAIN_SVG}
<h3>3. Mã giao dịch và cây Merkle</h3>
<p>Mỗi giao dịch có một mã định danh (txid) là SHA-256 kép của dữ liệu giao dịch. Các txid được băm theo cặp thành <b>cây Merkle</b>, rút gọn hàng nghìn giao dịch thành một mã duy nhất trong tiêu đề khối. Nhờ vậy ví nhẹ trên điện thoại có thể kiểm tra một giao dịch nằm trong khối mà không cần tải cả blockchain.</p>
<h3>4. Địa chỉ ví</h3>
<p>Với địa chỉ dạng phổ biến (bắt đầu bằng <code>1…</code> hoặc <code>bc1q…</code>), ví lấy khóa công khai, băm bằng SHA-256 rồi RIPEMD-160 để tạo địa chỉ ngắn gọn. Mã kiểm tra lỗi của địa chỉ kiểu cũ (Base58Check) cũng dùng SHA-256 kép, giúp phát hiện khi bạn gõ nhầm một ký tự.</p>
<div class="tldr"><b>Hiểu đúng để không bị lừa</b>SHA-256 không phải thứ bảo vệ khóa riêng của ví bạn. Chữ ký giao dịch dùng <b>mật mã đường cong elliptic</b> (ECDSA và Schnorr trên đường cong secp256k1). Đây chính là phần mà máy tính lượng tử đe dọa, chứ không phải SHA-256. Xem <a href="/kien-thuc/may-tinh-luong-tu-pha-vi-bitcoin/">bài 2 của chuỗi</a>.</div>

<h2 id="web">SHA-256 bảo vệ bạn trên web hằng ngày như thế nào?</h2>
<ul>
<li><b>Ổ khóa HTTPS:</b> chứng chỉ TLS của hầu hết website được ký bằng thuật toán dùng SHA-256 (ví dụ “sha256WithRSAEncryption” hoặc “ECDSA with SHA-256”). Trình duyệt kiểm tra chữ ký này để biết bạn đang nói chuyện với đúng frogvu.com chứ không phải trang giả mạo.</li>
<li><b>HMAC-SHA256 cho API và webhook:</b> khi bot giao dịch gọi API sàn, mỗi yêu cầu được ký bằng HMAC-SHA256 với API secret. GitHub, Stripe và nhiều dịch vụ gửi webhook kèm chữ ký này. Thử tạo và xác minh tại <a href="/cong-cu-hash/#hmac">tab HMAC</a>.</li>
<li><b>JWT (token đăng nhập):</b> thuật toán <code>HS256</code> chính là HMAC-SHA256, <code>RS256</code>/<code>ES256</code> là chữ ký số dùng SHA-256.</li>
<li><b>Subresource Integrity:</b> thẻ <code>&lt;script integrity="sha256-…"&gt;</code> buộc trình duyệt từ chối chạy thư viện JavaScript nếu nó bị sửa trên CDN.</li>
<li><b>Kiểm tra file tải về:</b> Bitcoin Core, Electrum, Sparrow và hầu hết phần mềm nghiêm túc công bố mã SHA-256. So mã trước khi cài ví là thói quen nên có. Dùng <a href="/cong-cu-hash/#tep">tab Băm tệp</a> để làm việc này.</li>
</ul>
<p>Người tiền nhiệm SHA-1 đã bị Google và CWI Amsterdam công bố va chạm thực tế năm 2017 (dự án SHAttered). Vì thế trình duyệt đã ngừng tin chứng chỉ SHA-1 và cả ngành chuyển hẳn sang SHA-256.</p>

<h2 id="mat-khau">Sai lầm phổ biến: lưu mật khẩu bằng SHA-256</h2>
<p>Nhiều lập trình viên mới nghĩ “băm mật khẩu bằng SHA-256 là an toàn”. Thực tế SHA-256 được thiết kế để <b>nhanh</b>. Một dàn GPU có thể thử hàng chục đến hàng trăm tỷ mật khẩu mỗi giây nếu cơ sở dữ liệu bị lộ. Khuyến nghị của OWASP là dùng hàm băm mật khẩu cố ý chậm và tốn bộ nhớ:</p>
<ol>
<li><b>Argon2id</b> (lựa chọn hàng đầu),</li>
<li><b>scrypt</b>, hoặc <b>bcrypt</b> cho hệ thống cũ,</li>
<li><b>PBKDF2-HMAC-SHA256</b> với số vòng lặp lớn nếu cần chuẩn FIPS.</li>
</ol>
<p>Với người dùng thường, điều quan trọng nhất là mật khẩu dài, không dùng lại, và bật xác thực 2 lớp. Kiểm tra mật khẩu của bạn mạnh đến đâu tại <a href="/cong-cu-hash/#mat-khau">tab Độ mạnh mật khẩu</a>.</p>

<h2 id="luong-tu">Máy tính lượng tử có phá được SHA-256 không?</h2>
<p>Gần như không đáng lo. Thuật toán lượng tử áp dụng được cho hàm băm là <b>Grover</b>, chỉ tăng tốc tìm kiếm theo căn bậc hai. Nghĩa là độ an toàn 256 bit khi tìm ngược của SHA-256 còn tương đương khoảng 128 bit, vẫn vượt xa khả năng của mọi máy tính. NIST vẫn xếp SHA-256 và SHA-3 vào nhóm an toàn trong kỷ nguyên hậu lượng tử. Phần thực sự gặp rủi ro là chữ ký số đường cong elliptic và RSA, chủ đề của hai bài tiếp theo.</p>
"""

FAQS = [
    ("SHA-256 có bị hack chưa?",
     "Chưa. Tính đến cuối năm 2026 chưa có công bố nào tìm được va chạm hay cách đảo ngược SHA-256 đầy đủ. Các vụ “hack” liên quan thường do mật khẩu yếu, lộ khóa riêng hoặc phần mềm ví bị giả mạo."),
    ("SHA-256 dài bao nhiêu ký tự?",
     "Luôn là 256 bit, tức 32 byte, thường hiển thị thành 64 ký tự hex hoặc 44 ký tự Base64, bất kể dữ liệu đầu vào dài hay ngắn."),
    ("Bitcoin dùng SHA-256 ở đâu?",
     "Trong đào coin (Proof of Work với SHA-256 kép), liên kết các khối, mã giao dịch (txid), cây Merkle và tạo địa chỉ ví cùng mã kiểm tra lỗi. Chữ ký giao dịch thì dùng ECDSA/Schnorr chứ không phải SHA-256."),
    ("Đào Bitcoin bằng máy tính cá nhân còn có lời không?",
     "Không. Mạng Bitcoin hiện thực hiện hơn 10^20 phép băm mỗi giây bằng máy ASIC chuyên dụng. Máy tính cá nhân chỉ đủ để thử nghiệm như mục “Thử đào Bitcoin” trên frogvu.com."),
    ("SHA-256 và SHA-3 nên dùng cái nào?",
     "Cả hai đều an toàn. SHA-256 phổ biến và được hỗ trợ ở mọi nơi; SHA-3 có cấu trúc khác hẳn nên là phương án dự phòng tốt. Với dự án thông thường, SHA-256 là lựa chọn mặc định hợp lý."),
]

SRCS = [
    ("NIST FIPS 180-4: Secure Hash Standard (SHS)", "https://csrc.nist.gov/pubs/fips/180-4/upd1/final"),
    ("NIST FIPS 202: SHA-3 Standard", "https://csrc.nist.gov/pubs/fips/202/final"),
    ("Satoshi Nakamoto (2008): Bitcoin: A Peer-to-Peer Electronic Cash System", "https://bitcoin.org/bitcoin.pdf"),
    ("Bitcoin Developer Guide: Block chain", "https://developer.bitcoin.org/devguide/block_chain.html"),
    ("SHAttered: va chạm SHA-1 đầu tiên (2017)", "https://shattered.io/"),
    ("OWASP Password Storage Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html"),
    ("MDN: Subresource Integrity", "https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity"),
]

TOC = [("la-gi", "SHA-256 là gì?"), ("tinh-chat", "4 tính chất quan trọng"), ("bitcoin", "SHA-256 trong Bitcoin"),
       ("web", "SHA-256 trong bảo mật web"), ("mat-khau", "Sai lầm khi lưu mật khẩu"), ("luong-tu", "SHA-256 và máy tính lượng tử"),
       ("hoi-dap", "Câu hỏi thường gặp")]


def build():
    return article_page(
        path=PATH,
        title="SHA-256 là gì? Giải thích dễ hiểu vai trò trong Bitcoin và bảo mật web",
        h1="SHA-256 là gì? Giải thích dễ hiểu vai trò trong Bitcoin và bảo mật web",
        description="SHA-256 là hàm băm “vân tay dữ liệu” giữ an toàn cho Bitcoin và HTTPS. Giải thích dễ hiểu: cách đào coin, cây Merkle, HMAC, lưu mật khẩu đúng cách, kèm công cụ thử ngay.",
        keywords="sha256 là gì, sha-256, hàm băm, hash là gì, sha256 bitcoin, proof of work, đào bitcoin, hmac sha256, bảo mật web, mã băm",
        date_pub="2026-12-03", date_mod="2026-12-03", read_min=9, crumb_name="SHA-256 là gì",
        lead="Mỗi lần bạn mở một trang web có ổ khóa HTTPS hay gửi Bitcoin, một thuật toán tên <b>SHA-256</b> đang âm thầm làm việc. Bài này giải thích nó bằng ngôn ngữ đời thường, không cần biết toán.",
        tldr=["SHA-256 biến mọi dữ liệu thành “vân tay” 64 ký tự hex, không thể đảo ngược.",
              "Bitcoin dùng SHA-256 để đào coin, nối khối, tạo mã giao dịch và địa chỉ ví.",
              "Web dùng SHA-256 trong chứng chỉ HTTPS, HMAC cho API, JWT và kiểm tra file tải về.",
              "Không lưu mật khẩu bằng SHA-256 thuần; hãy dùng Argon2id hoặc bcrypt.",
              "Máy tính lượng tử gần như không đe dọa SHA-256; thứ bị đe dọa là chữ ký số."],
        toc=TOC, content=CONTENT, faqs=FAQS, srcs=SRCS)
