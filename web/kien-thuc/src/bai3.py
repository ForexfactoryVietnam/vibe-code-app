from layout import article_page

PATH = "/kien-thuc/ma-hoa-khang-luong-tu-cho-website/"

CONTENT = """
<h2 id="vi-sao">Vì sao website cần chuẩn bị ngay, dù máy lượng tử chưa xuất hiện?</h2>
<p>Lý do có tên gọi riêng: <b>“thu thập bây giờ, giải mã sau”</b> (harvest now, decrypt later). Kẻ tấn công có thể ghi lại lưu lượng HTTPS hôm nay, cất đi vài năm, rồi giải mã khi có máy lượng tử đủ mạnh. Thông tin đăng nhập, dữ liệu khách hàng, tin nhắn nội bộ… nếu vẫn còn giá trị sau 5–10 năm thì đã có rủi ro ngay từ bây giờ.</p>
<p>Điểm yếu nằm ở bước <b>trao đổi khóa</b> của TLS. Hiện nay bước này dùng X25519 hoặc ECDHE, cùng họ đường cong elliptic mà <a href="/kien-thuc/may-tinh-luong-tu-pha-vi-bitcoin/">thuật toán Shor có thể phá</a>. Còn mã hóa dữ liệu bằng AES và hàm băm <a href="/kien-thuc/sha-256-la-gi/">SHA-256</a> thì vẫn an toàn.</p>

<h2 id="x25519mlkem768">X25519MLKEM768 là gì?</h2>
<p>Đây là cách trao đổi khóa <b>lai (hybrid)</b> mà cả ngành đã thống nhất cho TLS 1.3. Nó kết hợp hai thứ:</p>
<ul>
<li><b>X25519</b>: thuật toán cổ điển đã được kiểm chứng nhiều năm.</li>
<li><b>ML-KEM-768</b>: thuật toán kháng lượng tử được NIST chuẩn hóa trong FIPS 203 (8/2024), trước đây gọi là Kyber.</li>
</ul>
<p>Khóa phiên được tạo từ cả hai. Kẻ tấn công phải phá <b>cả hai</b> mới đọc được dữ liệu, nên nếu ML-KEM có lỗi chưa phát hiện thì bạn vẫn an toàn như hôm nay. IETF đã chuẩn hóa cơ chế này trong <b>RFC 10024</b> (tháng 8/2026), trong đó X25519MLKEM768 là lựa chọn được khuyến nghị cho Internet.</p>
<table>
<tr><th>Thành phần TLS</th><th>Hôm nay</th><th>Rủi ro lượng tử</th><th>Cần làm</th></tr>
<tr><td>Trao đổi khóa</td><td>X25519 / ECDHE</td><td>Bị “thu thập bây giờ, giải mã sau”</td><td><b>Bật X25519MLKEM768 ngay</b></td></tr>
<tr><td>Chứng chỉ, chữ ký</td><td>RSA / ECDSA</td><td>Chỉ nguy hiểm khi máy lượng tử đã tồn tại (không giải mã ngược được)</td><td>Theo dõi, chứng chỉ hậu lượng tử chưa phổ biến trên trình duyệt</td></tr>
<tr><td>Mã hóa dữ liệu</td><td>AES-GCM, ChaCha20</td><td>Thấp</td><td>Giữ nguyên</td></tr>
</table>

<h2 id="trinh-duyet">Trình duyệt đã sẵn sàng chưa?</h2>
<p>Rồi. Chrome và Edge từ bản 131, Firefox từ bản 132 (cuối 2024) đã bật X25519MLKEM768 mặc định. Apple bổ sung trong iOS 26 và macOS 26. Nghĩa là phần lớn khách truy cập của bạn đã có sẵn “nửa còn lại”, chỉ chờ máy chủ của bạn hỗ trợ.</p>

<h2 id="kiem-tra">Bước 1: Kiểm tra website của bạn đã kháng lượng tử chưa</h2>
<ol>
<li><b>Bằng Chrome:</b> mở website, nhấn F12, vào tab <i>Security</i> (Bảo mật). Ở mục Connection, nếu thấy <code>X25519MLKEM768</code> nghĩa là kết nối đã kháng lượng tử. Nếu thấy <code>X25519</code> thì chưa.</li>
<li><b>Bằng Cloudflare Radar:</b> vào <a href="https://radar.cloudflare.com/post-quantum" rel="noopener" target="_blank">radar.cloudflare.com/post-quantum</a> và nhập tên miền để kiểm tra.</li>
<li><b>Bằng dòng lệnh</b> (cần OpenSSL 3.5 trở lên trên máy bạn):
<pre><code>openssl s_client -connect tenmien.com:443 -servername tenmien.com \\
  -tls1_3 -groups X25519MLKEM768 &lt;/dev/null 2&gt;&amp;1 | grep -i "group"
# Kết quả mong muốn: Negotiated TLS1.3 group: X25519MLKEM768</code></pre></li>
</ol>

<h2 id="cloudflare">Cách 1: Dùng Cloudflare (dễ nhất, gần như không cần cấu hình)</h2>
<p>Nếu tên miền của bạn đi qua proxy Cloudflare (biểu tượng đám mây màu cam), kết nối giữa khách truy cập và Cloudflare <b>đã được bật X25519MLKEM768 mặc định</b> trên mọi gói, kể cả gói miễn phí. Kết nối từ Cloudflare về máy chủ gốc cũng được tự động nâng lên kháng lượng tử khi máy chủ gốc hỗ trợ (tính năng Automatic Key Exchange, công bố tháng 9/2026).</p>
<ul>
<li>Đảm bảo bản ghi DNS của website đang bật proxy (đám mây cam).</li>
<li>Trong SSL/TLS, đặt chế độ <b>Full (strict)</b> để kết nối về máy chủ gốc cũng được mã hóa và xác thực.</li>
<li>Đừng tắt TLS 1.3 trong mục Edge Certificates.</li>
</ul>
<div class="warn">Chuyển nameserver sang Cloudflare là thay đổi lớn với tên miền (ảnh hưởng email, các bản ghi DNS khác). Hãy sao lưu toàn bộ bản ghi DNS trước và làm vào giờ ít truy cập.</div>

<h2 id="nginx">Cách 2: Nginx với OpenSSL 3.5+</h2>
<p>OpenSSL 3.5 (bản hỗ trợ dài hạn, phát hành 4/2025) là phiên bản đầu tiên tích hợp sẵn ML-KEM và <b>mặc định ưu tiên X25519MLKEM768</b>. Nhiều bản phân phối Linux cũ (Ubuntu 24.04, Debian 12) vẫn dùng OpenSSL 3.0, chưa hỗ trợ.</p>
<p><b>Bước 1:</b> Kiểm tra Nginx đang dùng OpenSSL nào (không phải OpenSSL của hệ thống):</p>
<pre><code>nginx -V 2&gt;&amp;1 | grep -o "built with OpenSSL [0-9.]*"
# Cần: built with OpenSSL 3.5.x trở lên</code></pre>
<p><b>Bước 2:</b> Trong khối <code>server</code> có <code>listen 443 ssl</code>, khai báo nhóm trao đổi khóa:</p>
<pre><code>ssl_protocols TLSv1.2 TLSv1.3;
ssl_ecdh_curve X25519MLKEM768:X25519:prime256v1:secp384r1;</code></pre>
<p>Thứ tự quan trọng: nhóm lai đứng đầu, các nhóm cổ điển phía sau để trình duyệt cũ vẫn vào được. Nếu cấu hình hiện tại đã có dòng <code>ssl_ecdh_curve</code> chỉ liệt kê X25519, dòng đó <b>chặn</b> mất ML-KEM; hãy sửa lại như trên (hoặc xóa hẳn để dùng mặc định của OpenSSL 3.5).</p>
<p><b>Bước 3:</b> Kiểm tra cú pháp rồi khởi động lại:</p>
<pre><code>sudo nginx -t &amp;&amp; sudo systemctl restart nginx</code></pre>
<p>Nếu <code>nginx -t</code> báo <code>SSL_CTX_set1_curves_list(...) failed</code>, Nginx đang liên kết với OpenSSL cũ. Sau khi nâng cấp thư viện TLS, nên <b>restart</b> chứ không chỉ reload. Có thể ghi biến <code>$ssl_curve</code> vào log truy cập để thống kê tỷ lệ khách đã kết nối kháng lượng tử.</p>

<h2 id="apache-caddy">Cách 3: Apache, Caddy và các nền tảng khác</h2>
<ul>
<li><b>Caddy 2.10 trở lên:</b> bật X25519MLKEM768 mặc định nhờ thư viện TLS của Go 1.24+. Chỉ cần cập nhật Caddy, không phải cấu hình gì thêm.</li>
<li><b>Apache httpd 2.4 + mod_ssl:</b> cần liên kết với OpenSSL 3.5+. Khi đó danh sách mặc định đã gồm X25519MLKEM768; nếu bạn từng tự đặt danh sách đường cong, thêm nhóm lai lên đầu:
<pre><code>SSLOpenSSLConfCmd Curves X25519MLKEM768:X25519:prime256v1:secp384r1</code></pre></li>
<li><b>Ứng dụng Go:</b> từ Go 1.24, <code>crypto/tls</code> bật X25519MLKEM768 mặc định cho cả máy chủ và máy khách.</li>
<li><b>Hosting chia sẻ / cPanel / LiteSpeed:</b> bạn không tự đổi được thư viện TLS. Hỏi nhà cung cấp “máy chủ đã hỗ trợ X25519MLKEM768 chưa”, hoặc đặt Cloudflare phía trước như Cách 1.</li>
<li><b>CDN và cân bằng tải khác</b> (AWS CloudFront, Google Cloud, Akamai…): phần lớn đã hoặc đang hỗ trợ; kiểm tra tài liệu của nhà cung cấp và xác minh bằng Bước 1.</li>
</ul>

<h2 id="luu-y">Lưu ý khi triển khai</h2>
<ul>
<li><b>Gói tin chào hỏi lớn hơn:</b> ClientHello có ML-KEM nặng thêm khoảng 1 KB. Một số tường lửa hoặc thiết bị mạng đời cũ xử lý sai gói tin lớn. Trình duyệt sẽ tự thử lại, nhưng nếu có khách báo lỗi kết nối thì đây là nơi đầu tiên cần xem.</li>
<li><b>Không bắt buộc ML-KEM trên website công khai:</b> cấu hình chỉ cho phép X25519MLKEM768 sẽ chặn trình duyệt và bot cũ (kể cả một số công cụ của máy tìm kiếm). Hãy để nhóm lai là ưu tiên, không phải duy nhất.</li>
<li><b>Lập danh sách tài sản mật mã:</b> ngoài website còn API nội bộ, VPN, SSH, kết nối cơ sở dữ liệu. OpenSSH từ bản 10.0 mặc định dùng trao đổi khóa lai mlkem768x25519-sha256.</li>
<li><b>Tính linh hoạt mật mã (crypto-agility):</b> viết cấu hình và mã nguồn sao cho đổi thuật toán dễ dàng, vì chữ ký và chứng chỉ hậu lượng tử sẽ là bước tiếp theo.</li>
</ul>

<h2 id="checklist">Checklist 5 phút cho chủ website</h2>
<ol>
<li>Kiểm tra trong Chrome (F12 → Security) xem đang là X25519 hay X25519MLKEM768.</li>
<li>Nếu dùng Cloudflare: bật proxy, SSL Full (strict), giữ TLS 1.3.</li>
<li>Nếu tự quản máy chủ: nâng Nginx/Apache lên bản liên kết OpenSSL 3.5+, hoặc Caddy 2.10+.</li>
<li>Sửa <code>ssl_ecdh_curve</code> để X25519MLKEM768 đứng đầu, giữ nhóm cổ điển phía sau.</li>
<li>Kiểm tra lại bằng <code>openssl s_client</code> và theo dõi log <code>$ssl_curve</code>.</li>
</ol>
"""

