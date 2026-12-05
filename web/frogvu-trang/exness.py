# Trang /exness/: hướng dẫn mở tài khoản qua link giới thiệu của Frogvu. build.py chạy file này để thêm vào PAGES.
EXNESS = "https://one.exnessonelink.com/a/uetastql"
EXA = f'href="{EXNESS}" rel="sponsored nofollow noopener" target="_blank"'

EX_FAQ = [
    ("Link đăng ký có an toàn không?", "Link dẫn thẳng tới trang đăng ký chính thức của Exness, chỉ gắn mã giới thiệu của Frogvu. Bạn tự nhập thông tin trên trang Exness, Frogvu không thấy mật khẩu hay tiền của bạn."),
    ("Không mở được link thì làm sao?", "Một số nhà mạng trong nước có thể chặn trang. Bạn có thể cài ứng dụng miễn phí 1.1.1.1 của Cloudflare (App Store / Google Play), bật WARP rồi mở lại link."),
    ("Đăng ký qua link giới thiệu có mất thêm phí không?", "Không. Phí giao dịch của bạn giống hệt đăng ký trực tiếp. Exness trả hoa hồng giới thiệu cho Frogvu từ phần phí của sàn, không cộng thêm vào tài khoản của bạn."),
    ("Nên nạp bao nhiêu để bắt đầu?", "Chỉ nạp số tiền bạn chấp nhận mất hoàn toàn. Người mới nên luyện tài khoản Demo (tiền ảo) ít nhất vài tuần trước khi dùng tiền thật."),
    ("Frogvu có gọi vốn, nhận ủy thác hay cam kết lợi nhuận không?", "Không. Frogvu không nhận tiền ủy thác, không cam kết lãi. Ai hứa lợi nhuận cố định khi giao dịch vàng, ngoại hối đều nên cảnh giác."),
]

EX_BODY = f"""<article>
<h1>Mở tài khoản Exness: hướng dẫn đăng ký, xác minh và quản lý rủi ro</h1>
<p class="muted">Cập nhật 12/2026</p>
{AUTHOR_HTML}
{answer("Mở tài khoản Exness gồm ba bước: đăng ký bằng email và số điện thoại, xác minh danh tính bằng CCCD hoặc hộ chiếu, rồi luyện tài khoản Demo trước khi nạp tiền thật. Giao dịch vàng dùng đòn bẩy có thể mất toàn bộ vốn, nên chỉ dùng số tiền bạn chấp nhận mất, luôn đặt dừng lỗ.")}
<div class="warn"><b>Cảnh báo rủi ro:</b> Giao dịch vàng (XAU/USD), ngoại hối và CFD dùng đòn bẩy nên <b>có thể mất toàn bộ số tiền nạp vào</b>. Phần lớn tài khoản cá nhân giao dịch CFD bị lỗ. Nội dung trang này chỉ để hướng dẫn, không phải lời khuyên đầu tư. Hãy tìm hiểu quy định pháp luật nơi bạn sống trước khi tham gia; hiện Việt Nam chưa cấp phép cho sàn ngoại hối quốc tế nhận khách cá nhân.</div>
<p class="lead">Exness là sàn môi giới quốc tế cho phép giao dịch vàng, ngoại hối, chỉ số và crypto. Đây là sàn Frogvu dùng trong các video phân tích vàng trên kênh @tradecungfrogvu.</p>
<p><a class="btn or" {EXA}>Mở tài khoản Exness qua link của Frogvu</a></p>
<p class="muted" style="font-size:14px">Không mở được link? Cài ứng dụng <b>1.1.1.1</b> của Cloudflare (miễn phí trên App Store và Google Play), bấm bật WARP rồi mở lại.</p>

<h2>Bước 1: Đăng ký tài khoản</h2>
<ol>
<li>Bấm <a {EXA}>link đăng ký</a>, chọn quốc gia nơi bạn sinh sống.</li>
<li>Nhập email, đặt mật khẩu mạnh (ít nhất 8 ký tự, có chữ hoa, chữ thường, số). Kiểm tra độ mạnh mật khẩu bằng <a href="/cong-cu-hash/">công cụ của Frogvu</a>.</li>
<li>Xác nhận email và số điện thoại bằng mã gửi về.</li>
</ol>

<h2>Bước 2: Xác minh danh tính (KYC)</h2>
<ul>
<li>Chuẩn bị CCCD hoặc hộ chiếu còn hạn, chụp rõ 4 góc, không lóa.</li>
<li>Xác minh địa chỉ bằng giấy tờ có tên và địa chỉ của bạn theo hướng dẫn trên trang Exness.</li>
<li>Điền thông tin đúng như giấy tờ. Sai tên là lý do hay gặp khiến rút tiền bị chậm.</li>
</ul>

<h2>Bước 3: Luyện tài khoản Demo trước</h2>
<p>Trong khu vực cá nhân có tài khoản Demo với tiền ảo. Hãy dùng nó để quen cách đặt lệnh, dừng lỗ (Stop Loss), chốt lời (Take Profit) và xem phí qua đêm trước khi nạp tiền thật.</p>

<h2>Bước 4: Quản lý rủi ro mỗi lệnh</h2>
<ul>
<li>Mỗi lệnh chỉ rủi ro 1–2% tài khoản. Dùng <a href="/#cong-cu-nhanh">máy tính khối lượng lot XAU/USD</a> trên trang chủ để tính khối lượng.</li>
<li>Luôn đặt Stop Loss ngay khi vào lệnh.</li>
<li>Không dùng đòn bẩy tối đa chỉ vì sàn cho phép.</li>
<li>Không nạp thêm tiền để “gỡ” khi đang thua.</li>
</ul>

<h2>Cộng đồng @tradecungfrogvu</h2>
<p>Tham gia nhóm Telegram để xem phân tích vàng hằng ngày và hỏi đáp cách dùng công cụ. Phân tích chỉ mang tính tham khảo.</p>
<p><a class="btn" href="{TG}" rel="noopener" target="_blank">Vào nhóm Telegram</a><a class="btn ghost" href="/tram-bieu-do/">Xem trạm biểu đồ vàng</a></p>

<h2>Câu hỏi thường gặp</h2>
{''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in EX_FAQ)}

<div class="note"><b>Công khai:</b> Link trên trang này là link giới thiệu (affiliate). Khi bạn đăng ký và giao dịch, Exness có thể trả hoa hồng cho Frogvu mà bạn không mất thêm phí. Frogvu không kiểm soát và không chịu trách nhiệm về tài khoản, tiền nạp hay kết quả giao dịch của bạn.</div>
<p><a class="btn or" {EXA}>Mở tài khoản Exness</a></p>
</article>
<style>.warn{{background:#fff7e8;border:1px solid #f3c46b;border-radius:12px;padding:12px 16px;margin:18px 0;color:#3d2a00}}@media (prefers-color-scheme:dark){{.warn{{background:#2a2110;border-color:#7a5d20;color:#f6e3b8}}}}</style>"""

