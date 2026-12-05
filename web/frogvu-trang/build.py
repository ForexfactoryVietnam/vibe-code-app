# Tạo các trang tĩnh: /thiet-ke-web/, /gioi-thieu/, /lien-he/, /chinh-sach-bao-mat/, /dieu-khoan-su-dung/ và /sitemap.xml
# Chạy: python3 build.py <thư mục xuất>
# Muốn hiện nút Zalo / gọi điện: điền số vào ZALO bên dưới rồi chạy lại.
import json, os, sys, html

ZALO = "0968130650"          # ví dụ "0912345678"; để trống thì ẩn nút Zalo và Gọi
FB = "https://www.facebook.com/JRFrogVu"
MSG = "https://m.me/JRFrogVu"
TG = "https://t.me/Forexfactoryvietnam"
YT = "https://www.youtube.com/@Frogvu"
TT = "https://www.tiktok.com/@frogvufx"
BANKS = [("MB Bank (Quân Đội)", "1995889999999"), ("TPBank (Tiên Phong)", "02358947501")]
CHU_TK = "PHÙNG VĂN VŨ"          # tên chủ tài khoản, để trống thì nhắc khách xác nhận qua Zalo
SITE = "https://frogvu.com"
TODAY = "2026-12-05"
OUT = sys.argv[1] if len(sys.argv) > 1 else "out"

# Thực thể dùng chung cho JSON-LD (AI search, Google): một Organization + một Person, mọi trang trỏ về cùng @id
ORG_ID = SITE + "/#organization"
PERSON_ID = SITE + "/#frogvu"
SAME_AS = [YT, TT, TG, FB, "https://github.com/ForexfactoryVietnam", "https://x.com/FrogvuX", "https://www.binance.com/vi/square/profile/Jrfrogvutrader"]
ORG = {"@type": "Organization", "@id": ORG_ID, "name": "Frogvu", "alternateName": ["frogvu.com", "@tradecungfrogvu"],
       "url": SITE + "/", "sameAs": SAME_AS, "founder": {"@id": PERSON_ID},
       "areaServed": [{"@type": "City", "name": "Thái Nguyên"}, {"@type": "Country", "name": "Việt Nam"}],
       "contactPoint": {"@type": "ContactPoint", "contactType": "customer service", "telephone": "+84" + ZALO.lstrip("0"), "availableLanguage": "vi"}}
PERSON = {"@type": "Person", "@id": PERSON_ID, "name": "Phùng Văn Vũ", "alternateName": "Frogvu",
          "url": SITE + "/gioi-thieu/", "sameAs": SAME_AS, "worksFor": {"@id": ORG_ID},
          "homeLocation": {"@type": "Place", "name": "Sông Công, Thái Nguyên"},
          "knowsAbout": ["Thiết kế website", "Video AI", "Giao dịch vàng XAU/USD", "MetaTrader 4", "Bảo mật, mã hóa"]}
SITE_LD = {"@context": "https://schema.org", "@graph": [ORG, PERSON,
           {"@type": "WebSite", "@id": SITE + "/#website", "url": SITE + "/", "name": "frogvu.com", "inLanguage": "vi-VN", "publisher": {"@id": ORG_ID}}]}
AUTHOR_HTML = '<p class="muted" style="font-size:14px">Tác giả: <a href="/gioi-thieu/" rel="author">Phùng Văn Vũ (Frogvu)</a>, Sông Công, Thái Nguyên · Kênh <a href="https://www.youtube.com/@Frogvu" rel="noopener" target="_blank">YouTube @Frogvu</a></p>'


def answer(text):
    """Đoạn trả lời trực diện 40–60 từ đặt ngay dưới tiêu đề, để AI và người đọc lấy được câu trả lời ngay."""
    return f'<p class="answer" style="border-left:4px solid var(--brand);padding:10px 14px;background:rgba(0,179,126,.08);border-radius:8px"><b>Trả lời nhanh:</b> {text}</p>'


