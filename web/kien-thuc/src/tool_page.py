from layout import page, breadcrumb_ld, faq_ld, faq_html, esc, SERIES, cta
import os, json

HERE = os.path.dirname(os.path.abspath(__file__))
PATH = "/cong-cu-hash/"

TOOL_CSS = """
<style>
.tool-hero{margin:18px 0 10px}
.tool-hero p{max-width:760px;color:var(--muted)}
.badge{display:inline-flex;gap:6px;align-items:center;background:var(--note);border:1px solid var(--note-b);border-radius:999px;padding:4px 12px;font-size:13px;font-weight:600}
.tablist{display:flex;gap:6px;margin:18px 0 0;overflow-x:auto;scrollbar-width:none}.tablist::-webkit-scrollbar{display:none}
.tablist button{flex:none;white-space:nowrap}
.tablist button{font:inherit;font-weight:600;font-size:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:9px 14px;border-radius:10px 10px 0 0;cursor:pointer;border-bottom:0}
.tablist button[aria-selected=true]{background:var(--brand);color:#fff;border-color:var(--brand)}
.panel{border-top-left-radius:0;margin-top:0}
.panel h2{margin-top:0}
label.lb{display:block;font-weight:600;font-size:14px;margin:14px 0 6px}
textarea,input[type=text],input[type=password],select{width:100%;font:inherit;font-size:15px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)}
textarea{min-height:110px;resize:vertical;font-family:ui-monospace,Menlo,Consolas,monospace}
.hrow{display:grid;grid-template-columns:170px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px dashed var(--line)}
@media (max-width:640px){.hrow{grid-template-columns:1fr auto}.hlab{grid-column:1/-1}}
.hlab{font-size:13px;font-weight:700;color:var(--muted)}
.hval{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13.5px;word-break:break-all;min-height:1.2em}
.mini{font:inherit;font-size:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;padding:5px 9px;cursor:pointer}
.row{display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-size:14px;color:var(--muted);margin-top:8px}
.drop{border:2px dashed var(--line);border-radius:12px;padding:26px;text-align:center;color:var(--muted)}
.drop.over{border-color:var(--brand);background:var(--note)}
.res{font-weight:700;margin-top:10px}.res.ok{color:#109c67}.res.bad{color:#e0413b}
.meter{height:12px;border-radius:8px;background:rgba(127,140,160,.2);overflow:hidden;margin:12px 0 6px}
.meter i{display:block;height:100%;width:0;transition:width .25s,background .25s}
.grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0}
@media (max-width:640px){.grid3{grid-template-columns:1fr}}
.stat{border:1px solid var(--line);border-radius:10px;padding:10px 12px}.stat small{display:block;color:var(--muted);font-size:12px}.stat b{font-size:16px}
.genout{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:18px;font-weight:700;word-break:break-all;margin:10px 0 4px;min-height:1.4em}
#m-log{font-size:14px;margin-top:12px;word-break:break-all}
.privacy{font-size:14px;color:var(--muted)}
</style>
"""