EX_LD = [{"@context": "https://schema.org", "@type": "Article", "headline": "Mở tài khoản Exness: hướng dẫn đăng ký, xác minh và quản lý rủi ro",
          "url": SITE + "/exness/", "datePublished": "2026-12-04", "dateModified": TODAY, "inLanguage": "vi-VN",
          "author": PERSON, "publisher": {"@id": ORG_ID}, "about": "Giao dịch vàng XAU/USD và rủi ro đòn bẩy"},
         {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in EX_FAQ]}]

PAGES += [("/exness/", "Mở tài khoản Exness: đăng ký, xác minh, quản lý rủi ro | Frogvu",
           "Hướng dẫn mở tài khoản Exness từng bước: đăng ký, xác minh KYC, luyện Demo, quản lý rủi ro khi giao dịch vàng XAU/USD. Kèm cách vào link khi bị chặn.",
           EX_BODY, EX_LD, "Mở tài khoản Exness", "0.7")]

# Dải nhỏ chèn vào /tram-bieu-do/ (trang dự báo vàng)
EX_STRIP = f"""<!-- frogvu-exness -->
<div style="background:#0b1a2b;color:#cfe0f2;padding:16px;text-align:center;font:14px/1.7 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;position:relative;z-index:1">
Giao dịch vàng cùng @tradecungfrogvu: <a {EXA} style="color:#3fe0a8;font-weight:700">mở tài khoản Exness</a> · <a href="https://frogvu.com/exness/" style="color:#fff">hướng dẫn đăng ký</a><br>
<span style="font-size:12px;opacity:.8">Không mở được link? Dùng ứng dụng 1.1.1.1 (WARP). Giao dịch có đòn bẩy rủi ro cao, có thể mất toàn bộ vốn.</span>
</div>
"""
with open(os.path.join(OUT, "exness-strip.html"), "w", encoding="utf-8") as _f:
    _f.write(EX_STRIP)