CSS = """
:root{--bg:#f5f7fb;--card:#fff;--ink:#0e1a2b;--muted:#5a6b80;--line:#e3e9f1;--brand:#00b37e;--brand-d:#008f65;--accent:#f7931a;--note:#eefaf5;--note-b:#9fe3c8;--r:14px}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#0a121c;--card:#111c2a;--ink:#e9eff6;--muted:#9fb0c4;--line:#1f3045;--note:#0e2a22;--note-b:#1d6b52}}
:root[data-theme="dark"]{--bg:#0a121c;--card:#111c2a;--ink:#e9eff6;--muted:#9fb0c4;--line:#1f3045;--note:#0e2a22;--note-b:#1d6b52}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:"Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:var(--bg);color:var(--ink);line-height:1.7;-webkit-font-smoothing:antialiased}
a{color:var(--brand-d)}@media (prefers-color-scheme:dark){a{color:#3fe0a8}}
.wrap{max-width:1080px;margin:0 auto;padding:0 16px}
header.top{position:sticky;top:0;z-index:20;background:rgba(11,26,43,.95);backdrop-filter:blur(10px);color:#fff}
header.top .wrap{display:flex;align-items:center;justify-content:space-between;height:60px;gap:12px}
.logo{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:800}
.logo i{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#00d696,#00996b);display:grid;place-items:center;font-style:normal}
.logo small{display:block;font-weight:500;font-size:11px;opacity:.75}
nav.menu{display:flex;gap:16px;font-size:14px}nav.menu a{color:#cfe0f2;text-decoration:none;white-space:nowrap}nav.menu a:hover,nav.menu a.on{color:#fff}
@media (max-width:640px){nav.menu{gap:12px;font-size:13px}nav.menu .hide-m{display:none}.logo small{display:none}.logo{font-size:15px}}
.crumb{font-size:13px;color:var(--muted);margin:18px 0 6px}.crumb a{color:var(--muted)}
article,.panel{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:clamp(18px,4vw,40px);margin-bottom:28px}
h1{font-size:clamp(26px,4.4vw,40px);line-height:1.2;margin:.2em 0 .4em;letter-spacing:-.01em}
h2{font-size:clamp(21px,3vw,27px);line-height:1.3;margin:1.6em 0 .5em}
h3{font-size:19px;margin:1.2em 0 .4em}
.lead{font-size:18px}
.muted{color:var(--muted)}
.note{background:var(--note);border:1px solid var(--note-b);border-radius:12px;padding:14px 18px;margin:18px 0}
.btn{display:inline-block;background:var(--brand);color:#fff!important;text-decoration:none;font-weight:700;padding:10px 18px;border-radius:999px;border:0;cursor:pointer;font:inherit;font-weight:700;margin:4px 6px 4px 0}
.btn:hover{background:var(--brand-d)}.btn.ghost{background:transparent;color:var(--brand-d)!important;border:1.5px solid var(--brand)}
.btn.or{background:var(--accent)}
.hero{background:linear-gradient(135deg,#0b1a2b,#123a4a);color:#fff;border-radius:var(--r);padding:clamp(22px,5vw,48px);margin:18px 0 28px}
.hero h1{color:#fff}.hero p{color:#d3e4f2}.hero .btn.ghost{color:#fff!important;border-color:#3fe0a8}
.badges{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0;padding:0;list-style:none}
.badges li{background:rgba(255,255,255,.1);border-radius:999px;padding:4px 12px;font-size:14px}
.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:20px}
.card h3{margin-top:0}
.price{font-size:28px;font-weight:800;color:var(--brand-d);margin:4px 0}
@media (prefers-color-scheme:dark){.price{color:#3fe0a8}}
.card ul{padding-left:20px;margin:10px 0}.card li{margin:4px 0}
.card.hot{border:2px solid var(--brand);position:relative}
.card.hot:before{content:"Được chọn nhiều";position:absolute;top:-12px;left:20px;background:var(--brand);color:#fff;font-size:12px;font-weight:700;padding:2px 10px;border-radius:999px}
.demo{display:block;text-decoration:none;color:var(--ink)}
.demo b{display:block;font-size:17px}.demo span{color:var(--muted);font-size:14px}
.demo:hover{border-color:var(--brand)}
.steps{counter-reset:s;list-style:none;padding:0}
.steps li{counter-increment:s;position:relative;padding-left:40px;margin:12px 0}
.steps li:before{content:counter(s);position:absolute;left:0;top:2px;width:28px;height:28px;border-radius:50%;background:var(--brand);color:#fff;font-weight:700;display:grid;place-items:center;font-size:14px}
details{border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:10px 0;background:var(--card)}
summary{font-weight:700;cursor:pointer}
form.quote{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
form.quote label{display:flex;flex-direction:column;font-size:14px;font-weight:600;gap:4px}
form.quote .full{grid-column:1/-1}
input[type=color]{height:44px;padding:4px}
input,select,textarea{font:inherit;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);width:100%}
textarea{min-height:90px}
#qout{white-space:pre-wrap;background:var(--bg);border:1px dashed var(--line);border-radius:10px;padding:12px;display:none;font-size:14px}
table{border-collapse:collapse;width:100%;margin:16px 0;font-size:15px;display:block;overflow-x:auto}
th,td{border:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}
th{background:rgba(127,140,160,.1)}
.float{position:fixed;right:16px;bottom:16px;z-index:30;display:flex;flex-direction:column;gap:8px}
.float a{box-shadow:0 6px 18px rgba(0,0,0,.25);margin:0}
footer{border-top:1px solid var(--line);padding:24px 0 80px;color:var(--muted);font-size:14px}
footer a{color:var(--muted)}
"""

FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800&display=swap" rel="stylesheet">'
ICON = "<link rel=\"icon\" href=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2300b37e'/%3E%3Ctext x='32' y='44' font-size='34' text-anchor='middle' fill='%23fff' font-family='Arial' font-weight='700'%3EF%3C/text%3E%3C/svg%3E\">"

NAV = [("/thiet-ke-web/", "Thiết kế web"), ("/cong-cu-ai/", "Công cụ AI"), ("/huong-dan/", "Hướng dẫn"), ("/lien-he/", "Liên hệ")]


def zalo_link():
    return f"https://zalo.me/{ZALO}" if ZALO else ""


def contact_buttons(extra=""):
    b = []
    if ZALO:
        b.append(f'<a class="btn" href="{zalo_link()}" rel="noopener" target="_blank">Chat Zalo {ZALO}</a>')
        b.append(f'<a class="btn ghost" href="tel:{ZALO}">Gọi {ZALO}</a>')
    b.append(f'<a class="btn{extra}" href="{MSG}" rel="noopener" target="_blank">Nhắn Messenger</a>')
    b.append(f'<a class="btn ghost" href="{TG}" rel="noopener" target="_blank">Telegram</a>')
    return "".join(b)


def page(path, title, desc, body, active="", ld=None, crumb=None):
    url = SITE + path
    nav = "".join('<a href="%s"%s>%s</a>' % (h, (' class="' + " ".join(c for c in ["on" if h == active else "", "hide-m" if h in ("/huong-dan/", "/lien-he/") else ""] if c) + '"') if (h == active or h in ("/huong-dan/", "/lien-he/")) else "", t) for h, t in NAV)
    lds = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in [SITE_LD] + list(ld or []))
    cr = f'<nav class="crumb" aria-label="breadcrumb"><a href="/">Trang chủ</a> › {html.escape(crumb)}</nav>' if crumb else ""
    float_btn = f'<div class="float">{f"<a class=btn href={zalo_link()} rel=noopener target=_blank>Zalo</a>" if ZALO else ""}<a class="btn or" href="{MSG}" rel="noopener" target="_blank">Nhắn tư vấn</a></div>' if path == "/thiet-ke-web/" else ""
    return f"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:locale" content="vi_VN">
