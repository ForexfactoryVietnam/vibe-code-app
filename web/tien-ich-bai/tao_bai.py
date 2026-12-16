# Tạo 5 bài hướng dẫn SEO xoay quanh các tiện ích miễn phí của frogvu.com
# (/cong-cu-hash/, /tao-ma-qr/, /cong-cu-ai/).
# Chạy: python3 tao_bai.py <thư mục xuất>   → <xuất>/huong-dan/<slug>/index.html + doan-chen/*.html
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from khung import *  # noqa

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")

HASH = "/cong-cu-hash/"
QR = "/tao-ma-qr/"
AI = "/cong-cu-ai/"

BAI = [
    ("/huong-dan/kiem-tra-ma-sha256-file-tai-ve/", "Cách kiểm tra mã SHA-256 (checksum) của file tải về trên Windows, Mac và điện thoại"),
    ("/huong-dan/tao-mat-khau-manh/", "Cách tạo mật khẩu mạnh, dễ nhớ và tự kiểm tra độ mạnh mật khẩu"),
    ("/huong-dan/tao-ma-qr-wifi/", "Cách tạo mã QR Wi-Fi miễn phí: khách quét là vào mạng, không cần đọc mật khẩu"),
    ("/huong-dan/cau-lenh-chatgpt-ban-hang/", "25 câu lệnh ChatGPT viết bài bán hàng cho chủ shop (chép là dùng)"),
    ("/huong-dan/dao-bitcoin-la-gi/", "Đào Bitcoin là gì? Tự thử Proof of Work bằng SHA-256 ngay trên trình duyệt"),
]

# Tiêu đề <title> ngắn gọn cho Google (≤ ~60 ký tự)
TITLES = {
    BAI[0][0]: "Kiểm tra mã SHA-256 file tải về (checksum) | Frogvu",
    BAI[1][0]: "Cách tạo mật khẩu mạnh, dễ nhớ + kiểm tra online | Frogvu",
    BAI[2][0]: "Tạo mã QR Wi-Fi miễn phí, quét là vào mạng | Frogvu",
    BAI[3][0]: "25 câu lệnh ChatGPT viết bài bán hàng cho shop | Frogvu",
    BAI[4][0]: "Đào Bitcoin là gì? Thử Proof of Work SHA-256 | Frogvu",
}


def related(cur):
    li = "".join(f'<li><a href="{p}">{t}</a></li>' for p, t in BAI if p != cur)
    return (f'<h2>Đọc thêm</h2><ul>{li}'
            '<li><a href="/huong-dan/tao-ma-qr-cho-cua-hang/">Cách tạo mã QR cho cửa hàng: Zalo, website, Wi-Fi</a></li>'
            '<li><a href="/kien-thuc-bao-mat/sha-256-bitcoin-bao-mat-web.html">SHA-256 là gì? Vai trò trong Bitcoin và bảo mật web</a></li></ul>')


def head(title, quick, toc):
    t = "".join(f'<li><a href="#{a}">{b}</a></li>' for a, b in toc)
    return (crumb_html(title) + f"<article><h1>{title}</h1>" + AUTHOR_HTML.replace("</p>", " · Cập nhật 12/2026</p>")
            + answer(quick) + f'<nav class="toc" aria-label="Mục lục"><b>Trong bài này</b><ol>{t}</ol></nav>')


def tail(path, faq, cta, disc=""):
    return faq_html(faq) + cta + related(path) + (f'<p class="disc">{disc}</p>' if disc else "") + "</article>"


HASH_CTA = tool_cta("🔒 Công cụ hash miễn phí của Frogvu",
                    "Băm văn bản, kiểm tra checksum tệp, tạo HMAC, đo độ mạnh mật khẩu và thử đào Bitcoin. Chạy 100% trong trình duyệt, không gửi dữ liệu đi đâu.",
                    HASH, "Mở công cụ hash", "/kien-thuc-bao-mat/", "Đọc chuỗi bài bảo mật")
QR_CTA = tool_cta("📱 Tạo mã QR miễn phí",
                  "Wi-Fi, Zalo, website, số điện thoại hay đoạn văn bản: nhập thông tin, tải ảnh PNG về in. Không cần đăng ký, không gắn quảng cáo vào mã.",
                  QR, "Tạo mã QR ngay", "/thiet-ke-web/", "Làm website cho cửa hàng")
AI_CTA = tool_cta("🤖 Muốn AI viết đúng giọng cửa hàng của bạn?",
                  "Bộ 50 câu lệnh AI cho chủ cửa hàng chia 10 nhóm (khuyến mãi, chốt đơn, khiếu nại, video, SEO, quản lý nhân viên) giá 99.000đ, nhận ngay qua Zalo. Hoặc để Frogvu cài trợ lý AI 1 kèm 1.",
                  AI, "Xem công cụ AI cho cửa hàng", "/thiet-ke-web/", "Làm website có trợ lý AI")