FAQS = [
    ("Mã hóa kháng lượng tử có làm website chậm đi không?",
     "Gần như không. ML-KEM tính toán rất nhanh; chi phí chính là ClientHello lớn hơn khoảng 1 KB. Cloudflare và Google đã triển khai trên phần lớn lưu lượng của họ mà không ảnh hưởng đáng kể đến tốc độ."),
    ("X25519MLKEM768 khác Kyber thế nào?",
     "ML-KEM là phiên bản chuẩn hóa của Kyber trong FIPS 203. Nhóm thử nghiệm cũ X25519Kyber768Draft00 đã bị thay thế bởi X25519MLKEM768 theo RFC 10024; các trình duyệt hiện đại chỉ dùng bản ML-KEM."),
    ("Website nhỏ có cần bật mã hóa kháng lượng tử không?",
     "Nên bật nếu dễ làm, đặc biệt khi có trang đăng nhập, form khách hàng hoặc API. Với Cloudflare thì gần như không tốn công; với máy chủ riêng thì làm cùng lúc nâng cấp OpenSSL định kỳ."),
    ("Chứng chỉ SSL hiện tại có phải thay không?",
     "Chưa cần. Chứng chỉ RSA/ECDSA chỉ bị đe dọa khi máy lượng tử đủ mạnh đã tồn tại, và chữ ký không bị giải mã ngược như dữ liệu. Chứng chỉ hậu lượng tử đang được chuẩn hóa và thử nghiệm."),
    ("Làm sao biết khách truy cập có đang dùng kết nối kháng lượng tử?",
     "Trên Nginx, thêm biến $ssl_curve vào log_format; giá trị X25519MLKEM768 cho biết kết nối đó đã kháng lượng tử. Với Cloudflare, xem thống kê trên Cloudflare Radar."),
]