<meta property="og:site_name" content="frogvu.com">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#0b1a2b">
{FONT}
{ICON}
<style>{CSS}</style>
{lds}
</head>
<body>
<header class="top"><div class="wrap"><a class="logo" href="/"><i>F</i><span>frogvu.com<small>Web · AI · Công nghệ</small></span></a><nav class="menu" aria-label="Điều hướng chính">{nav}</nav></div></header>
<main class="wrap">
{cr}
{body}
</main>
<footer><div class="wrap">
<p><b>frogvu.com</b> · Thiết kế website cho cửa hàng, doanh nghiệp nhỏ tại Thái Nguyên và toàn quốc. Kênh @tradecungfrogvu: kiến thức Crypto, AI và công nghệ viết dễ hiểu.</p>
<p><a href="/thiet-ke-web/">Thiết kế web</a> · <a href="/cong-cu-ai/">Công cụ AI</a> · <a href="/huong-dan/">Hướng dẫn</a> · <a href="/tao-ma-qr/">Tạo mã QR</a> · <a href="/kien-thuc-bao-mat/">Kiến thức</a> · <a href="/cong-cu-hash/">Công cụ hash</a> · <a href="/gioi-thieu/">Giới thiệu</a> · <a href="/lien-he/">Liên hệ</a> · <a href="/chinh-sach-bao-mat/">Chính sách bảo mật</a> · <a href="/dieu-khoan-su-dung/">Điều khoản sử dụng</a></p>
<p>Giao dịch vàng cùng @tradecungfrogvu: <a href="/exness/">Mở tài khoản Exness</a> (rủi ro cao, có thể mất vốn)</p>
<p>Theo dõi: <a href="{YT}" rel="noopener" target="_blank">YouTube</a> · <a href="{TT}" rel="noopener" target="_blank">TikTok</a> · <a href="{TG}" rel="noopener" target="_blank">Telegram</a> · <a href="{FB}" rel="noopener" target="_blank">Facebook</a> · <a href="https://x.com/FrogvuX" rel="noopener" target="_blank">X</a> · <a href="https://www.binance.com/vi/square/profile/Jrfrogvutrader" rel="noopener" target="_blank">Binance Square</a></p>
<p>© 2026 frogvu.com</p>
</div></footer>
{float_btn}
</body>
</html>
"""


# ---------------- Thiết kế web ----------------
DEMOS = [
    ("/vinfast-song-cong/", "Đại lý ô tô: VinFast Sông Công", "Bảng giá xe, tính trả góp, đăng ký lái thử, nút gọi và Zalo."),
    ("/hai-san-song-cong/", "Nhà hàng: Hải sản Sông Công", "Thực đơn theo mùa, đặt bàn, đặt tiệc, chỉ đường Google Maps."),
    ("/cokhisongcong/", "Xưởng sản xuất: Cơ khí Sông Công", "Giới thiệu năng lực, danh mục máy, ảnh xưởng, nhận báo giá."),
    ("/tra-thai-nguyen/", "Đặc sản: Chè Thái Nguyên", "Bán hàng online, hộp quà biếu, đặt hàng qua Zalo."),
    ("/mercedes/", "Tư vấn bán xe: Mercedes-Benz", "Bảng giá, giá lăn bánh, trả góp, so sánh dòng xe."),
]
APPS = [
    ("/hen-ho-thai-nguyen/", "Ứng dụng hẹn hò: TN Kết Nối", "Hồ sơ, xác minh qua Zalo và selfie, điểm hẹn công khai, mã check-in."),
    ("/thai-nguyen-ve-dem/", "Cổng thông tin địa phương: Thái Nguyên về đêm", "Tính cước Xanh SM, bản đồ quán ăn đêm, phòng trọ, đăng tin miễn phí."),
    ("/tram-bieu-do/", "Công cụ tài chính: Trạm biểu đồ vàng", "Biểu đồ trực tiếp, tin kinh tế, máy tính lot, nhật ký giao dịch."),
    ("/quan-net/", "Game và tích điểm: Vua Lướt Sóng Vàng", "Mini game, bảng giá vàng, tỷ giá, xổ số, tích điểm đổi quà tại quầy."),
    ("/nghe-nhac/", "Trang giải trí: SoundVault nghe nhạc", "Kho nhạc V-Pop, EDM, bảng xếp hạng cập nhật."),
    ("/tao-ma-qr/", "Công cụ miễn phí: Tạo mã QR", "Mã QR Website, Zalo, Wi-Fi, tải PNG, chạy ngay trên trình duyệt."),
]

DEAL_END = "31/12/2026"
PLANS = [
    ("Gói Cơ bản", "4.900.000đ", "", "Quán ăn, tiệm nhỏ, người bán hàng online", [
        "Trang web 1 trang (landing page) đẹp trên điện thoại",
        "Nút gọi, Zalo, Messenger, chỉ đường Google Maps",
        "Bảng giá / thực đơn / sản phẩm nổi bật",
        "Chuẩn SEO cơ bản để lên Google",
        "Địa chỉ frogvu.com/ten-cua-ban, hosting năm đầu",
        "Giao trong 5 ngày",
    ], False),
    ("Gói Chuyên nghiệp", "9.000.000đ", "7.990.000đ", "Đại lý, showroom, nhà hàng, cơ sở sản xuất", [
        "<b>Tên miền riêng</b> (.com hoặc .vn) và hosting năm đầu",
        "5–7 trang: giới thiệu, sản phẩm, bảng giá, tin tức, liên hệ",
        "Công cụ riêng: tính trả góp, đặt bàn hoặc nhận báo giá",
        "Đăng ký và tối ưu Google Maps (Google Business)",
        "3 video AI quảng cáo 15–30 giây",
        "2 bài viết chuẩn SEO theo khu vực",
        "Sửa nội dung miễn phí 3 tháng",
        "Giao trong 7–10 ngày",
    ], True),
    ("Gói Doanh nghiệp", "15.900.000đ", "", "Công ty, chuỗi cửa hàng, bán hàng online", [
        "Mọi thứ trong Gói Chuyên nghiệp",
        "Bán hàng online: giỏ hàng, nhận đơn qua Zalo / email",
        "10+ trang, 6 bài viết chuẩn SEO",
        "6 video AI đăng TikTok / YouTube / Facebook",
        "Chăm sóc, cập nhật web 6 tháng",
        "Hướng dẫn nhân viên tự sửa nội dung",
        "Giao trong 14–20 ngày",
    ], False),
]

ADDONS = [
    ("Video AI quảng cáo 15–30 giây (giọng đọc, phụ đề)", "300.000đ / video"),
    ("Chăm sóc web: cập nhật giá, ảnh, ưu đãi mỗi tháng", "200.000đ / tháng"),
    ("Viết bài SEO 1.000+ chữ theo từ khóa khu vực", "250.000đ / bài"),
    ("Đăng ký và tối ưu Google Business Profile (Google Maps)", "500.000đ / lần"),
]

FAQ = [
    ("Tôi không rành máy tính, có làm được không?", "Được. Bạn chỉ cần gửi ảnh, bảng giá và số điện thoại qua Zalo hoặc Messenger. Frogvu làm toàn bộ, gửi link xem thử, sửa đến khi bạn ưng rồi mới đưa lên."),
    ("Thanh toán thế nào?", "Chuyển khoản MB Bank hoặc TPBank (số tài khoản ở mục Thanh toán): đặt trước 50% khi bắt đầu, 50% còn lại khi bạn đã xem và đồng ý với trang web hoàn chỉnh."),
    ("Năm sau có mất phí duy trì không?", "Năm đầu đã gồm trong giá gói. Từ năm thứ hai: Gói Cơ bản 600.000đ/năm; Gói Chuyên nghiệp và Doanh nghiệp 1.200.000đ/năm gồm gia hạn tên miền, hosting và sao lưu."),
    ("Ưu đãi tháng 12 áp dụng thế nào?", f"Khách đặt cọc 50% trước {DEAL_END} được tính Gói Chuyên nghiệp 7.990.000đ thay vì 9.000.000đ. Trang web có thể làm và giao sau ngày đó, giá vẫn giữ nguyên như lúc đặt cọc."),
    ("Bao lâu thì lên Google?", "Trang được gửi cho Google ngay khi xong. Thường sau 1–4 tuần khách tìm theo tên cửa hàng sẽ thấy. Từ khóa cạnh tranh (ví dụ “giá xe VinFast”) cần thêm bài viết và thời gian."),
    ("Có sửa được nội dung sau khi giao không?", "Có. Sửa nhỏ (giá, số điện thoại, ảnh) miễn phí 30 ngày với Gói Cơ bản, 3 tháng với Gói Chuyên nghiệp, 6 tháng với Gói Doanh nghiệp. Sau đó có gói chăm sóc 200.000đ/tháng hoặc báo giá theo lần."),
    ("Làm cho khách ngoài Thái Nguyên được không?", "Được. Mọi việc trao đổi qua Zalo, Messenger, Telegram nên ở đâu cũng làm được."),
]

plans_html = "".join(f"""<div class="card{' hot' if hot else ''}"><h3>{n}</h3>""" + (f"""<div class="price"><s style="font-size:18px;color:var(--muted);font-weight:600">{p}</s> {deal}</div><p style="margin:0;font-weight:700;color:var(--accent)">Ưu đãi đặt cọc trước {DEAL_END}</p>""" if deal else f'<div class="price">{p}</div>') + f"""<p class="muted" style="margin:0">{who}</p><ul>{''.join(f'<li>{i}</li>' for i in items)}</ul><a class="btn" href="#bao-gia" data-plan="{n}">Chọn gói này</a></div>""" for n, p, deal, who, items, hot in PLANS)
apps_html = "".join(f'<a class="card demo" href="{h}" target="_blank" rel="noopener"><b>{t}</b><span>{d}</span><br><span style="color:var(--brand-d);font-weight:600">Xem trang →</span></a>' for h, t, d in APPS)
demos_html = "".join(f'<a class="card demo" href="{h}" target="_blank" rel="noopener"><b>{t}</b><span>{d}</span><br><span style="color:var(--brand-d);font-weight:600">Xem mẫu →</span></a>' for h, t, d in DEMOS)
addons_html = "".join(f"<tr><td>{a}</td><td><b>{b}</b></td></tr>" for a, b in ADDONS)
BANK_ROWS = "".join(f"""<div class="card"><span class="muted">{b}</span><div style="font-size:22px;font-weight:800;letter-spacing:.5px;margin:4px 0 10px">{n}</div><button class="btn ghost" type="button" data-n="{n}" style="margin:0;padding:6px 16px" onclick="try{{navigator.clipboard.writeText(this.dataset.n)}}catch(e){{}};this.textContent='Đã chép số tài khoản'">Chép số tài khoản</button></div>""" for b, n in BANKS)
CHU_NOTE = f"Chủ tài khoản: <b>{CHU_TK}</b>." if CHU_TK else f"Để an toàn, hãy nhắn Zalo {ZALO} xác nhận trước khi chuyển khoản. Chỉ chuyển vào đúng các số tài khoản trên trang này."
faq_html = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in FAQ)
plan_opts = "".join(f"<option>{n} ({d or p})</option>" for n, p, d, *_ in PLANS) + "<option>Chưa biết, cần tư vấn</option>"

TK_BODY = f"""
<section class="hero">
<h1>Thiết kế website trọn gói cho cửa hàng, doanh nghiệp tại Thái Nguyên</h1>
<p class="lead">Có trang web đẹp trên điện thoại, khách tìm thấy trên Google, bấm một nút là gọi hoặc nhắn Zalo cho bạn. Có tên miền riêng, Google Maps và video AI. Xem thử miễn phí trước khi trả đủ tiền.</p>
<p><b>Gói Chuyên nghiệp 9.000.000đ, ưu đãi tháng 12 còn 7.990.000đ.</b></p>
{contact_buttons(" or")}<a class="btn ghost" href="#mau-web">Xem mẫu đã làm</a>
<ul class="badges"><li>📱 Đẹp trên điện thoại</li><li>🔎 Chuẩn SEO Google</li><li>🎬 Kèm video AI</li><li>💬 Nút Zalo / gọi / Messenger</li></ul>
</section>
{answer("Frogvu ở Sông Công, Thái Nguyên nhận thiết kế website trọn gói cho cửa hàng và doanh nghiệp nhỏ trên toàn quốc với ba gói: Cơ bản 4.900.000đ (1 trang, giao 5 ngày), Chuyên nghiệp 9.000.000đ (tên miền riêng, 5–7 trang, Google Maps, 3 video AI) và Doanh nghiệp 15.900.000đ. Khách đặt cọc 50%, xem thử rồi mới trả phần còn lại.")}