# ---------------- Bài 1: checksum SHA-256 ----------------
P1, T1 = BAI[0]
D1 = "Cách kiểm tra mã SHA-256 (checksum) file tải về để biết file có bị sửa hay chèn mã độc: certutil, Get-FileHash, shasum và công cụ online cho điện thoại."
F1 = [
    ("Checksum là gì?", "Checksum là một chuỗi ký tự được tính ra từ nội dung của file, giống như dấu vân tay. Chỉ cần file thay đổi một byte, checksum sẽ khác hoàn toàn. SHA-256 là loại checksum phổ biến nhất hiện nay."),
    ("Mã SHA-256 viết hoa và viết thường có khác nhau không?", "Không. Mã SHA-256 ở dạng hex chỉ gồm 0–9 và a–f, viết hoa hay viết thường đều là cùng một mã. Công cụ của Frogvu tự bỏ qua khác biệt hoa thường khi so sánh."),
    ("Kiểm tra checksum trên điện thoại được không?", "Được. Mở <a href=\"/cong-cu-hash/#tep\">frogvu.com/cong-cu-hash</a>, chọn tab Băm tệp và chọn file. File được đọc ngay trên máy, không tải lên máy chủ. Với file rất lớn (vài GB) nên dùng lệnh trên máy tính cho nhanh."),
    ("Mã khớp thì file chắc chắn an toàn chứ?", "Mã khớp chỉ chứng minh file giống hệt bản mà nhà phát hành công bố. Nếu chính trang web đó bị hack và đổi cả file lẫn mã, bạn vẫn có thể bị lừa. Vì vậy hãy lấy mã từ nguồn chính thức và ưu tiên kiểm tra thêm chữ ký số (GPG) khi nhà phát hành có cung cấp."),
    ("MD5 và SHA-1 có dùng để kiểm tra file được không?", "Chỉ nên dùng để phát hiện lỗi tải về. MD5 và SHA-1 đã bị phá va chạm, kẻ xấu có thể tạo hai file khác nhau cùng một mã. Để kiểm tra an toàn, hãy dùng SHA-256 hoặc SHA-512."),
]
B1 = head(T1, "Muốn kiểm tra mã SHA-256 của file tải về, hãy tính mã của file trên máy bạn rồi so với mã do nhà phát hành công bố. Trên Windows gõ <code>certutil -hashfile tenfile SHA256</code>, trên Mac gõ <code>shasum -a 256 tenfile</code>, trên điện thoại dùng <a href=\"/cong-cu-hash/#tep\">công cụ hash của Frogvu</a>. Hai mã giống hệt nhau thì file không bị sửa.",
          [("la-gi", "Mã SHA-256 của file là gì?"), ("khi-nao", "Khi nào cần kiểm tra?"), ("online", "Cách 1: Dùng công cụ online (mọi thiết bị)"),
           ("windows", "Cách 2: Trên Windows"), ("mac-linux", "Cách 3: Trên Mac và Linux"), ("khong-khop", "Mã không khớp thì làm gì?"), ("luu-y", "Những lưu ý quan trọng")]) + f"""
<h2 id="la-gi">Mã SHA-256 của file là gì?</h2>
<p>SHA-256 là một hàm băm: bạn đưa vào bất kỳ dữ liệu nào, từ một chữ cái đến một file cài đặt vài GB, nó luôn trả ra một chuỗi dài 64 ký tự hex (256 bit). Chuỗi này được gọi là <b>mã băm</b>, <b>hash</b> hay <b>checksum</b>.</p>
<p>Điều làm SHA-256 hữu ích là chỉ cần file thay đổi dù chỉ một byte, mã băm sẽ khác hoàn toàn, không giống một chút nào. Và không ai có thể cố tình tạo ra một file khác mang đúng mã cũ. Vì thế, khi nhà phát hành công bố mã SHA-256 của file gốc, bạn chỉ cần tính lại trên máy mình: trùng là đúng bản gốc, lệch là có vấn đề.</p>
<p>Ví dụ, mã SHA-256 của chữ <code>frogvu</code> và chữ <code>Frogvu</code> khác nhau hoàn toàn dù chỉ khác một chữ in hoa. Bạn có thể tự thử ở tab <a href="{HASH}#van-ban">Băm văn bản</a>.</p>

<h2 id="khi-nao">Khi nào cần kiểm tra checksum?</h2>
<ul>
<li><b>Ví tiền điện tử:</b> Bitcoin Core, Electrum, Sparrow, phần mềm của ví cứng. Một bản ví bị chèn mã độc có thể lấy mất cụm từ khôi phục (seed) của bạn.</li>
<li><b>File cài hệ điều hành:</b> file ISO của Windows, Ubuntu, phần mềm cứu hộ USB.</li>
<li><b>Phần mềm tải từ trang trung gian, mirror, Google Drive, nhóm Telegram:</b> càng qua nhiều tay càng nên kiểm tra.</li>
<li><b>File quan trọng gửi qua mạng:</b> hợp đồng, bản thiết kế, dữ liệu sao lưu. Hai bên cùng tính mã để chắc chắn file nhận được y hệt file gửi.</li>
<li><b>File tải về bị lỗi lạ:</b> giải nén báo hỏng, cài đặt dừng giữa chừng. So mã giúp biết ngay file có bị tải thiếu hay không.</li>
</ul>

<h2 id="online">Cách 1: Dùng công cụ online (điện thoại, máy tính đều được)</h2>
<ol class="steps">
<li>Mở <a href="{HASH}#tep">frogvu.com/cong-cu-hash</a> và chọn tab <b>Băm tệp</b>.</li>
<li>Kéo thả file vào ô, hoặc bấm vào ô để chọn file. Trên điện thoại, chọn file trong mục Tệp/Downloads.</li>
<li>Công cụ hiện mã SHA-256 của file. File <b>không được tải lên máy chủ</b>: phép tính chạy bằng Web Crypto API ngay trong trình duyệt của bạn.</li>
<li>Dán mã do nhà phát hành công bố vào ô so sánh. Công cụ báo <b>khớp</b> hoặc <b>không khớp</b>, bạn không cần dò từng ký tự bằng mắt.</li>
</ol>
<p>Đây là cách nhanh nhất cho người không quen gõ lệnh, và là cách gần như duy nhất trên iPhone, Android. Với file rất lớn (vài GB), trình duyệt trên điện thoại có thể chậm hoặc thiếu bộ nhớ; khi đó hãy dùng máy tính với các lệnh bên dưới.</p>

<h2 id="windows">Cách 2: Kiểm tra SHA-256 trên Windows</h2>
<p>Windows có sẵn hai công cụ, không cần cài thêm gì.</p>
<h3>Dùng PowerShell</h3>
<ol class="steps">
<li>Mở thư mục chứa file, giữ <b>Shift</b> và bấm chuột phải vào chỗ trống, chọn <b>Mở trong Terminal</b> (hoặc Open PowerShell window here).</li>
<li>Gõ lệnh, thay tên file của bạn:
<pre><code>Get-FileHash .\\tenfile.exe -Algorithm SHA256</code></pre></li>
<li>So chuỗi ở cột <b>Hash</b> với mã nhà phát hành công bố.</li>
</ol>
<p>Mẹo: để PowerShell tự so sánh thay bạn, dán mã gốc vào lệnh sau. Kết quả <code>True</code> là khớp.</p>
<pre><code>(Get-FileHash .\\tenfile.exe).Hash -eq "DAN_MA_GOC_VAO_DAY"</code></pre>
<h3>Dùng Command Prompt (CMD)</h3>
<pre><code>certutil -hashfile tenfile.exe SHA256</code></pre>
<p>Lệnh <code>certutil</code> có trên cả Windows 7, 10 và 11. Bạn có thể thay <code>SHA256</code> bằng <code>SHA512</code> nếu nhà phát hành công bố mã SHA-512.</p>

<h2 id="mac-linux">Cách 3: Kiểm tra SHA-256 trên Mac và Linux</h2>
<p>Trên <b>macOS</b>, mở Terminal, gõ <code>shasum -a 256 </code> (có dấu cách ở cuối), rồi kéo file vào cửa sổ Terminal để tự điền đường dẫn và nhấn Enter:</p>
<pre><code>shasum -a 256 ~/Downloads/tenfile.dmg</code></pre>
<p>Trên <b>Linux</b>, dùng lệnh <code>sha256sum</code>:</p>
<pre><code>sha256sum tenfile.iso</code></pre>
<p>Nhiều dự án (Ubuntu, Bitcoin Core…) công bố cả file danh sách mã như <code>SHA256SUMS</code>. Đặt file đó cùng thư mục với file đã tải và chạy lệnh sau, máy sẽ báo <code>OK</code> cho từng file khớp:</p>
<pre><code>sha256sum --ignore-missing -c SHA256SUMS</code></pre>
<p>Trên Mac, lệnh tương đương là <code>shasum -a 256 -c SHA256SUMS</code>.</p>

<h2 id="khong-khop">Mã không khớp thì làm gì?</h2>
<ol>
<li><b>Đừng mở, đừng cài file đó.</b> Xóa nó đi.</li>
<li>Kiểm tra bạn có so đúng phiên bản không: mã của bản 64-bit khác bản 32-bit, bản Windows khác bản Mac, bản 1.2 khác bản 1.3.</li>
<li>Kiểm tra bạn có dùng đúng thuật toán không: mã SHA-256 dài 64 ký tự, SHA-512 dài 128 ký tự, MD5 chỉ 32 ký tự.</li>
<li>Tải lại file từ trang chính thức (gõ địa chỉ trực tiếp, không bấm link lạ) rồi tính lại.</li>
<li>Nếu vẫn lệch, báo cho nhà phát hành. Rất có thể bạn đã tải phải bản bị chỉnh sửa.</li>
</ol>

<h2 id="luu-y">Những lưu ý quan trọng</h2>
<div class="note"><b>Checksum không phải chữ ký số</b><p style="margin:6px 0 0">Nếu kẻ xấu chiếm được trang tải về, họ có thể đổi cả file lẫn mã SHA-256 hiển thị trên trang. Vì vậy với phần mềm quan trọng như ví tiền điện tử, hãy lấy mã từ nguồn chính thức (GitHub của dự án, trang gốc qua HTTPS) và kiểm tra thêm chữ ký GPG nếu dự án có công bố file <code>.asc</code> hoặc <code>.sig</code>.</p></div>
<ul>
<li>Không dùng MD5 hay SHA-1 để đảm bảo an toàn, chỉ dùng chúng để phát hiện lỗi tải về. Bảng so sánh các thuật toán có ở cuối trang <a href="{HASH}">công cụ hash</a>.</li>
<li>Mã băm không thể "giải mã" ngược ra file. Trang nào hứa "giải mã SHA-256" thực chất chỉ tra bảng các chuỗi ngắn đã băm sẵn.</li>
<li>Muốn hiểu sâu hơn SHA-256 hoạt động thế nào và vì sao Bitcoin dùng nó, đọc bài <a href="/kien-thuc-bao-mat/sha-256-bitcoin-bao-mat-web.html">SHA-256 là gì</a>.</li>
</ul>
""" + tail(P1, F1, HASH_CTA)

