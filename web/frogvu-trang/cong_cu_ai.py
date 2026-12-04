# Trang /cong-cu-ai/: sản phẩm và dịch vụ AI của Frogvu. build.py chạy file này để thêm vào PAGES.

AI_PRODUCTS = [
    ("Bộ 50 câu lệnh AI cho chủ cửa hàng", "99.000đ", "Sản phẩm số · nhận ngay qua Zalo", [
        "50 câu lệnh tiếng Việt chép là dùng: bài đăng, khuyến mãi, trả lời khách, video TikTok, SEO, quản lý",
        "Dùng với ChatGPT, Gemini, Claude, Copilot bản miễn phí",
        "Có mẹo “dạy” AI nhớ cửa hàng của bạn để viết trúng ý",
        "Cập nhật miễn phí các bản sau",
    ], "Mua bộ câu lệnh"),
    ("Cài trợ lý AI cho cửa hàng", "490.000đ", "Hướng dẫn 1 kèm 1 qua Zalo / UltraViewer, 60 phút", [
        "Cài và tạo tài khoản AI miễn phí trên điện thoại, máy tính",
        "Tạo sẵn “hồ sơ cửa hàng” để AI viết đúng giọng, đúng giá",
        "Tặng Bộ 50 câu lệnh AI",
        "Thực hành ngay: viết 7 bài đăng tuần đầu cho cửa hàng của bạn",
    ], "Đặt lịch cài đặt"),
    ("Video AI quảng cáo", "300.000đ / video", "Combo 10 video: 2.490.000đ", [
        "Video dọc 15–30 giây cho TikTok, Reels, Shorts",
        "Giọng đọc AI tiếng Việt, phụ đề, nhạc nền",
        "Làm từ ảnh và video điện thoại của bạn",
        "Giao trong 2–3 ngày, sửa 1 lần miễn phí",
    ], "Đặt làm video"),
    ("Website có trợ lý AI", "từ 9.000.000đ", "Gói Chuyên nghiệp, ưu đãi tháng 12 còn 7.990.000đ", [
        "Website trọn gói, tên miền riêng, Google Maps",
        "Công cụ riêng theo ngành: tính trả góp, đặt bàn, báo giá",
        "Nội dung và 3 video quảng cáo làm bằng AI",
        "Cài trợ lý AI cho chủ cửa hàng miễn phí",
    ], "Xem gói thiết kế web"),
]

FREE_TOOLS = [
    ("/tao-ma-qr/", "Tạo mã QR", "Website, Zalo, Wi-Fi, gọi điện. Tải PNG để in."),
    ("/#cong-cu-nhanh", "Máy tính lot XAU/USD", "Tính khối lượng lệnh theo % rủi ro."),
    ("/tram-bieu-do/", "Trạm biểu đồ vàng", "Biểu đồ trực tiếp, tự đánh giá xu hướng, nhật ký giao dịch."),
    ("/thai-nguyen-ve-dem/", "Tính cước Xanh SM", "Ước tính cước Bike và Taxi theo biểu giá niêm yết."),
    ("/cong-cu-hash/", "Công cụ hash", "SHA-256, HMAC, kiểm tra checksum tệp, độ mạnh mật khẩu."),
]

SAMPLE_PROMPTS = [
    ("Dạy AI nhớ cửa hàng", "Bạn là trợ lý marketing cho cửa hàng của tôi. Thông tin: tên [tên cửa hàng], bán [sản phẩm], ở [khu vực], khách chính là [đối tượng], giá từ [khoảng giá], điểm mạnh là [điểm mạnh]. Hãy ghi nhớ và trả lời các yêu cầu tiếp theo theo đúng thông tin này, bằng tiếng Việt đời thường."),
    ("Lịch đăng bài 7 ngày", "Viết 7 bài đăng Facebook cho 7 ngày trong tuần, mỗi bài dưới 80 chữ, mỗi ngày một chủ đề khác nhau (sản phẩm, khách hàng, hậu trường, ưu đãi, mẹo hay, câu hỏi tương tác, cảm ơn). Gợi ý ảnh nên chụp cho từng bài."),
    ("Trả lời đánh giá 1 sao", "Viết câu trả lời cho đánh giá 1 sao trên Google Maps: \"[dán đánh giá]\". Bình tĩnh, nhận phần sai nếu có, mời khách liên hệ trực tiếp, không cãi."),
    ("Ý tưởng video TikTok", "Gợi ý 15 ý tưởng video TikTok 15–30 giây cho cửa hàng tôi, quay được bằng điện thoại, không cần diễn viên."),
    ("Tiêu đề lên Google", "Viết tiêu đề (dưới 60 ký tự) và mô tả (dưới 155 ký tự) cho trang web cửa hàng tôi, có từ khóa \"[sản phẩm] + [khu vực]\"."),
]


def _buy_link(name):
    if name.startswith("Website"):
        return "/thiet-ke-web/#bang-gia"
    return zalo_link() or MSG


_cards = "".join(
    f"""<div class="card{' hot' if i == 0 else ''}"><h3>{n}</h3><div class="price">{p}</div><p class="muted" style="margin:0">{sub}</p><ul>{''.join(f'<li>{x}</li>' for x in items)}</ul><a class="btn{' or' if i == 0 else ''}" href="{_buy_link(n)}"{'' if n.startswith('Website') else ' rel="noopener" target="_blank"'}>{cta_t}</a></div>"""
    for i, (n, p, sub, items, cta_t) in enumerate(AI_PRODUCTS))