<article>
<h2 id="mau-web" style="margin-top:0">Mẫu web theo ngành</h2>
<p>Mỗi mẫu dưới đây là một trang đang chạy thật trên frogvu.com. Bạn bấm vào để xem trên điện thoại, chọn kiểu mình thích, Frogvu sẽ thay bằng tên, ảnh, giá và số điện thoại của bạn.</p>
<h3>Web cho cửa hàng, doanh nghiệp</h3>
<div class="grid">{demos_html}</div>
<h3>Web ứng dụng, cộng đồng, công cụ</h3>
<p>Cần hơn một trang giới thiệu? Frogvu làm được web có chức năng riêng: đăng ký thành viên, đăng tin, tính toán, game tích điểm, bản đồ. Các trang dưới đây đều đang chạy trên frogvu.com.</p>
<div class="grid">{apps_html}</div>

<h2 id="bang-gia">Bảng giá thiết kế web</h2>
<div class="note"><b>Ưu đãi tháng 12/2026:</b> Gói Chuyên nghiệp giảm 1.010.000đ, <b>còn 7.990.000đ</b> cho khách đặt cọc trước {DEAL_END}. Đã gồm tên miền riêng, hosting năm đầu, Google Maps và 3 video AI. Sau ngày này giá trở về 9.000.000đ.</div>
<div class="grid">{plans_html}</div>