# ---------------- Bài 2: mật khẩu mạnh ----------------
P2, T2 = BAI[1]
D2 = "Cách tạo mật khẩu mạnh mà dễ nhớ bằng cụm từ ngẫu nhiên, các mật khẩu người Việt hay đặt rất dễ bị dò, cách tự kiểm tra độ mạnh và bật xác thực 2 lớp."
F2 = [
    ("Mật khẩu bao nhiêu ký tự là đủ mạnh?", "Với mật khẩu tự đặt, nên từ 12 đến 16 ký tự trở lên. Cách dễ nhất là dùng cụm 5–6 từ ngẫu nhiên: vừa dài vừa dễ nhớ hơn một chuỗi ký tự lộn xộn."),
    ("Kiểm tra mật khẩu trên trang web có bị lộ mật khẩu không?", "Tùy trang. Công cụ của Frogvu chạy hoàn toàn trong trình duyệt, mật khẩu không được gửi đi; bạn có thể ngắt mạng rồi mới gõ để chắc chắn. Dù vậy, thói quen an toàn là thử với một mật khẩu tương tự chứ không dán mật khẩu thật đang dùng."),
    ("Có nên đổi mật khẩu định kỳ 3 tháng một lần?", "Không bắt buộc. Hướng dẫn mới của NIST (Mỹ) khuyên không ép đổi định kỳ vì người dùng thường chỉ thêm số 1, 2, 3 vào cuối. Chỉ đổi ngay khi nghi bị lộ hoặc dịch vụ thông báo rò rỉ dữ liệu."),
    ("Dùng chung một mật khẩu mạnh cho nhiều tài khoản được không?", "Không nên. Khi một trang bị rò rỉ, kẻ xấu sẽ thử mật khẩu đó ở Facebook, email, ngân hàng, sàn crypto. Mỗi tài khoản quan trọng cần một mật khẩu riêng; trình quản lý mật khẩu sẽ nhớ hộ bạn."),
    ("Xác thực 2 lớp bằng SMS có an toàn không?", "Tốt hơn không có, nhưng SMS có thể bị chiếm qua lừa nhà mạng cấp lại SIM. Với email và tài khoản sàn, nên dùng ứng dụng xác thực (Google Authenticator, Microsoft Authenticator…), khóa bảo mật hoặc passkey."),
]
B2 = head(T2, "Mật khẩu mạnh là mật khẩu <b>dài</b>, <b>ngẫu nhiên</b> và <b>không dùng lại</b> ở nơi khác. Cách dễ nhất là ghép 5–6 từ ngẫu nhiên thành một cụm mật khẩu, ví dụ <code>sen-ếch-gió-mõ-lúa-trăng</code>, rồi lưu vào trình quản lý mật khẩu và bật xác thực 2 lớp. Bạn có thể tạo cụm từ và đo độ mạnh ngay ở <a href=\"/cong-cu-hash/#mat-khau\">công cụ của Frogvu</a>.",
          [("vi-sao", "Vì sao mật khẩu yếu bị dò ra rất nhanh"), ("de-doan", "Những kiểu mật khẩu nên tránh"), ("cum-tu", "Cách tạo mật khẩu mạnh mà dễ nhớ"),
           ("kiem-tra", "Tự kiểm tra độ mạnh mật khẩu"), ("quan-ly", "Không phải nhớ: dùng trình quản lý mật khẩu"), ("2-lop", "Lớp bảo vệ thứ hai: 2FA và passkey")]) + f"""
<h2 id="vi-sao">Vì sao mật khẩu yếu bị dò ra rất nhanh?</h2>
<p>Kẻ xấu hiếm khi "đoán" từng mật khẩu bằng tay. Họ dùng máy để thử hàng loạt, theo hai kiểu chính:</p>
<ul>
<li><b>Đoán trực tuyến:</b> thử đăng nhập liên tục vào Facebook, email… Các dịch vụ thường khóa sau vài lần sai, nên tốc độ chỉ khoảng vài lần mỗi giây.</li>
<li><b>Dò ngoại tuyến sau khi rò rỉ:</b> khi một trang web bị lộ cơ sở dữ liệu, kẻ tấn công lấy được mật khẩu ở dạng đã băm và thử trên máy riêng, không bị giới hạn. Nếu trang đó băm bằng hàm nhanh như MD5 hay SHA-256, một dàn card đồ họa có thể thử <b>hàng chục đến hàng trăm tỷ</b> mật khẩu mỗi giây.</li>
</ul>
<p>Ở tốc độ đó, mật khẩu 8 ký tự chỉ gồm chữ thường và số bị vét cạn trong chưa đầy một phút. Còn những mật khẩu "nghe có vẻ khó" như <code>Anhyeuem@123</code> thì nằm sẵn trong danh sách thử đầu tiên.</p>

<h2 id="de-doan">Những kiểu mật khẩu nên tránh</h2>
<table><thead><tr><th>Kiểu mật khẩu</th><th>Ví dụ</th><th>Vì sao yếu</th></tr></thead><tbody>
<tr><td>Dãy số, dãy phím</td><td>123456, 12345678, qwerty, 111111</td><td>Luôn đứng đầu mọi danh sách mật khẩu bị lộ</td></tr>
<tr><td>Từ tiếng Việt quen thuộc</td><td>matkhau, anhyeuem, iloveyou, emyeuanh</td><td>Có trong từ điển dò mật khẩu tiếng Việt</td></tr>
<tr><td>Ngày sinh, số điện thoại</td><td>15081995, 0912345678</td><td>Dễ tìm trên Facebook, Zalo của bạn</td></tr>
<tr><td>Tên + năm sinh</td><td>Hung1995, LanAnh2000</td><td>Mẫu quá phổ biến, máy dò thử đầu tiên</td></tr>
<tr><td>Thay chữ bằng ký hiệu</td><td>P@ssw0rd, M@tkh@u</td><td>Phần mềm dò tự thử các phép thay này</td></tr>
<tr><td>Thêm số vào cuối khi bị bắt đổi</td><td>Matkhau1 → Matkhau2</td><td>Biết mật khẩu cũ là đoán được mật khẩu mới</td></tr>
</tbody></table>

<h2 id="cum-tu">Cách tạo mật khẩu mạnh mà dễ nhớ</h2>
<p>Bí quyết là <b>độ dài và sự ngẫu nhiên</b>, không phải ký tự đặc biệt. Một cụm gồm nhiều từ được chọn ngẫu nhiên (passphrase) vừa khó dò hơn chuỗi 8 ký tự lộn xộn, vừa dễ nhớ hơn nhiều.</p>
<ol class="steps">
<li>Mở tab <a href="{HASH}#mat-khau">Độ mạnh mật khẩu</a> trong công cụ hash của Frogvu.</li>
<li>Ở phần <b>Tạo cụm mật khẩu ngẫu nhiên dễ nhớ</b>, chọn số từ: 5 từ cho tài khoản thường, 6–7 từ cho email chính, ví crypto, trình quản lý mật khẩu.</li>
<li>Bấm <b>Tạo cụm mật khẩu</b>. Công cụ dùng bộ sinh số ngẫu nhiên an toàn <code>crypto.getRandomValues()</code> của trình duyệt và hiện số bit ngẫu nhiên của cụm từ (càng cao càng khó dò).</li>
<li>Nếu cụm từ khó đọc, bấm tạo lại. Đừng tự sửa thành từ mình thích, vì như vậy sẽ bớt ngẫu nhiên.</li>
<li>Tự tưởng tượng một câu chuyện nối các từ lại với nhau để nhớ, ví dụ "con <i>ếch</i> ngồi trên lá <i>sen</i> nghe <i>gió</i> thổi tiếng <i>mõ</i>".</li>
</ol>
<p>Không muốn dùng công cụ? Bạn có thể tung xúc xắc để chọn từ trong một danh sách từ (cách gọi là Diceware). Điều quan trọng là từ được chọn bởi <b>may rủi</b>, không phải do bạn nghĩ ra, vì con người rất kém trong việc tạo ra sự ngẫu nhiên.</p>

<h2 id="kiem-tra">Tự kiểm tra độ mạnh mật khẩu</h2>
<p>Gõ thử một mật khẩu vào ô <b>Mật khẩu</b> trong <a href="{HASH}#mat-khau">công cụ</a>. Công cụ ước lượng thời gian cần để dò ra trong 3 tình huống:</p>
<ul>
<li><b>Đoán online</b> (khoảng 10 lần/giây, có giới hạn đăng nhập).</li>
<li><b>Bị lộ dạng băm nhanh</b> như MD5/SHA-256 (khoảng 100 tỷ lần/giây).</li>
<li><b>Bị lộ dạng băm chậm</b> như bcrypt/Argon2 (khoảng 100.000 lần/giây).</li>
</ul>
<p>Công cụ cũng nhận ra các mẫu dễ đoán như <code>1234</code>, <code>qwerty</code>, năm sinh và những mật khẩu phổ biến của người Việt như "matkhau", "anhyeuem". Mọi phép tính chạy trong máy bạn, không gửi đi đâu.</p>
<p>Để biết email của mình đã từng nằm trong vụ rò rỉ dữ liệu nào chưa, bạn có thể tra ở <a href="https://haveibeenpwned.com/" rel="noopener" target="_blank">haveibeenpwned.com</a>. Nếu có, hãy đổi mật khẩu ở dịch vụ đó và mọi nơi bạn đã dùng lại mật khẩu ấy.</p>

<h2 id="quan-ly">Không phải nhớ: dùng trình quản lý mật khẩu</h2>
<p>Bạn chỉ cần nhớ <b>một</b> cụm mật khẩu thật mạnh để mở trình quản lý mật khẩu. Mọi mật khẩu khác để trình quản lý tạo ngẫu nhiên và tự điền. Một số lựa chọn phổ biến:</p>
<ul>
<li><b>Có sẵn, miễn phí:</b> Trình quản lý mật khẩu của Google (trong Chrome và Android), ứng dụng Mật khẩu/iCloud Keychain trên iPhone, Mac.</li>
<li><b>Ứng dụng riêng:</b> Bitwarden (có bản miễn phí, mã nguồn mở), 1Password, KeePassXC (lưu file trên máy, không cần tài khoản).</li>
</ul>
<p>Với cụm từ khôi phục ví crypto (seed), <b>không</b> lưu vào trình quản lý mật khẩu hay chụp ảnh. Hãy chép ra giấy hoặc tấm kim loại và cất ở nơi an toàn.</p>

<h2 id="2-lop">Lớp bảo vệ thứ hai: 2FA và passkey</h2>
<p>Dù mật khẩu mạnh đến đâu, nó vẫn có thể bị lộ qua trang web giả mạo hay phần mềm gián điệp. Xác thực 2 lớp (2FA) giúp kẻ xấu có mật khẩu cũng không vào được tài khoản.</p>
<ul>
<li>Ưu tiên <b>ứng dụng xác thực</b> (Google Authenticator, Microsoft Authenticator, Authy) hoặc <b>khóa bảo mật</b> phần cứng. Mã qua SMS là lựa chọn cuối cùng.</li>
<li>Bật 2FA trước tiên cho <b>email chính</b>, vì email là chìa khóa để lấy lại mọi tài khoản khác. Sau đó là Facebook, Zalo, ngân hàng, sàn giao dịch.</li>
<li>Nếu dịch vụ hỗ trợ <b>passkey</b> (đăng nhập bằng vân tay, khuôn mặt), hãy bật. Passkey không thể bị lừa nhập vào trang giả như mật khẩu.</li>
<li>Không bao giờ đọc mã OTP cho người gọi điện tự xưng là ngân hàng, công an hay nhân viên sàn.</li>
</ul>
""" + tail(P2, F2, HASH_CTA, "Các con số tốc độ dò mật khẩu trong bài là ước lượng để so sánh, thực tế phụ thuộc vào phần cứng của kẻ tấn công và cách dịch vụ lưu mật khẩu.")