SRCS = [
    ("RFC 10024: Post-Quantum Traditional (PQ/T) Hybrid Key Agreement for TLS 1.3", "https://rfc-editor.org/info/rfc10024/"),
    ("NIST FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM)", "https://csrc.nist.gov/pubs/fips/203/final"),
    ("NGINX Blog: Post-Quantum Cryptography (PQC) support in NGINX", "https://blog.nginx.org/blog/pqc-nginx"),
    ("GetPageSpeed: NGINX post-quantum cryptography", "https://www.getpagespeed.com/server-setup/nginx/nginx-post-quantum-cryptography"),
    ("Cloudflare Radar: Post-Quantum Encryption", "https://radar.cloudflare.com/post-quantum"),
    ("Cloudflare Blog: Automatic Key Exchange cho kết nối về máy chủ gốc", "https://blog.cloudflare.com/automatic-key-exchange-for-origins/"),
    ("Cloudflare Docs: Post-quantum support", "https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-support/"),
    ("Caddy 2.10 release notes", "https://github.com/caddyserver/caddy/releases/tag/v2.10.0"),
]

TOC = [("vi-sao", "Vì sao cần chuẩn bị ngay"), ("x25519mlkem768", "X25519MLKEM768 là gì"), ("trinh-duyet", "Trình duyệt hỗ trợ"),
       ("kiem-tra", "Kiểm tra website"), ("cloudflare", "Cách 1: Cloudflare"), ("nginx", "Cách 2: Nginx"),
       ("apache-caddy", "Cách 3: Apache, Caddy, khác"), ("luu-y", "Lưu ý triển khai"), ("checklist", "Checklist 5 phút"),
       ("hoi-dap", "Câu hỏi thường gặp")]