<h3>Dịch vụ thêm</h3>
<table><thead><tr><th>Dịch vụ</th><th>Giá</th></tr></thead><tbody>{addons_html}</tbody></table>

<h2>Làm web với Frogvu trong 4 bước</h2>
<ol class="steps">
<li><b>Nhắn Zalo / Messenger</b> cho biết bạn bán gì, ở đâu, muốn khách làm gì (gọi, đặt bàn, mua hàng).</li>
<li><b>Gửi ảnh và bảng giá.</b> Chưa có ảnh đẹp? Frogvu gợi ý cách chụp bằng điện thoại.</li>
<li><b>Xem bản thử</b> trên điện thoại trong 3–5 ngày, sửa đến khi ưng.</li>
<li><b>Đưa lên mạng và gửi Google.</b> Nhận link để in lên biển hiệu, danh thiếp, đăng Facebook.</li>
</ol>

<h2>Vì sao cửa hàng nhỏ nên có website?</h2>
<ul>
<li>Khách tìm “hải sản Sông Công”, “đại lý VinFast Thái Nguyên” trên Google: có web thì bạn hiện ra, không có thì khách đi chỗ khác.</li>
<li>Trang Facebook bị trôi bài, còn website luôn có đủ bảng giá, địa chỉ, giờ mở cửa.</li>
<li>Một đường link gọn để gửi khách qua Zalo, in mã QR lên biển hiệu và tờ rơi.</li>
<li>Tạo uy tín: khách tin cửa hàng có website rõ ràng hơn.</li>
</ul>

<h2 id="bao-gia">Nhận báo giá trong 15 phút</h2>
<p>Điền vài dòng, bấm nút: tin nhắn được soạn sẵn và chép vào bộ nhớ, bạn chỉ cần dán vào Messenger{' / Zalo' if ZALO else ''} và gửi.</p>
<form class="quote" id="qf" onsubmit="return false">
<label>Tên cửa hàng / công ty<input name="ten" required placeholder="VD: Quán Hải Sản Bà Ba"></label>
<label>Ngành nghề<input name="nganh" placeholder="VD: nhà hàng, đại lý xe, xưởng cơ khí"></label>
<label>Khu vực<input name="khuvuc" placeholder="VD: Sông Công, Thái Nguyên"></label>
<label>Gói quan tâm<select name="goi">{plan_opts}</select></label>
<label class="full">Bạn muốn web giúp gì?<textarea name="ghichu" placeholder="VD: khách xem thực đơn và đặt bàn qua Zalo"></textarea></label>
<div class="full"><button class="btn or" type="button" id="qbtn">Soạn tin và mở Messenger</button>{f'<button class="btn" type="button" id="qzalo">Soạn tin và mở Zalo</button>' if ZALO else ''}</div>
<div class="full" id="qout" aria-live="polite"></div>
</form>