# ---------------- Bài 3: QR Wi-Fi ----------------
P3, T3 = BAI[2]
D3 = "Tạo mã QR Wi-Fi miễn phí cho quán, cửa hàng: nhập tên và mật khẩu, tải PNG về in, khách quét camera là vào mạng. Kèm cách chia sẻ Wi-Fi bằng QR trên điện thoại."
F3 = [
    ("Mã QR Wi-Fi có hết hạn không?", "Không. Mã QR Wi-Fi chứa trực tiếp tên mạng và mật khẩu, không đi qua máy chủ nào nên không bao giờ hết hạn. Chỉ khi bạn đổi tên Wi-Fi hoặc mật khẩu thì phải tạo và in mã mới."),
    ("iPhone có quét được mã QR Wi-Fi không?", "Được. Từ iOS 11 trở lên, mở ứng dụng Camera, hướng vào mã, bấm thông báo \"Kết nối với mạng…\" hiện lên. Không cần cài thêm ứng dụng."),
    ("Vì sao quét mã xong không vào được mạng?", "Thường do gõ sai tên Wi-Fi (phân biệt chữ hoa, chữ thường, dấu cách), sai mật khẩu, hoặc chọn sai kiểu bảo mật. Hãy thử kết nối bằng tay với đúng thông tin đó trước, rồi tạo lại mã."),
    ("Tạo mã QR Wi-Fi ở Frogvu có lưu mật khẩu của tôi không?", "Không. Mã được tạo ngay trong trình duyệt bằng thư viện chạy trên máy bạn, tên mạng và mật khẩu không gửi lên máy chủ."),
    ("Wi-Fi chuẩn WPA3 thì chọn kiểu bảo mật nào?", "Chọn WPA/WPA2. Đa số điện thoại đời mới vẫn kết nối được. Nếu máy cũ không vào, hãy bật chế độ WPA2/WPA3 hỗn hợp trong cài đặt router."),
]
B3 = head(T3, "Để tạo mã QR Wi-Fi, mở <a href=\"/tao-ma-qr/\">frogvu.com/tao-ma-qr</a>, chọn loại <b>Wi-Fi</b>, nhập đúng tên mạng và mật khẩu, chọn kiểu bảo mật WPA/WPA2 rồi tải ảnh PNG về in. Khách chỉ cần mở camera điện thoại, quét mã và bấm kết nối. Miễn phí, mã không hết hạn, mật khẩu không gửi đi đâu.",
          [("loi-ich", "Vì sao quán nên có mã QR Wi-Fi"), ("cach-tao", "Cách tạo mã QR Wi-Fi từng bước"), ("quet", "Khách quét mã thế nào"),
           ("chia-se", "Chia sẻ Wi-Fi bằng QR ngay trên điện thoại"), ("in-an", "Mẹo in và đặt mã QR"), ("bao-mat", "Lưu ý bảo mật"), ("loi", "Sửa lỗi thường gặp")]) + f"""
<h2 id="loi-ich">Vì sao quán nên có mã QR Wi-Fi?</h2>
<p>Câu khách hỏi nhiều nhất ở quán cà phê, quán ăn, tiệm tóc hay nhà nghỉ có lẽ là "Wi-Fi quán tên gì, mật khẩu bao nhiêu?". Một tấm mã QR đặt trên bàn giải quyết chuyện đó:</p>
<ul>
<li>Khách tự kết nối trong 3 giây, không phải gọi nhân viên.</li>
<li>Không còn cảnh gõ sai mật khẩu dài như <code>CafeSongCong@2026</code>.</li>
<li>Bạn có thể đặt mật khẩu dài và khó hơn mà khách không phàn nàn.</li>
<li>Trông chuyên nghiệp hơn tờ giấy viết tay dán ở quầy.</li>
</ul>

<h2 id="cach-tao">Cách tạo mã QR Wi-Fi từng bước</h2>
<ol class="steps">
<li>Mở <a href="{QR}">frogvu.com/tao-ma-qr</a> trên điện thoại hoặc máy tính.</li>
<li>Ở ô <b>Loại mã</b>, chọn <b>Wi-Fi</b>.</li>
<li>Nhập <b>Tên Wi-Fi</b> (SSID) giống hệt tên hiện trong danh sách Wi-Fi, kể cả chữ hoa, chữ thường và dấu cách. Ví dụ <code>Quan Ca Phe ABC</code> khác với <code>quan ca phe abc</code>.</li>
<li>Nhập <b>Mật khẩu</b>. Ký tự đặc biệt như <code>;</code> <code>:</code> <code>,</code> <code>"</code> được công cụ tự xử lý đúng chuẩn, bạn cứ gõ bình thường.</li>
<li>Chọn <b>Bảo mật</b>: hầu hết router gia đình và quán là <b>WPA/WPA2</b>. Chọn <b>Không mật khẩu</b> nếu là mạng mở.</li>
<li>Kiểm tra mã bằng chính điện thoại của bạn (tắt Wi-Fi rồi quét thử), sau đó bấm tải <b>ảnh PNG</b> để in.</li>
</ol>
<p>Bên trong, mã QR chỉ chứa một dòng chữ theo chuẩn chung, dạng <code>WIFI:T:WPA;S:tên mạng;P:mật khẩu;;</code>. Điện thoại đọc dòng chữ đó và tự điền vào phần cài đặt Wi-Fi.</p>

<h2 id="quet">Khách quét mã thế nào?</h2>
<ul>
<li><b>iPhone (iOS 11 trở lên):</b> mở ứng dụng <b>Camera</b>, hướng vào mã, bấm dòng "Kết nối với mạng…" hiện ở trên.</li>
<li><b>Android:</b> mở <b>Camera</b> hoặc <b>Google Lens</b>; một số máy Samsung, Xiaomi, Oppo có nút quét QR ngay trong phần cài đặt Wi-Fi (biểu tượng QR cạnh chữ "Thêm mạng").</li>
<li>Nếu khách quét bằng ứng dụng khác như Zalo hay ứng dụng ngân hàng, đôi khi chỉ hiện ra dòng chữ chứa mật khẩu chứ không tự kết nối. Khi đó hãy hướng dẫn khách dùng camera gốc của máy.</li>
</ul>

<h2 id="chia-se">Chia sẻ Wi-Fi bằng QR ngay trên điện thoại</h2>
<p>Nếu chỉ cần cho một người bạn vào mạng nhà mình, điện thoại của bạn có thể tự tạo mã QR mà không cần công cụ nào:</p>
<ul>
<li><b>Android 10 trở lên:</b> vào <b>Cài đặt › Wi-Fi</b>, bấm vào mạng đang kết nối (hoặc biểu tượng bánh răng), chọn <b>Chia sẻ</b> hoặc <b>Mã QR</b>. Máy có thể hỏi vân tay hoặc mã khóa.</li>
<li><b>iPhone iOS 18 trở lên:</b> mở ứng dụng <b>Mật khẩu</b>, chọn mục <b>Wi-Fi</b>, bấm vào tên mạng và chọn <b>Hiển thị mã QR mạng</b>. Giữa hai iPhone, bạn cũng có thể đưa máy lại gần để chia sẻ mật khẩu.</li>
</ul>
<p>Cách này tiện khi ở nhà. Còn ở quán, một tấm mã in sẵn vẫn tiện hơn nhiều vì khách không phải chờ bạn mở máy.</p>

<h2 id="in-an">Mẹo in và đặt mã QR Wi-Fi</h2>
<ul>
<li><b>Kích thước:</b> in mã cạnh tối thiểu 3–4 cm cho thẻ đặt bàn, 8–10 cm nếu dán trên tường cách xa 1 mét.</li>
<li><b>Ghi kèm chữ:</b> "Quét để vào Wi-Fi" cùng tên mạng và mật khẩu nhỏ bên dưới, cho người dùng máy cũ có thể gõ tay.</li>
<li><b>Chất liệu:</b> ép plastic hoặc in decal để không bị ướt, nhòe. Tránh dán sau mặt kính bóng loáng gây chói.</li>
<li><b>Vị trí:</b> trên bàn, ở quầy thu ngân và gần chỗ ngồi chờ. Có thể in chung một tấm với <a href="/huong-dan/tao-ma-qr-cho-cua-hang/">mã QR Zalo của quán</a> để khách vừa vào mạng vừa lưu Zalo.</li>
<li><b>Thử trước khi in nhiều:</b> quét bằng ít nhất một iPhone và một máy Android.</li>
</ul>

<h2 id="bao-mat">Lưu ý bảo mật</h2>
<ul>
<li>Ai có mã QR cũng có mật khẩu Wi-Fi. Hãy dùng <b>mạng khách</b> (Guest) riêng nếu router hỗ trợ, tách với mạng của máy tính thu ngân, camera và máy in.</li>
<li>Đổi mật khẩu Wi-Fi khách định kỳ nếu thấy mạng chậm vì người ngoài dùng ké, rồi in mã mới.</li>
<li>Đổi mật khẩu đăng nhập trang quản trị router (thường là admin/admin) để khách không vào chỉnh được.</li>
<li>Thỉnh thoảng kiểm tra mã QR dán trong quán có bị ai dán đè mã lạ lên không.</li>
</ul>

<h2 id="loi">Sửa lỗi thường gặp</h2>
<table><thead><tr><th>Hiện tượng</th><th>Cách xử lý</th></tr></thead><tbody>
<tr><td>Quét xong báo "Không thể kết nối"</td><td>Kiểm tra lại tên mạng (hoa/thường, dấu cách) và mật khẩu, tạo lại mã</td></tr>
<tr><td>Camera không nhận ra mã</td><td>In to hơn, đủ sáng, để viền trắng quanh mã, lau camera</td></tr>
<tr><td>Chỉ hiện dòng chữ WIFI:…</td><td>Khách đang dùng app quét không hỗ trợ, chuyển sang camera gốc</td></tr>
<tr><td>Mạng 5 GHz và 2.4 GHz tên khác nhau</td><td>Tạo hai mã riêng, hoặc gộp chung một tên trong cài đặt router</td></tr>
<tr><td>Vừa đổi mật khẩu Wi-Fi</td><td>Mã cũ hết tác dụng, tạo và in mã mới</td></tr>
</tbody></table>
""" + tail(P3, F3, QR_CTA)