def build():
    return article_page(
        path=PATH,
        title="Cách bật mã hóa kháng lượng tử (X25519MLKEM768) cho website",
        h1="Cách bật mã hóa kháng lượng tử cho website: hướng dẫn X25519MLKEM768 cho Nginx, Cloudflare, Apache",
        description="Hướng dẫn từng bước bật trao đổi khóa kháng lượng tử X25519MLKEM768 (ML-KEM, RFC 10024) cho website qua Cloudflare, Nginx + OpenSSL 3.5, Apache, Caddy và cách kiểm tra.",
        keywords="mã hóa kháng lượng tử, post-quantum tls, x25519mlkem768, ml-kem, kyber, nginx post quantum, openssl 3.5, cloudflare post quantum, harvest now decrypt later, bảo mật website",
        date_pub="2026-12-03", date_mod="2026-12-03", read_min=11, crumb_name="Mã hóa kháng lượng tử cho website",
        lead="Bạn không cần chờ máy tính lượng tử xuất hiện mới bảo vệ website. Chỉ vài dòng cấu hình (hoặc bật Cloudflare) là lưu lượng HTTPS của bạn đã an toàn trước kiểu tấn công “ghi lại hôm nay, giải mã ngày mai”.",
        tldr=["Mối nguy trước mắt: dữ liệu HTTPS bị ghi lại hôm nay rồi giải mã khi có máy lượng tử.",
              "Giải pháp chuẩn: trao đổi khóa lai X25519MLKEM768 (FIPS 203 + RFC 10024).",
              "Chrome, Edge, Firefox, Safari mới đã hỗ trợ sẵn; chỉ cần máy chủ bật.",
              "Dễ nhất: Cloudflare bật mặc định. Tự quản: Nginx/Apache với OpenSSL 3.5+, hoặc Caddy 2.10+.",
              "Kiểm tra bằng Chrome DevTools (tab Security) hoặc openssl s_client."],
        toc=TOC, content=CONTENT, faqs=FAQS, srcs=SRCS)