<h2 id="thanh-toan">Thanh toán</h2>
<p>Chuyển khoản 50% khi bắt đầu, 50% sau khi bạn duyệt bản hoàn chỉnh. Nội dung chuyển khoản: <b>tên cửa hàng + tên gói</b>.</p>
<div class="grid">{BANK_ROWS}</div>
<p class="muted" style="font-size:14px">{CHU_NOTE}</p>

<h2>Câu hỏi thường gặp</h2>
{faq_html}

<div class="hero" style="margin-top:28px">
<h2 style="color:#fff;margin-top:0">Sẵn sàng có website cho cửa hàng của bạn?</h2>
<p>Nhắn ngay để được tư vấn miễn phí và xem bản thử trước khi trả tiền.</p>
{contact_buttons(" or")}
</div>
</article>
<script>
(function(){{
 var f=document.getElementById('qf'),o=document.getElementById('qout');
 document.querySelectorAll('[data-plan]').forEach(function(a){{a.addEventListener('click',function(){{var s=f.goi;for(var i=0;i<s.options.length;i++)if(s.options[i].text.indexOf(a.dataset.plan)===0)s.selectedIndex=i;}});}});
 function build(){{var t='Chào Frogvu, tôi cần làm website.\\n- Cửa hàng: '+(f.ten.value||'...')+'\\n- Ngành: '+(f.nganh.value||'...')+'\\n- Khu vực: '+(f.khuvuc.value||'...')+'\\n- Gói: '+f.goi.value+(f.ghichu.value?'\\n- Mong muốn: '+f.ghichu.value:'');o.style.display='block';o.textContent=t+'\\n\\n(Đã chép tin nhắn. Dán vào khung chat và gửi.)';try{{navigator.clipboard.writeText(t)}}catch(e){{}}return t;}}
 function go(u){{build();window.open(u,'_blank','noopener');}}
 document.getElementById('qbtn').addEventListener('click',function(){{go('{MSG}')}});
 var z=document.getElementById('qzalo');if(z)z.addEventListener('click',function(){{go('{zalo_link()}')}});
}})();
</script>
"""

TK_LD = [
    {"@context": "https://schema.org", "@type": "Service", "@id": SITE + "/thiet-ke-web/#service", "name": "Thiết kế website trọn gói và video AI",
     "serviceType": "Thiết kế website", "url": SITE + "/thiet-ke-web/", "provider": {"@id": ORG_ID},
     "areaServed": [{"@type": "City", "name": "Sông Công"}, {"@type": "City", "name": "Thái Nguyên"}, {"@type": "Country", "name": "Việt Nam"}],
     "hasOfferCatalog": {"@type": "OfferCatalog", "name": "Bảng giá thiết kế web", "itemListElement":
         [{"@type": "Offer", "name": n, "price": p.replace(".", "").replace("đ", ""), "priceCurrency": "VND",
           "description": who, "url": SITE + "/thiet-ke-web/#bang-gia"} for n, p, d, who, *_ in PLANS] +
         [{"@type": "Offer", "name": a, "price": "".join(c for c in b.split("/")[0] if c.isdigit()), "priceCurrency": "VND"} for a, b in ADDONS]}},
    {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]},
]

# ---------------- Giới thiệu ----------------
GT_BODY = f"""<article>
<h1>Giới thiệu frogvu.com</h1>
<p class="lead">frogvu.com là trang web của Frogvu (Phùng Văn Vũ), người làm kênh @tradecungfrogvu, ở Sông Công, Thái Nguyên.</p>
<h2>Frogvu làm gì?</h2>
<ul>
<li><b>Thiết kế website</b> cho cửa hàng, nhà hàng, đại lý và xưởng sản xuất nhỏ: nhanh, rẻ, đẹp trên điện thoại. <a href="/thiet-ke-web/">Xem bảng giá và mẫu</a>.</li>
<li><b>Viết kiến thức dễ hiểu</b> về Crypto, AI và bảo mật: <a href="/kien-thuc-bao-mat/">chuỗi bài Kiến thức</a>.</li>
<li><b>Công cụ miễn phí</b> chạy ngay trên trình duyệt: <a href="/cong-cu-hash/">công cụ hash SHA-256</a>, máy tính lot XAU/USD trên trang chủ, <a href="/nghe-nhac/">nghe nhạc và bảng xếp hạng</a>.</li>
<li><b>Video AI ngắn</b> đăng trên <a href="{YT}" rel="noopener" target="_blank">YouTube</a>, <a href="{TT}" rel="noopener" target="_blank">TikTok</a> và <a href="{FB}" rel="noopener" target="_blank">Facebook</a>.</li>
</ul>
<h2>Nguyên tắc nội dung</h2>
<ul>
<li>Viết bằng tiếng Việt đời thường, có nguồn tham khảo khi nói về số liệu.</li>
<li>Nội dung về tài chính, crypto chỉ nhằm mục đích giáo dục, không phải lời khuyên đầu tư.</li>
<li>Các trang mẫu doanh nghiệp là mẫu giao diện để khách tham khảo; giá và ưu đãi trên đó chỉ mang tính minh họa trừ khi ghi rõ là của đơn vị đó.</li>
</ul>
<h2>Cộng đồng</h2>
<p>Tham gia nhóm Telegram để hỏi đáp, nhận bài mới và video mới mỗi tuần.</p>
{contact_buttons()}
</article>"""

# ---------------- Liên hệ ----------------
LH_BODY = f"""<article>
<h1>Liên hệ Frogvu</h1>
<p class="lead">Cần làm website, video AI, hợp tác quảng cáo hay góp ý nội dung? Nhắn qua một trong các kênh dưới đây, thường trả lời trong ngày.</p>
{contact_buttons(" or")}
<table><tbody>
{f'<tr><th>Zalo / Điện thoại</th><td><a href="{zalo_link()}">{ZALO}</a></td></tr>' if ZALO else ''}
<tr><th>Facebook / Messenger</th><td><a href="{FB}" rel="noopener" target="_blank">facebook.com/JRFrogVu</a></td></tr>
<tr><th>Telegram</th><td><a href="{TG}" rel="noopener" target="_blank">t.me/Forexfactoryvietnam</a></td></tr>
<tr><th>YouTube</th><td><a href="{YT}" rel="noopener" target="_blank">@Frogvu</a></td></tr>
<tr><th>TikTok</th><td><a href="{TT}" rel="noopener" target="_blank">@frogvufx</a></td></tr>
<tr><th>Khu vực</th><td>Sông Công, Thái Nguyên, Việt Nam</td></tr>
</tbody></table>
<div class="note"><b>Muốn làm website?</b> Xem <a href="/thiet-ke-web/">bảng giá và mẫu web</a>, điền form báo giá, tin nhắn được soạn sẵn cho bạn.</div>
</article>"""

# ---------------- Chính sách bảo mật ----------------
CS_BODY = f"""<article>
<h1>Chính sách bảo mật</h1>
<p class="muted">Cập nhật: 04/12/2026</p>
<p>Trang này giải thích frogvu.com thu thập dữ liệu gì khi bạn truy cập và dùng dữ liệu đó thế nào.</p>
<h2>1. Dữ liệu frogvu.com thu thập</h2>
<ul>
<li><b>Nhật ký máy chủ:</b> như mọi website, máy chủ lưu địa chỉ IP, loại trình duyệt, trang đã xem và thời gian truy cập để chống tấn công và thống kê lượt xem.</li>
<li><b>Thông tin bạn tự gửi:</b> khi bạn nhắn qua Zalo, Messenger, Telegram, nội dung đó do các nền tảng này xử lý theo chính sách riêng của họ.</li>
<li><b>Công cụ trên trang</b> (công cụ hash, máy tính lot, form báo giá) chạy ngay trên trình duyệt của bạn; dữ liệu bạn nhập không được gửi về máy chủ frogvu.com.</li>
</ul>
<h2>2. Cookie và quảng cáo</h2>
<p>frogvu.com có thể dùng cookie để ghi nhớ lựa chọn của bạn và để đo lượt truy cập.</p>
<p>frogvu.com có thể hiển thị quảng cáo của bên thứ ba, bao gồm Google AdSense. Các nhà cung cấp bên thứ ba, bao gồm Google, sử dụng cookie để phân phát quảng cáo dựa trên các lần truy cập trước đây của bạn vào trang này hoặc các trang web khác. Việc Google sử dụng cookie quảng cáo cho phép Google và các đối tác phân phát quảng cáo cho bạn dựa trên lượt truy cập của bạn vào frogvu.com và/hoặc các trang khác trên Internet.</p>
<p>Bạn có thể tắt quảng cáo được cá nhân hóa tại <a href="https://adssettings.google.com" rel="noopener" target="_blank">Cài đặt quảng cáo của Google</a>, hoặc tắt cookie của nhiều nhà cung cấp tại <a href="https://www.aboutads.info/choices/" rel="noopener" target="_blank">aboutads.info</a>. Tìm hiểu thêm cách Google dùng dữ liệu tại <a href="https://policies.google.com/technologies/partner-sites" rel="noopener" target="_blank">policies.google.com/technologies/partner-sites</a>.</p>
<h2>3. Công cụ thống kê</h2>
<p>frogvu.com có thể dùng Google Analytics hoặc Google Search Console để biết trang nào được đọc nhiều. Các công cụ này thu thập dữ liệu ẩn danh về lượt truy cập.</p>
<h2>4. Chia sẻ dữ liệu</h2>
<p>frogvu.com không bán, không cho thuê thông tin cá nhân của bạn. Dữ liệu chỉ được cung cấp cho cơ quan có thẩm quyền khi pháp luật yêu cầu.</p>
<h2>5. Liên kết ra ngoài</h2>
<p>Trang có liên kết tới YouTube, TikTok, Facebook, Telegram và website khác. frogvu.com không chịu trách nhiệm về cách các trang đó xử lý dữ liệu.</p>
<h2>6. Quyền của bạn</h2>
<p>Bạn có thể yêu cầu xem hoặc xóa thông tin mình đã gửi cho Frogvu bằng cách <a href="/lien-he/">liên hệ</a>.</p>
<h2>7. Thay đổi chính sách</h2>
<p>Chính sách có thể được cập nhật; ngày cập nhật ghi ở đầu trang.</p>
</article>"""

# ---------------- Điều khoản ----------------
DK_BODY = """<article>
<h1>Điều khoản sử dụng</h1>
<p class="muted">Cập nhật: 04/12/2026</p>
<h2>1. Nội dung mang tính tham khảo</h2>
<p>Bài viết, công cụ và video trên frogvu.com nhằm mục đích giáo dục và giải trí. Nội dung về vàng, ngoại hối, crypto <b>không phải lời khuyên đầu tư</b>. Giao dịch tài chính có rủi ro mất vốn; bạn tự chịu trách nhiệm với quyết định của mình.</p>
<h2>2. Trang mẫu doanh nghiệp</h2>
<p>Các trang giới thiệu cửa hàng, đại lý, nhà hàng trên frogvu.com là mẫu thiết kế hoặc trang làm cho khách hàng. Giá xe, giá sản phẩm, ưu đãi trên đó có thể thay đổi; hãy liên hệ trực tiếp đơn vị bán để có giá chính xác.</p>
<h2>3. Bản quyền</h2>
<p>Bài viết và thiết kế thuộc frogvu.com trừ khi ghi nguồn khác. Bạn được trích dẫn ngắn kèm liên kết về trang gốc. Tên thương hiệu nhắc tới thuộc về chủ sở hữu tương ứng.</p>
<h2>4. Công cụ miễn phí</h2>
<p>Công cụ được cung cấp “nguyên trạng”, không bảo đảm tuyệt đối chính xác. Hãy kiểm tra lại kết quả trước khi dùng cho việc quan trọng.</p>
<h2>5. Dịch vụ thiết kế web</h2>
<p>Phạm vi công việc, giá và thời gian giao được thống nhất qua tin nhắn trước khi bắt đầu. Khách đặt trước 50%, thanh toán phần còn lại sau khi duyệt bản hoàn chỉnh.</p>
<h2>6. Liên hệ</h2>
<p>Mọi thắc mắc về điều khoản, vui lòng <a href="/lien-he/">liên hệ</a>.</p>
</article>"""

PAGES = [
    ("/thiet-ke-web/", "Thiết kế website trọn gói Thái Nguyên, Sông Công: tên miền, Google Maps, video AI | Frogvu",
     "Làm website cho cửa hàng, nhà hàng, đại lý, xưởng sản xuất: đẹp trên điện thoại, chuẩn SEO Google, nút Zalo, tên miền riêng, Google Maps, video AI. Ưu đãi tháng 12: gói Chuyên nghiệp 7.990.000đ. Xem thử trước khi trả đủ.",
     TK_BODY, TK_LD, "Thiết kế web", "0.9"),
    ("/gioi-thieu/", "Giới thiệu frogvu.com | Frogvu @tradecungfrogvu",
     "frogvu.com của Frogvu (@tradecungfrogvu) ở Sông Công, Thái Nguyên: thiết kế website, video AI, kiến thức Crypto, AI và công cụ miễn phí.",
     GT_BODY, [{"@context": "https://schema.org", "@type": ["AboutPage", "ProfilePage"], "url": SITE + "/gioi-thieu/", "name": "Giới thiệu frogvu.com", "mainEntity": {"@id": PERSON_ID}, "about": {"@id": ORG_ID}}], "Giới thiệu", "0.5"),
    ("/lien-he/", "Liên hệ Frogvu: làm website, video AI, hợp tác | frogvu.com",
     "Liên hệ Frogvu qua Messenger, Telegram, YouTube, TikTok để làm website, video AI hoặc hợp tác quảng cáo.",
     LH_BODY, [{"@context": "https://schema.org", "@type": "ContactPage", "url": SITE + "/lien-he/", "name": "Liên hệ Frogvu"}], "Liên hệ", "0.5"),
    ("/chinh-sach-bao-mat/", "Chính sách bảo mật | frogvu.com",
     "Chính sách bảo mật của frogvu.com: dữ liệu thu thập, cookie, quảng cáo Google AdSense, quyền của người dùng.",
     CS_BODY, None, "Chính sách bảo mật", "0.3"),
    ("/dieu-khoan-su-dung/", "Điều khoản sử dụng | frogvu.com",
     "Điều khoản sử dụng frogvu.com: nội dung tham khảo, không phải lời khuyên đầu tư, bản quyền, dịch vụ thiết kế web.",
     DK_BODY, None, "Điều khoản sử dụng", "0.3"),
]

# Các trang đã có trên frogvu.com, đưa vào sitemap.xml
EXISTING = [("/", "1.0"), ("/kien-thuc-bao-mat/", "0.8"),
            ("/kien-thuc-bao-mat/sha-256-bitcoin-bao-mat-web.html", "0.7"),
            ("/kien-thuc-bao-mat/may-tinh-luong-tu-co-pha-duoc-vi-bitcoin.html", "0.7"),
            ("/kien-thuc-bao-mat/ma-hoa-khang-luong-tu-cho-website.html", "0.7"),
            ("/cong-cu-hash/", "0.7"), ("/nghe-nhac/", "0.6"), ("/vinfast-song-cong/", "0.7"),
            ("/mercedes/", "0.6"), ("/hai-san-song-cong/", "0.6"), ("/cokhisongcong/", "0.6"), ("/tra-thai-nguyen/", "0.6"),
            ("/tram-bieu-do/", "0.5"), ("/thai-nguyen-ve-dem/", "0.5"), ("/hen-ho-thai-nguyen/", "0.4"), ("/quan-net/", "0.4")]

os.makedirs(OUT, exist_ok=True)
for _x in ("huong_dan.py", "exness.py", "cong_cu_ai.py"):
    exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), _x), encoding="utf-8").read())

for path, title, desc, body, ld, crumb, _ in PAGES:
    d = os.path.join(OUT, path.strip("/"))
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
        f.write(page(path, title, desc, body, active=path, ld=ld, crumb=crumb))

urls = [(p, pr) for p, *_, pr in [(x[0], x[6]) for x in PAGES]] + EXISTING
with open(os.path.join(OUT, "sitemap.xml"), "w", encoding="utf-8") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
    for p, pr in urls:
        f.write(f"  <url><loc>{SITE}{p}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority></url>\n")
    f.write("</urlset>\n")
import shutil
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)), "qrcode.js"), os.path.join(OUT, "tao-ma-qr", "qrcode.js"))
print("Xong:", OUT)