# ---------------- Bài 4: câu lệnh ChatGPT bán hàng ----------------
P4, T4 = BAI[3]
D4 = "25 câu lệnh ChatGPT tiếng Việt cho chủ shop: viết bài Facebook, mô tả sản phẩm, kịch bản TikTok, trả lời khách, chốt đơn, khuyến mãi. Chép là dùng được."
PROMPTS = [
    ("Chuẩn bị: dạy AI hiểu cửa hàng", [
        ("Hồ sơ cửa hàng", "Bạn là trợ lý marketing cho cửa hàng của tôi. Thông tin: tên [tên cửa hàng], bán [sản phẩm], ở [khu vực], khách chính là [đối tượng], giá từ [khoảng giá], điểm mạnh là [điểm mạnh], giọng văn [thân thiện/sang trọng/hài hước]. Ghi nhớ và trả lời mọi yêu cầu tiếp theo theo đúng thông tin này, bằng tiếng Việt đời thường."),
        ("Tìm điểm khác biệt", "Dựa trên thông tin cửa hàng ở trên, liệt kê 5 lý do khách nên mua ở tôi thay vì cửa hàng khác cùng khu vực. Mỗi lý do 1 câu, cụ thể, không chung chung."),
        ("Chân dung khách hàng", "Mô tả 3 kiểu khách hàng chính của cửa hàng tôi: tuổi, công việc, họ lo lắng điều gì khi mua [sản phẩm], họ hay lướt mạng xã hội nào và giờ nào."),
    ]),
    ("Viết bài Facebook, Zalo", [
        ("Bài bán hàng ngắn", "Viết 3 mẫu bài đăng Facebook bán [sản phẩm], mỗi bài dưới 80 chữ, câu đầu phải gây tò mò, có 2–3 biểu tượng cảm xúc, kết thúc bằng lời kêu gọi nhắn tin hoặc gọi [số điện thoại]. Không dùng từ ngữ phóng đại như \"tốt nhất\", \"số 1\"."),
        ("Bài kể chuyện", "Viết một bài Facebook khoảng 150 chữ kể câu chuyện thật về [kỷ niệm/khách hàng/lý do mở quán], cuối bài giới thiệu nhẹ nhàng [sản phẩm]. Giọng chân thành, không quảng cáo lộ liễu."),
        ("Lịch đăng bài 1 tuần", "Lập lịch đăng bài Facebook 7 ngày cho cửa hàng tôi: mỗi ngày 1 chủ đề (giới thiệu sản phẩm, hậu trường, phản hồi khách, mẹo hữu ích, khuyến mãi, hỏi đáp, vui vẻ cuối tuần), kèm giờ đăng gợi ý và tiêu đề."),
        ("Tin nhắn Zalo OA cho khách cũ", "Viết tin nhắn Zalo gửi khách cũ thông báo [hàng mới/khuyến mãi], dưới 60 chữ, xưng hô [anh/chị/bạn], có lý do vì sao nhắn cho họ, không gây cảm giác spam."),
    ]),
    ("Mô tả sản phẩm", [
        ("Mô tả bán hàng", "Viết mô tả cho sản phẩm [tên sản phẩm] với thông tin [chất liệu, kích thước, công dụng, giá]. Gồm: 1 câu mở đầu nói lợi ích chính, 4 gạch đầu dòng tính năng, 1 đoạn ngắn ai nên dùng, 1 câu cam kết [đổi trả/bảo hành]."),
        ("Viết lại cho sàn TMĐT", "Viết lại mô tả sau cho Shopee/TikTok Shop: tiêu đề dưới 120 ký tự có từ khóa [từ khóa], mô tả chia đoạn ngắn dễ đọc trên điện thoại. Mô tả gốc: [dán mô tả]."),
        ("Đặt tên sản phẩm, combo", "Gợi ý 10 cái tên ngắn, dễ nhớ, dễ đọc cho [sản phẩm/combo] bán cho [đối tượng khách]. Mỗi tên kèm 1 câu giải thích vì sao hợp. Tránh tên trùng thương hiệu nổi tiếng."),
        ("So sánh các mẫu", "Lập bảng so sánh 3 mẫu [sản phẩm A, B, C] của tôi theo giá, ưu điểm, phù hợp với ai, để khách dễ chọn. Viết thêm 1 câu tư vấn nên chọn mẫu nào cho người mới."),
    ]),
    ("Video TikTok, Reels, livestream", [
        ("Kịch bản video 30 giây", "Viết kịch bản video TikTok 30 giây giới thiệu [sản phẩm]: 3 giây đầu là câu hook gây chú ý, phần giữa chia cảnh quay (quay gì, nói gì), kết thúc bằng lời kêu gọi. Quay được bằng điện thoại, không cần diễn viên."),
        ("10 ý tưởng video", "Cho tôi 10 ý tưởng video ngắn cho cửa hàng [loại cửa hàng], không lặp lại kiểu \"giới thiệu sản phẩm\". Mỗi ý tưởng 1 dòng, ghi rõ cảnh quay chính."),
        ("Dàn ý livestream", "Lập dàn ý livestream 30 phút bán [sản phẩm]: chào hỏi, giới thiệu, demo, trả lời câu hỏi thường gặp, mini game giữ người xem, chốt đơn. Ghi thời lượng từng phần và câu nói mẫu."),
        ("Chú thích và hashtag", "Viết 5 chú thích ngắn (caption) cho video về [nội dung video] kèm 5 hashtag tiếng Việt phù hợp, tránh hashtag quá chung chung như #fyp."),
    ]),
    ("Trả lời khách và chốt đơn", [
        ("Trả lời hỏi giá", "Khách nhắn \"giá bao nhiêu\" khi xem bài [sản phẩm]. Viết 3 mẫu trả lời: báo giá rõ ràng, hỏi thêm nhu cầu để tư vấn đúng mẫu, mời đặt hàng. Mỗi mẫu dưới 50 chữ, thân thiện."),
        ("Khách chê đắt", "Khách nói \"bên kia rẻ hơn\". Viết câu trả lời lịch sự giải thích giá trị sản phẩm của tôi ([điểm mạnh]), không chê đối thủ, có thể đề xuất [ưu đãi nhỏ] nếu khách chốt hôm nay."),
        ("Khách im lặng sau khi hỏi", "Viết 2 tin nhắn nhắc khéo khách đã hỏi [sản phẩm] hôm qua nhưng chưa trả lời, không làm phiền, có lý do để nhắn (còn ít hàng, quà tặng, giải đáp thêm)."),
        ("Trả lời đánh giá 1 sao", "Viết câu trả lời cho đánh giá 1 sao trên Google Maps: \"[dán đánh giá]\". Bình tĩnh, cảm ơn góp ý, nhận phần sai nếu có, nói rõ cửa hàng sẽ làm gì, mời khách liên hệ [số điện thoại]. Không cãi, không đổ lỗi."),
        ("Cảm ơn sau khi mua", "Viết tin nhắn cảm ơn khách vừa mua [sản phẩm], kèm 1 mẹo sử dụng/bảo quản, và lời mời đánh giá 5 sao trên Google Maps theo link [link] một cách tự nhiên."),
    ]),
    ("Khuyến mãi và Google", [
        ("Ý tưởng khuyến mãi", "Gợi ý 5 chương trình khuyến mãi cho cửa hàng tôi vào dịp [Tết/khai trương/cuối tháng] mà không phải giảm giá sâu, ví dụ combo, quà tặng, tích điểm. Mỗi ý có tên gọi hấp dẫn và cách làm."),
        ("Thể lệ minigame", "Viết thể lệ minigame Facebook \"[tên minigame]\" để tăng tương tác: cách tham gia, thời gian, giải thưởng [giải], cách chọn người thắng minh bạch. Ngắn gọn, dễ hiểu."),
        ("Bài đăng Google Maps", "Viết bài cập nhật cho hồ sơ Google Maps của cửa hàng, dưới 300 ký tự, có từ khóa \"[sản phẩm] [khu vực]\", nhắc giờ mở cửa [giờ] và lời mời ghé."),
        ("Câu hỏi thường gặp cho website", "Viết 6 câu hỏi thường gặp kèm trả lời ngắn cho trang web cửa hàng tôi (giá, giao hàng, đổi trả, thanh toán, bảo hành, giờ mở cửa), dùng thông tin: [dán thông tin]."),
        ("Kiểm tra lại bài viết", "Đọc bài sau và chỉ ra: lỗi chính tả, câu khó hiểu, chỗ nào có thể sai sự thật hoặc phóng đại dễ bị phạt theo quy định quảng cáo, rồi viết lại bản đã sửa: [dán bài]."),
    ]),
]
_n = [0]