BODY = """
<nav class="crumb" aria-label="breadcrumb"><a href="/">Trang chủ</a> › <a href="/tien-ich/">Tiện ích</a> › Công cụ hash</nav>
<div class="tool-hero">
<span class="badge">🔒 Chạy 100% trên trình duyệt · Không gửi dữ liệu đi đâu</span>
<h1>Công cụ hash online: SHA-256, HMAC-SHA256, SHA-3 và kiểm tra độ mạnh mật khẩu</h1>
<p>Tính mã băm của văn bản hoặc tệp, xác minh chữ ký HMAC của webhook/API, kiểm tra mật khẩu có dễ bị dò không và thử “đào Bitcoin” bằng SHA-256 thật. Mọi phép tính diễn ra trong máy bạn bằng Web Crypto API.</p>
</div>

<div class="tablist" role="tablist" aria-label="Chọn công cụ">
<button role="tab" id="tab-van-ban" aria-controls="van-ban" aria-selected="true">Băm văn bản</button>
<button role="tab" id="tab-tep" aria-controls="tep" aria-selected="false" tabindex="-1">Băm tệp</button>
<button role="tab" id="tab-hmac" aria-controls="hmac" aria-selected="false" tabindex="-1">HMAC-SHA256</button>
<button role="tab" id="tab-mat-khau" aria-controls="mat-khau" aria-selected="false" tabindex="-1">Độ mạnh mật khẩu</button>
<button role="tab" id="tab-dao" aria-controls="dao" aria-selected="false" tabindex="-1">Thử đào Bitcoin</button>
</div>

<section class="panel" role="tabpanel" id="van-ban" aria-labelledby="tab-van-ban">
<h2>Tính SHA-256, SHA-512, SHA-3 của văn bản</h2>
<label class="lb" for="t-in">Văn bản cần băm (mã hóa UTF-8)</label>
<textarea id="t-in" spellcheck="false">frogvu</textarea>
<div class="row"><span id="t-len"></span><label><input type="checkbox" id="t-up"> Chữ in hoa</label></div>
<div id="t-out" aria-live="polite"></div>
<p class="privacy">Mẹo: thử đổi “frogvu” thành “Frogvu”. Chỉ một chữ cái khác nhau nhưng mã băm thay đổi hoàn toàn. Đó là <a href="/kien-thuc/sha-256-la-gi/#tinh-chat">hiệu ứng tuyết lở</a>.</p>
</section>

<section class="panel" role="tabpanel" id="tep" aria-labelledby="tab-tep" hidden>
<h2>Kiểm tra checksum SHA-256 của tệp</h2>
<p>Dùng để xác minh ví crypto, phần mềm, file cài đặt bạn tải về có đúng bản gốc hay đã bị chỉnh sửa. Tệp không được tải lên máy chủ.</p>
<label class="drop" id="f-drop" for="f-in">Kéo thả tệp vào đây hoặc <u>bấm để chọn tệp</u><input type="file" id="f-in" hidden></label>
<div class="row" id="f-name"></div>
<div id="f-out" aria-live="polite"></div>
<label class="lb" for="f-cmp">Dán mã SHA-256 do nhà phát hành công bố để so sánh</label>
<input type="text" id="f-cmp" placeholder="ví dụ: e3b0c44298fc1c149afbf4c8996fb924…" spellcheck="false">
<div class="res" id="f-res" aria-live="polite"></div>
</section>

<section class="panel" role="tabpanel" id="hmac" aria-labelledby="tab-hmac" hidden>
<h2>Tạo và xác minh HMAC-SHA256</h2>
<p>HMAC là “mã băm có khóa bí mật”. Sàn giao dịch, cổng thanh toán và webhook (GitHub, Stripe, Binance API…) dùng nó để chứng minh yêu cầu đến từ đúng người có khóa và không bị sửa trên đường đi.</p>
<label class="lb" for="h-key">Khóa bí mật (secret)</label>
<input type="text" id="h-key" value="khoa-bi-mat" spellcheck="false" autocomplete="off">
<label class="lb" for="h-msg">Thông điệp</label>
<textarea id="h-msg" spellcheck="false">frogvu</textarea>
<label class="lb" for="h-alg">Hàm băm</label>
<select id="h-alg"><option value="SHA-256">HMAC-SHA256</option><option value="SHA-512">HMAC-SHA512</option></select>
<div class="hrow"><div class="hlab">Kết quả (hex)</div><output id="h-hex" class="hval"></output><button type="button" class="mini" data-copy="h-hex">Chép</button></div>
<div class="hrow"><div class="hlab">Kết quả (Base64)</div><output id="h-b64" class="hval"></output><button type="button" class="mini" data-copy="h-b64">Chép</button></div>
<label class="lb" for="h-cmp">Chữ ký nhận được để đối chiếu (hex, Base64 hoặc dạng sha256=…)</label>
<input type="text" id="h-cmp" spellcheck="false">
<div class="res" id="h-res" aria-live="polite"></div>
<div class="warn">Đừng dán API secret thật của sàn vào bất kỳ trang web nào nếu không cần thiết. Công cụ này không gửi dữ liệu đi, nhưng thói quen an toàn là chỉ thử với khóa giả.</div>
</section>

<section class="panel" role="tabpanel" id="mat-khau" aria-labelledby="tab-mat-khau" hidden>
<h2>Kiểm tra độ mạnh mật khẩu</h2>
<p>Ước lượng số lần đoán cần thiết dựa trên độ dài, loại ký tự, các mẫu dễ đoán (1234, qwerty, năm sinh) và danh sách mật khẩu phổ biến (có cả “matkhau”, “anhyeuem”). Mật khẩu không rời khỏi máy bạn.</p>
<label class="lb" for="p-in">Mật khẩu</label>
<input type="password" id="p-in" autocomplete="off" spellcheck="false" placeholder="Gõ thử một mật khẩu (nên thử mật khẩu tương tự, không phải mật khẩu thật)">
<div class="row"><label><input type="checkbox" id="p-show"> Hiện mật khẩu</label></div>
<div class="meter"><i id="p-bar"></i></div>
<b id="p-lv" aria-live="polite"></b>
<div class="grid3">
<div class="stat"><small>Đoán online (10 lần/giây, có giới hạn đăng nhập)</small><b id="p-online">–</b></div>
<div class="stat"><small>Bị lộ dạng băm nhanh (MD5/SHA-256, 100 tỷ lần/giây)</small><b id="p-fast">–</b></div>
<div class="stat"><small>Bị lộ dạng băm chậm (bcrypt/Argon2, 100.000 lần/giây)</small><b id="p-slow">–</b></div>
</div>
<ul id="p-tips"></ul>
<h3>Tạo cụm mật khẩu ngẫu nhiên dễ nhớ</h3>
<div class="row"><label for="p-words">Số từ:</label><select id="p-words" style="width:auto"><option>5</option><option selected>6</option><option>7</option><option>8</option></select><button type="button" class="btn" id="p-gen">Tạo cụm mật khẩu</button></div>
<div class="genout" id="p-genout"></div><button type="button" class="mini" data-copy="p-genout">Chép</button>
<p class="privacy" id="p-genbits">Dùng crypto.getRandomValues() của trình duyệt, không dùng Math.random().</p>
<p class="privacy">Đây là ước lượng gần đúng. Mật khẩu “mạnh” vẫn vô dụng nếu dùng lại ở nhiều nơi. Hãy dùng trình quản lý mật khẩu, bật xác thực 2 lớp (ưu tiên ứng dụng hoặc khóa bảo mật, không dùng SMS) cho email và tài khoản sàn.</p>
</section>

<section class="panel" role="tabpanel" id="dao" aria-labelledby="tab-dao" hidden>
<h2>Thử “đào Bitcoin”: Proof of Work bằng SHA-256 kép</h2>
<p>Thợ đào Bitcoin liên tục đổi một con số (nonce) rồi băm SHA-256 hai lần, cho đến khi kết quả nhỏ hơn mục tiêu, tức là bắt đầu bằng đủ nhiều số 0. Mỗi số 0 hex thêm vào làm việc tìm kiếm khó hơn khoảng 16 lần.</p>
<label class="lb" for="m-data">Dữ liệu “khối”</label>
<input type="text" id="m-data" value="frogvu.com | khoi #1 | Vu gui Lan 0.01 BTC" spellcheck="false">
<div class="row"><label for="m-zero">Số chữ số 0 đứng đầu:</label><select id="m-zero" style="width:auto"><option>2</option><option>3</option><option selected>4</option><option>5</option><option>6</option></select><button type="button" class="btn" id="m-go">Bắt đầu đào</button></div>
<div id="m-log" aria-live="polite"></div>
<p class="privacy">Để so sánh: mạng Bitcoin thật thực hiện hơn 10<sup>20</sup> phép băm mỗi giây và cần mã băm bắt đầu bằng khoảng 19 đến 20 chữ số 0 hex. Trình duyệt của bạn chỉ làm được vài chục nghìn lần mỗi giây. <a href="/kien-thuc/sha-256-la-gi/#bitcoin">Đọc giải thích chi tiết</a>.</p>
</section>
"""