_tools = "".join(f'<a class="card demo" href="{h}"><b>{t}</b><span>{d}</span></a>' for h, t, d in FREE_TOOLS)
_prompts = "".join(
    f"""<div class="card"><h3 style="font-size:17px">{t}</h3><p style="font-size:15px;background:var(--bg);border-radius:10px;padding:10px 12px;margin:0 0 10px" class="ptxt">{html.escape(x)}</p><button class="btn ghost" type="button" style="margin:0;padding:6px 14px" onclick="try{{navigator.clipboard.writeText(this.previousElementSibling.textContent)}}catch(e){{}};this.textContent='Đã chép'">Chép câu lệnh</button></div>"""
    for t, x in SAMPLE_PROMPTS)

AI_BODY = f"""<section class="hero">
<h1>Công cụ AI cho chủ cửa hàng: viết bài, trả lời khách, làm video nhanh gấp 10 lần</h1>
<p class="lead">Không cần biết công nghệ. Frogvu soạn sẵn câu lệnh tiếng Việt, cài trợ lý AI trên điện thoại của bạn và làm video quảng cáo bằng AI cho cửa hàng.</p>
{contact_buttons(" or")}<a class="btn ghost" href="#mien-phi">Dùng thử 5 câu lệnh miễn phí</a>
<ul class="badges"><li>🤖 ChatGPT, Gemini, Claude</li><li>🇻🇳 Câu lệnh tiếng Việt</li><li>🎬 Video AI</li><li>🆓 Công cụ miễn phí</li></ul>
</section>
<article>
<h2 style="margin-top:0" id="san-pham">Sản phẩm và dịch vụ AI</h2>
<div class="grid">{_cards}</div>
<div class="note"><b>Cách mua:</b> bấm nút, nhắn Zalo {ZALO} tên sản phẩm. Chuyển khoản MB Bank 1995889999999 hoặc TPBank 02358947501 (chủ tài khoản PHÙNG VĂN VŨ), nội dung: <b>tên sản phẩm + số điện thoại</b>. Sản phẩm số được gửi qua Zalo ngay sau khi nhận tiền.</div>

<h2 id="mien-phi">5 câu lệnh AI miễn phí, chép là dùng</h2>
<p>Mở ChatGPT, Gemini hoặc Claude, dán câu lệnh, thay phần trong ngoặc vuông bằng thông tin của bạn. Dùng câu đầu tiên trước để AI “nhớ” cửa hàng.</p>
<div class="grid">{_prompts}</div>
<p>Thích không? Bộ đầy đủ 50 câu lệnh chia 10 nhóm (khuyến mãi, chốt đơn, khiếu nại, video, SEO, quản lý nhân viên...) chỉ <b>99.000đ</b>. <a href="{zalo_link() or MSG}" rel="noopener" target="_blank">Nhắn Zalo để mua</a>.</p>

<h2>Công cụ miễn phí trên frogvu.com</h2>
<div class="grid">{_tools}</div>

<h2>Câu hỏi thường gặp</h2>
<details><summary>Tôi cần trả tiền cho ChatGPT, Gemini không?</summary><p>Không bắt buộc. Bản miễn phí của các công cụ này đủ dùng cho hầu hết việc của cửa hàng nhỏ. Bộ câu lệnh được viết để chạy tốt trên bản miễn phí.</p></details>
<details><summary>AI viết sai thì sao?</summary><p>AI có thể nhầm giá, nhầm thông tin. Luôn đọc lại trước khi đăng. Câu lệnh số 1 trong bộ giúp AI nhớ đúng thông tin cửa hàng nên ít sai hơn.</p></details>
<details><summary>Nhận sản phẩm số bằng cách nào?</summary><p>Sau khi chuyển khoản, Frogvu gửi file qua Zalo. Mở được trên điện thoại và máy tính.</p></details>
<details><summary>Cài trợ lý AI có cần đưa mật khẩu không?</summary><p>Không. Frogvu hướng dẫn bạn tự tạo tài khoản; nếu điều khiển máy từ xa, bạn tự nhập mật khẩu của mình.</p></details>
{{CTA}}
</article>"""

AI_LD = [
    {"@context": "https://schema.org", "@type": "ItemList", "name": "Sản phẩm và dịch vụ AI của Frogvu", "url": SITE + "/cong-cu-ai/",
     "itemListElement": [{"@type": "ListItem", "position": i + 1, "item": {"@type": "Product", "name": n, "description": items[0],
                          "brand": {"@type": "Brand", "name": "Frogvu"},
                          "offers": {"@type": "Offer", "price": "".join(c for c in p.split("/")[0] if c.isdigit()), "priceCurrency": "VND", "availability": "https://schema.org/InStock", "url": SITE + "/cong-cu-ai/"}}}
                         for i, (n, p, sub, items, _c) in enumerate(AI_PRODUCTS) if not n.startswith("Website")]},
]

PAGES += [("/cong-cu-ai/", "Công cụ AI cho chủ cửa hàng: câu lệnh ChatGPT, video AI, trợ lý AI | Frogvu",
           "Bộ 50 câu lệnh AI tiếng Việt cho chủ cửa hàng (99.000đ), cài trợ lý AI, làm video quảng cáo AI. Kèm 5 câu lệnh miễn phí và công cụ tạo mã QR, máy tính lot.",
           AI_BODY.replace("{CTA}", cta()), AI_LD, "Công cụ AI", "0.8")]