def _prompt(title, text):
    _n[0] += 1
    return f'<div class="prompt"><b>{_n[0]}. {title}</b>{text}</div>'


PROMPT_HTML = "".join(
    f'<h2 id="nhom-{i + 1}">{g}</h2>' + "".join(_prompt(t, x) for t, x in items)
    for i, (g, items) in enumerate(PROMPTS))
assert _n[0] == 25, _n[0]
F4 = [
    ("Câu lệnh này dùng được với Gemini, Claude hay Copilot không?", "Được. Các câu lệnh viết bằng tiếng Việt thông thường nên dùng được với ChatGPT, Gemini, Claude, Copilot, Meta AI… Mỗi công cụ trả lời hơi khác nhau, bạn có thể thử hai công cụ và chọn bài hay hơn."),
    ("Dùng ChatGPT bản miễn phí có đủ không?", "Đủ cho việc viết bài, mô tả sản phẩm và trả lời khách. Bản trả phí chủ yếu nhanh hơn, ít bị giới hạn lượt và xử lý được ảnh, file tốt hơn."),
    ("AI viết sai thông tin thì sao?", "AI có thể bịa ra giá, công dụng hay chương trình không có thật. Luôn đọc lại trước khi đăng, đặc biệt là giá, số điện thoại, địa chỉ và các cam kết về chất lượng. Câu lệnh số 1 (hồ sơ cửa hàng) giúp AI ít sai hơn."),
    ("Có nên dán thông tin khách hàng vào ChatGPT không?", "Không nên dán số điện thoại, địa chỉ hay thông tin cá nhân của khách. Khi cần AI giúp trả lời, hãy xóa hoặc thay thông tin cá nhân bằng chữ như [tên khách]."),
    ("Làm sao để AI viết đúng giọng của shop mình?", "Dán 2–3 bài cũ bạn thích vào và nói \"Hãy học giọng văn của các bài này\". Sau đó mới yêu cầu viết bài mới. Mỗi lần AI viết chưa ưng, hãy nói rõ chỗ cần sửa thay vì yêu cầu viết lại từ đầu."),
]
B4 = head(T4, "Để ChatGPT viết bài bán hàng hay, hãy cho nó biết cửa hàng bạn bán gì, cho ai, giá bao nhiêu, rồi yêu cầu rõ độ dài, giọng văn và lời kêu gọi. Bài này có 25 câu lệnh tiếng Việt chia 6 nhóm: chuẩn bị, bài Facebook, mô tả sản phẩm, video, trả lời khách và khuyến mãi. Chép, thay chữ trong [ngoặc vuông] là dùng được.",
          [("cach-dung", "Cách dùng câu lệnh để AI viết hay")] + [(f"nhom-{i + 1}", g) for i, (g, _) in enumerate(PROMPTS)] + [("luu-y", "Lưu ý khi dùng AI bán hàng")]) + f"""
<h2 id="cach-dung">Cách dùng câu lệnh để AI viết hay</h2>
<p>ChatGPT, Gemini hay Claude đều viết tốt hơn hẳn khi bạn cho chúng đủ bối cảnh. Một câu lệnh tốt thường có 4 phần:</p>
<ol>
<li><b>Vai trò:</b> "Bạn là trợ lý marketing cho cửa hàng…"</li>
<li><b>Thông tin:</b> bán gì, giá bao nhiêu, ở đâu, khách là ai, điểm mạnh là gì.</li>
<li><b>Yêu cầu cụ thể:</b> viết cái gì, dài bao nhiêu chữ, cho mạng xã hội nào.</li>
<li><b>Giới hạn:</b> giọng văn, từ cần tránh, cách kết thúc.</li>
</ol>
<p>Mẹo quan trọng nhất: dùng <b>câu lệnh số 1</b> ở đầu mỗi cuộc trò chuyện. Sau đó các câu lệnh khác chỉ cần ngắn gọn, AI vẫn viết đúng thông tin cửa hàng. Nếu kết quả chưa ưng, đừng xóa đi làm lại; hãy trả lời kiểu "ngắn hơn", "bớt biểu tượng cảm xúc", "giọng trẻ trung hơn".</p>
<p>Bạn chỉ cần thay phần chữ trong <b>[ngoặc vuông]</b> bằng thông tin thật của mình.</p>
{PROMPT_HTML}
<h2 id="luu-y">Lưu ý khi dùng AI bán hàng</h2>
<ul>
<li><b>Luôn đọc lại trước khi đăng.</b> AI có thể viết sai giá, bịa ra công dụng hoặc chương trình không có thật.</li>
<li><b>Không phóng đại.</b> Tránh "tốt nhất", "số 1", "chữa khỏi"… nhất là với thực phẩm, mỹ phẩm, sản phẩm sức khỏe, vì dễ vi phạm quy định quảng cáo và mất lòng tin của khách.</li>
<li><b>Giữ bí mật thông tin khách.</b> Không dán số điện thoại, địa chỉ hay ảnh giấy tờ của khách vào công cụ AI.</li>
<li><b>Thêm chất riêng.</b> Sửa vài câu bằng giọng của chính bạn, thêm ảnh thật của cửa hàng. Bài 100% do AI viết thường nghe na ná nhau.</li>
<li><b>Đo kết quả.</b> Ghi lại bài nào có nhiều tin nhắn, đơn hàng nhất để lần sau yêu cầu AI viết theo kiểu đó.</li>
</ul>
<p>Muốn có thêm 5 câu lệnh mẫu và các công cụ AI khác cho cửa hàng, xem trang <a href="{AI}">Công cụ AI cho chủ cửa hàng</a>.</p>
""" + tail(P4, F4, AI_CTA)