FAQS = [
    ("Công cụ hash này có gửi dữ liệu của tôi lên máy chủ không?",
     "Không. Mọi phép tính chạy bằng JavaScript và Web Crypto API ngay trong trình duyệt. Bạn có thể ngắt mạng sau khi tải trang và công cụ vẫn hoạt động."),
    ("SHA-256 có giải mã ngược được không?",
     "Không. SHA-256 là hàm một chiều, không có khóa để giải mã. Các trang “giải mã SHA-256” thực chất chỉ tra bảng các chuỗi phổ biến đã băm sẵn, nên chỉ tìm được dữ liệu ngắn và dễ đoán."),
    ("SHA-3 khác SHA-256 thế nào?",
     "SHA-256 thuộc họ SHA-2 (cấu trúc Merkle–Damgård). SHA-3 (chuẩn FIPS 202 năm 2015) dựa trên thuật toán Keccak với cấu trúc bọt biển hoàn toàn khác. Cả hai đều an toàn hiện nay; SHA-3 là phương án dự phòng nếu SHA-2 gặp sự cố. Lưu ý Ethereum dùng Keccak-256 bản gốc, khác SHA3-256 ở phần đệm nên kết quả khác nhau."),
    ("Tôi có nên lưu mật khẩu người dùng bằng SHA-256 không?",
     "Không nên. SHA-256 quá nhanh nên kẻ tấn công thử được hàng tỷ mật khẩu mỗi giây. Hãy dùng hàm băm mật khẩu chuyên dụng như Argon2id, scrypt hoặc bcrypt theo khuyến nghị của OWASP."),
    ("Kiểm tra checksum file tải về để làm gì?",
     "Để chắc chắn tệp không bị tráo hoặc bị chèn mã độc. Ví dụ phần mềm ví Bitcoin Core, Electrum hay Sparrow đều công bố mã SHA-256; nếu mã bạn tính ra khác, đừng cài đặt."),
]