# ---------------- Bài 5: đào Bitcoin ----------------
P5, T5 = BAI[4]
D5 = "Đào Bitcoin là gì, Proof of Work, nonce, độ khó, thưởng 3,125 BTC hoạt động thế nào. Tự thử đào bằng SHA-256 trên trình duyệt và vì sao đào ở nhà không còn lãi."
F5 = [
    ("Đào Bitcoin bằng điện thoại có được không?", "Về kỹ thuật thì chạy được, nhưng sức mạnh của điện thoại quá nhỏ so với cả mạng lưới nên gần như không bao giờ tìm được khối và tốn pin, nóng máy. Các ứng dụng \"đào coin trên điện thoại\" hứa trả Bitcoin thường chỉ là điểm thưởng, quảng cáo hoặc lừa đảo."),
    ("Đào Bitcoin bằng máy tính ở nhà có lãi không?", "Hầu như không. CPU và card đồ họa không thể cạnh tranh với máy đào chuyên dụng ASIC. Ngay cả với ASIC, lãi hay lỗ còn phụ thuộc giá điện, giá Bitcoin và độ khó mạng, nên cần tính kỹ trước khi đầu tư."),
    ("Mỗi khối Bitcoin được thưởng bao nhiêu?", "Từ đợt halving tháng 4/2024, mỗi khối mới được thưởng 3,125 BTC cộng phí giao dịch trong khối. Phần thưởng này giảm một nửa sau mỗi 210.000 khối, khoảng 4 năm một lần; đợt tiếp theo dự kiến vào khoảng năm 2028."),
    ("Công cụ thử đào của Frogvu có đào ra Bitcoin thật không?", "Không. Công cụ dùng đúng thuật toán SHA-256 kép như Bitcoin để bạn thấy Proof of Work hoạt động thế nào, nhưng với dữ liệu tự nhập và độ khó rất thấp. Không có Bitcoin hay phần thưởng nào được tạo ra."),
    ("Máy tính lượng tử có làm hỏng việc đào Bitcoin không?", "Thuật toán Grover trên máy tính lượng tử về lý thuyết chỉ tăng tốc tìm kiếm khoảng căn bậc hai, nên không phá được Proof of Work. Rủi ro lớn hơn nằm ở chữ ký số của ví. Xem bài <a href=\"/kien-thuc-bao-mat/may-tinh-luong-tu-co-pha-duoc-vi-bitcoin.html\">Máy tính lượng tử có phá được ví Bitcoin không</a>."),
]
B5 = head(T5, "Đào Bitcoin là cuộc đua đoán số: máy đào liên tục đổi một con số gọi là <b>nonce</b>, băm tiêu đề khối bằng <b>SHA-256 hai lần</b>, cho đến khi ra mã băm nhỏ hơn mục tiêu (bắt đầu bằng đủ nhiều số 0). Ai tìm ra trước được ghi khối mới và nhận thưởng 3,125 BTC cộng phí. Bạn có thể tự thử quá trình này ở <a href=\"/cong-cu-hash/#dao\">công cụ của Frogvu</a>.",
          [("la-gi", "Đào Bitcoin là gì?"), ("hoat-dong", "Proof of Work hoạt động thế nào"), ("thu", "Tự thử đào trên trình duyệt"),
           ("do-kho", "Độ khó và vì sao luôn khoảng 10 phút một khối"), ("phan-thuong", "Thợ đào nhận được gì"), ("o-nha", "Đào Bitcoin ở nhà còn lãi không?"), ("lua-dao", "Cẩn thận các chiêu lừa “đào coin”")]) + f"""
<h2 id="la-gi">Đào Bitcoin là gì?</h2>
<p>Bitcoin không có ngân hàng hay công ty nào đứng ra ghi sổ. Thay vào đó, hàng triệu máy tính trên thế giới cùng giữ một cuốn sổ cái chung gọi là <b>blockchain</b>. Cứ khoảng 10 phút, một trang mới (một <b>khối</b>) chứa các giao dịch gần nhất được thêm vào.</p>
<p>Câu hỏi là: ai được quyền viết trang tiếp theo? Bitcoin trả lời bằng một cuộc thi giải đố tốn sức gọi là <b>Proof of Work</b> (bằng chứng công việc). Người tham gia gọi là <b>thợ đào</b>, và việc giải đố gọi là <b>đào</b>. Người thắng được ghi khối mới và nhận Bitcoin mới phát hành cộng phí giao dịch. Đó cũng là cách duy nhất Bitcoin mới được tạo ra.</p>

<h2 id="hoat-dong">Proof of Work hoạt động thế nào?</h2>
<ol class="steps">
<li><b>Gom giao dịch:</b> thợ đào chọn các giao dịch đang chờ và tạo một <b>tiêu đề khối</b> dài 80 byte, gồm mã băm của khối trước, thời gian, mục tiêu độ khó, "dấu vân tay" của các giao dịch và một con số tự do gọi là <b>nonce</b>.</li>
<li><b>Băm hai lần:</b> tiêu đề khối được đưa qua hàm <a href="/kien-thuc-bao-mat/sha-256-bitcoin-bao-mat-web.html">SHA-256</a>, rồi băm thêm lần nữa (SHA-256 kép).</li>
<li><b>So với mục tiêu:</b> nếu kết quả nhỏ hơn mục tiêu, tức là bắt đầu bằng đủ nhiều chữ số 0, khối hợp lệ. Nếu không, đổi nonce và thử lại.</li>
<li><b>Lặp lại hàng tỷ tỷ lần:</b> vì SHA-256 cho kết quả không đoán trước được, không có đường tắt nào ngoài việc thử. Ai thử nhanh hơn thì có nhiều cơ hội thắng hơn.</li>
<li><b>Công bố và kiểm tra:</b> khi tìm được, thợ đào phát khối ra mạng. Các máy khác chỉ cần băm <b>một lần</b> để xác nhận khối hợp lệ. Giải thì khó, kiểm tra thì dễ: đó là điểm hay của Proof of Work.</li>
</ol>

<h2 id="thu">Tự thử đào trên trình duyệt</h2>
<p>Trong tab <a href="{HASH}#dao">Thử đào Bitcoin</a> của công cụ hash, bạn có thể tự làm thợ đào trong vài giây:</p>
<ol class="steps">
<li>Nhập nội dung bất kỳ vào ô <b>Dữ liệu "khối"</b>, ví dụ "Frogvu gửi Lan 0,01 BTC".</li>
<li>Chọn <b>số chữ số 0 đứng đầu</b>: bắt đầu với 2 hoặc 3.</li>
<li>Bấm <b>Bắt đầu đào</b>. Công cụ tăng nonce từ 0 lên, mỗi lần băm SHA-256 hai lần, cho đến khi mã băm có đủ số 0 yêu cầu. Bạn sẽ thấy nonce tìm được, số lần thử và tốc độ băm của máy mình.</li>
<li>Tăng lên 4, 5 rồi 6 chữ số 0 và để ý thời gian.</li>
</ol>
<table><thead><tr><th>Số chữ số 0 hex</th><th>Số lần thử trung bình</th><th>Trình duyệt (~50.000 lần/giây)</th></tr></thead><tbody>
<tr><td>2</td><td>~256</td><td>tức thì</td></tr>
<tr><td>3</td><td>~4.096</td><td>dưới 1 giây</td></tr>
<tr><td>4</td><td>~65.536</td><td>khoảng 1–2 giây</td></tr>
<tr><td>5</td><td>~1 triệu</td><td>khoảng 20 giây</td></tr>
<tr><td>6</td><td>~16,8 triệu</td><td>khoảng 5–6 phút</td></tr>
</tbody></table>
<p>Mỗi chữ số 0 thêm vào làm việc tìm kiếm khó hơn khoảng 16 lần. Đây chính là cách Bitcoin điều chỉnh độ khó, chỉ khác là mạng thật cần khoảng 19–20 chữ số 0 hex và mục tiêu được chỉnh mịn hơn chứ không nhảy từng bậc 16 lần. (Tốc độ trong bảng là ước lượng, máy của bạn có thể nhanh hoặc chậm hơn.)</p>

<h2 id="do-kho">Độ khó và vì sao luôn khoảng 10 phút một khối</h2>
<p>Khi có thêm thợ đào tham gia, cả mạng thử nhanh hơn và khối sẽ được tìm ra sớm hơn 10 phút. Để giữ nhịp, cứ sau <b>2.016 khối</b> (khoảng 2 tuần), mọi máy trong mạng tự tính lại độ khó: khối ra nhanh thì tăng độ khó, ra chậm thì giảm. Không ai điều khiển việc này, nó được viết sẵn trong phần mềm Bitcoin.</p>
<p>Sức mạnh của cả mạng Bitcoin trong 2025–2026 dao động quanh <b>1.000 EH/s</b> (1 zetahash/giây), tức khoảng 10<sup>21</sup> phép băm mỗi giây. Một trình duyệt chỉ làm được vài chục nghìn phép băm mỗi giây, nhỏ hơn khoảng <b>10 triệu tỷ lần</b>. Đó là lý do bạn có thể tự đào ra khối 6 số 0 nhưng không bao giờ tìm được một khối Bitcoin thật bằng trình duyệt.</p>

<h2 id="phan-thuong">Thợ đào nhận được gì?</h2>
<ul>
<li><b>Phần thưởng khối:</b> hiện là <b>3,125 BTC</b> cho mỗi khối, kể từ đợt halving tháng 4/2024. Con số này giảm một nửa sau mỗi 210.000 khối (khoảng 4 năm); đợt tiếp theo dự kiến khoảng năm 2028, còn 1,5625 BTC.</li>
<li><b>Phí giao dịch:</b> người gửi Bitcoin trả phí để giao dịch được đưa vào khối sớm. Khi phần thưởng khối giảm dần, phí sẽ ngày càng quan trọng với thợ đào.</li>
<li>Tổng số Bitcoin tối đa là 21 triệu. Khoảng năm 2140, phần thưởng khối gần như về 0 và thợ đào chỉ còn sống bằng phí.</li>
</ul>

<h2 id="o-nha">Đào Bitcoin ở nhà còn lãi không?</h2>
<p>Thời Bitcoin mới ra đời (2009–2010), máy tính cá nhân đào được. Ngày nay thì không:</p>
<ul>
<li><b>CPU, card đồ họa (GPU):</b> quá chậm, tiền điện cao hơn nhiều so với Bitcoin đào được.</li>
<li><b>Máy đào chuyên dụng ASIC:</b> là thiết bị duy nhất còn cạnh tranh được. Một máy đời mới đạt hàng trăm TH/s nhưng tiêu thụ vài nghìn watt, ồn như máy sấy tóc và tỏa nhiệt lớn.</li>
<li><b>Đào chung (pool):</b> một máy ASIC một mình có thể chờ nhiều năm mới tìm được khối, nên thợ đào thường gộp sức vào pool và chia thưởng theo phần đóng góp.</li>
</ul>
<p>Lãi hay lỗ phụ thuộc vào giá điện (ở Việt Nam là vài nghìn đồng mỗi kWh cho hộ gia đình), giá Bitcoin, độ khó mạng và giá máy. Ba yếu tố sau thay đổi liên tục, nên một phép tính "hòa vốn sau X tháng" có thể sai hoàn toàn chỉ sau vài tuần. Hãy tìm hiểu kỹ cả quy định pháp luật hiện hành trước khi bỏ tiền mua máy.</p>

<h2 id="lua-dao">Cẩn thận các chiêu lừa “đào coin”</h2>
<ul>
<li><b>Ứng dụng đào Bitcoin trên điện thoại:</b> điện thoại không đủ sức đào. Ứng dụng hứa trả Bitcoin thường chỉ là điểm ảo, kiếm tiền từ quảng cáo, hoặc dụ bạn nạp tiền "nâng cấp máy đào".</li>
<li><b>Gói "đào hộ" (cloud mining) cam kết lãi cố định mỗi ngày:</b> rất nhiều mô hình đa cấp đội lốt đào coin. Lấy tiền người sau trả người trước rồi biến mất.</li>
<li><b>Phần mềm đào lậu (cryptojacking):</b> bản crack game, phần mềm lậu có thể cài sẵn chương trình đào coin cho kẻ khác, làm máy bạn nóng, chậm. Hãy <a href="/huong-dan/kiem-tra-ma-sha256-file-tai-ve/">kiểm tra mã SHA-256</a> phần mềm trước khi cài.</li>
</ul>
<div class="note"><b>Muốn tìm hiểu sâu hơn?</b><p style="margin:6px 0 0">Đọc chuỗi bài <a href="/kien-thuc-bao-mat/">Kiến thức bảo mật</a>: SHA-256 là gì, máy tính lượng tử có phá được ví Bitcoin không, và cách bật mã hóa kháng lượng tử cho website.</p></div>
""" + tail(P5, F5, HASH_CTA, "Bài viết chỉ nhằm mục đích giáo dục, không phải lời khuyên đầu tư. Tiền điện tử biến động mạnh và có thể mất toàn bộ vốn; hãy tự tìm hiểu kỹ và tuân thủ quy định pháp luật hiện hành.")

KW = {
    P1: "kiểm tra mã sha256, checksum là gì, kiểm tra checksum file, certutil hashfile sha256, get-filehash, sha256sum",
    P2: "cách tạo mật khẩu mạnh, kiểm tra độ mạnh mật khẩu, mật khẩu dễ nhớ, passphrase, tạo mật khẩu ngẫu nhiên",
    P3: "tạo mã qr wifi, mã qr wifi, quét mã qr wifi, chia sẻ wifi bằng mã qr, qr wifi cho quán",
    P4: "câu lệnh chatgpt bán hàng, prompt chatgpt bán hàng, chatgpt viết bài facebook, ai viết mô tả sản phẩm",
    P5: "đào bitcoin là gì, proof of work, đào bitcoin hoạt động như thế nào, sha-256 bitcoin, đào bitcoin bằng điện thoại",
}
ABOUT_HASH = ("Công cụ hash SHA-256 online", HASH, "SecurityApplication")
ABOUT = {P1: ABOUT_HASH, P2: ABOUT_HASH, P5: ABOUT_HASH,
         P3: ("Tạo mã QR miễn phí", QR, "UtilitiesApplication"),
         P4: ("Công cụ AI cho chủ cửa hàng", AI, "BusinessApplication")}
ITEMS = [(P1, T1, D1, B1, F1), (P2, T2, D2, B2, F2), (P3, T3, D3, B3, F3), (P4, T4, D4, B4, F4), (P5, T5, D5, B5, F5)]

for p, t, d, b, f in ITEMS:
    write(OUT, p, TITLES[p], d, b, [article_ld(p, t, d, KW[p], ABOUT[p]), faq_ld(f), crumb_ld(p, t)])

# ---------- Đoạn chèn vào các trang có sẵn (giữa marker, chạy lại được) ----------
M = "fv-tien-ich-bai"


def block(items, heading):
    li = "".join(f'<li><a href="{p}">{t}</a></li>' for p, t in items)
    return f'<!-- {M} --><section style="margin:24px 0"><h2>{heading}</h2><ul>{li}</ul></section><!-- /{M} -->'


SNIP = {
    "huong-dan.html": block(BAI, "Hướng dẫn dùng tiện ích miễn phí"),
    "cong-cu-hash.html": block([BAI[0], BAI[1], BAI[4]], "Hướng dẫn dùng công cụ"),
    "tao-ma-qr.html": block([BAI[2], ("/huong-dan/tao-ma-qr-cho-cua-hang/", "Cách tạo mã QR cho cửa hàng: Zalo, website, Wi-Fi")], "Hướng dẫn chi tiết"),
    "cong-cu-ai.html": block([BAI[3]], "Thêm câu lệnh miễn phí"),
}
sd = os.path.join(OUT, "doan-chen")
os.makedirs(sd, exist_ok=True)
for k, v in SNIP.items():
    open(os.path.join(sd, k), "w", encoding="utf-8").write(v)
open(os.path.join(sd, "sitemap-them.xml"), "w", encoding="utf-8").write("".join(
    f'  <url><loc>{SITE}{p}</loc><lastmod>{TODAY}</lastmod><priority>0.7</priority></url>\n' for p, _ in BAI))
open(os.path.join(sd, "llms-them.txt"), "w", encoding="utf-8").write("".join(
    f'- [{t}]({SITE}{p})\n' for p, t in BAI))
print("OK", OUT)