def build():
    js = open(os.path.join(HERE, "sha3.js")).read() + "\n" + open(os.path.join(HERE, "tool.js")).read()
    series = "".join(f'<li><a href="{u}">{esc(t)}</a></li>' for u, t in SERIES)
    body = BODY + f"""
<section class="panel">
<h2>Nên dùng hàm băm nào?</h2>
<table>
<tr><th>Thuật toán</th><th>Độ dài</th><th>Tình trạng</th><th>Dùng ở đâu</th></tr>
<tr><td>SHA-256</td><td>256 bit</td><td>An toàn</td><td>Bitcoin (đào, txid), chứng chỉ TLS, checksum, HMAC</td></tr>
<tr><td>SHA-512</td><td>512 bit</td><td>An toàn</td><td>Chữ ký Ed25519, HMAC-SHA512 (nhiều API sàn)</td></tr>
<tr><td>SHA3-256 / SHA3-512</td><td>256 / 512 bit</td><td>An toàn</td><td>Chuẩn dự phòng của NIST, các hệ thống mới</td></tr>
<tr><td>SHA-1</td><td>160 bit</td><td>Đã bị phá va chạm (2017)</td><td>Chỉ còn trong hệ thống cũ, không dùng cho bảo mật</td></tr>
<tr><td>MD5</td><td>128 bit</td><td>Hỏng hoàn toàn</td><td>Không dùng</td></tr>
</table>
<h3>Đọc chuỗi bài giải thích</h3>
<ol class="series">{series}</ol>
{faq_html(FAQS)}
</section>
{cta()}
"""
    app = {"@context": "https://schema.org", "@type": "WebApplication", "name": "Công cụ hash SHA-256, HMAC, SHA-3 và kiểm tra mật khẩu",
           "url": "https://frogvu.com" + PATH, "applicationCategory": "SecurityApplication", "operatingSystem": "Mọi trình duyệt hiện đại",
           "inLanguage": "vi-VN", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "VND"}}
    return page(path=PATH,
                title="Công cụ hash SHA-256, HMAC-SHA256, SHA-3 online & kiểm tra mật khẩu | frogvu.com",
                description="Tính SHA-256, SHA-512, SHA3-256 của văn bản và tệp, tạo/xác minh HMAC-SHA256, kiểm tra độ mạnh mật khẩu, thử đào Bitcoin. Miễn phí, chạy 100% trên trình duyệt.",
                keywords="sha256 online, công cụ hash, tính sha256, hmac sha256 online, sha3 online, kiểm tra checksum, kiểm tra độ mạnh mật khẩu, tạo mật khẩu mạnh, sha256 bitcoin",
                body=body, active="hash", og_type="website", extra_head=TOOL_CSS,
                jsonld=[app, breadcrumb_ld([("Trang chủ", "/"), ("Tiện ích", "/tien-ich/"), ("Công cụ hash", PATH)]), faq_ld(FAQS)],
                script=f"<script>{js}</script>")
