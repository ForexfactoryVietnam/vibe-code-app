"""Khung trang dùng chung cho chuỗi bài Kiến thức bảo mật & công cụ hash trên frogvu.com."""
import html, json

SITE = "https://frogvu.com"
BRAND = "@tradecungfrogvu"

CSS = r"""
:root{--bg:#f5f7fb;--card:#fff;--ink:#0e1a2b;--muted:#5a6b80;--line:#e3e9f1;--brand:#00b37e;--brand-d:#008f65;--accent:#f7931a;--code:#0f1f33;--codeink:#d9f7ea;--note:#eefaf5;--note-b:#9fe3c8;--warn:#fff7e8;--warn-b:#f3c46b;--r:14px}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#0a121c;--card:#111c2a;--ink:#e9eff6;--muted:#9fb0c4;--line:#1f3045;--note:#0e2a22;--note-b:#1d6b52;--warn:#2a2110;--warn-b:#7a5d20;--code:#07101b}}
:root[data-theme="dark"]{--bg:#0a121c;--card:#111c2a;--ink:#e9eff6;--muted:#9fb0c4;--line:#1f3045;--note:#0e2a22;--note-b:#1d6b52;--warn:#2a2110;--warn-b:#7a5d20;--code:#07101b}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:"Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:var(--bg);color:var(--ink);line-height:1.7;-webkit-font-smoothing:antialiased}
a{color:var(--brand-d)}@media (prefers-color-scheme:dark){a{color:#3fe0a8}}
.wrap{max-width:1080px;margin:0 auto;padding:0 16px}
header.top{position:sticky;top:0;z-index:20;background:rgba(11,26,43,.95);backdrop-filter:blur(10px);color:#fff}
header.top .wrap{display:flex;align-items:center;justify-content:space-between;height:60px;gap:12px}
.logo{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:800}
.logo i{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#00d696,#00996b);display:grid;place-items:center;font-style:normal}
.logo small{display:block;font-weight:500;font-size:11px;opacity:.75}
nav.menu{display:flex;gap:16px;font-size:14px}nav.menu a{color:#cfe0f2;text-decoration:none}nav.menu a:hover,nav.menu a.on{color:#fff}
nav.menu a{white-space:nowrap}
@media (max-width:640px){nav.menu{gap:12px;font-size:13px}nav.menu .hide-m{display:none}.logo small{display:none}.logo{font-size:15px}}
.crumb{font-size:13px;color:var(--muted);margin:18px 0 6px}.crumb a{color:var(--muted)}
.layout{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:32px;align-items:start}
@media (max-width:900px){.layout{grid-template-columns:minmax(0,1fr)}aside.side{order:2}}
article,.panel{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:clamp(18px,4vw,40px);margin-bottom:28px}
h1{font-size:clamp(26px,4.4vw,40px);line-height:1.2;margin:.2em 0 .4em;letter-spacing:-.01em}
h2{font-size:clamp(21px,3vw,27px);line-height:1.3;margin:1.8em 0 .5em}
h3{font-size:19px;margin:1.4em 0 .4em}
.meta{color:var(--muted);font-size:14px;display:flex;flex-wrap:wrap;gap:6px 16px;margin-bottom:18px}
.lead{font-size:18px;color:var(--ink)}
.tldr{background:var(--note);border:1px solid var(--note-b);border-radius:12px;padding:14px 18px;margin:18px 0}
.tldr b:first-child{display:block;margin-bottom:4px}
.tldr ul{margin:0;padding-left:20px}
.warn{background:var(--warn);border:1px solid var(--warn-b);border-radius:12px;padding:12px 16px;margin:18px 0}
pre,code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:14px}
code{background:rgba(127,140,160,.15);padding:1px 5px;border-radius:5px;word-break:break-all}
pre{background:var(--code);color:var(--codeink);padding:14px 16px;border-radius:10px;overflow-x:auto;line-height:1.5}
pre code{background:none;padding:0;word-break:normal}
table{border-collapse:collapse;width:100%;margin:16px 0;font-size:15px;display:block;overflow-x:auto}
th,td{border:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}
th{background:rgba(127,140,160,.1)}
figure{margin:20px 0}figcaption{font-size:13px;color:var(--muted);text-align:center;margin-top:6px}
.btn{display:inline-block;background:var(--brand);color:#fff!important;text-decoration:none;font-weight:700;padding:10px 18px;border-radius:999px;border:0;cursor:pointer;font:inherit;font-weight:700}
.btn:hover{background:var(--brand-d)}.btn.ghost{background:transparent;color:var(--brand-d)!important;border:1.5px solid var(--brand)}
.cta{background:linear-gradient(135deg,#0b1a2b,#123a4a);color:#fff;border-radius:var(--r);padding:22px;margin:28px 0}
.cta h3{margin-top:0;color:#fff}.cta p{color:#d3e4f2}.cta a.btn{margin:4px 6px 4px 0}
.author{display:flex;gap:14px;align-items:flex-start;border-top:1px solid var(--line);margin-top:30px;padding-top:20px;font-size:15px}
.author i{flex:none;width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#00d696,#00996b);display:grid;place-items:center;font-style:normal;font-size:26px}
aside.side{position:sticky;top:76px}
aside .box{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px 18px;margin-bottom:16px;font-size:15px}
aside .box h4{margin:0 0 8px;font-size:15px}
aside ol,aside ul{margin:0;padding-left:20px}aside li{margin:4px 0}
aside li.cur{font-weight:700}
.series{counter-reset:s;list-style:none;padding:0}
.series li{counter-increment:s;position:relative;padding-left:36px;margin:10px 0}
.series li:before{content:counter(s);position:absolute;left:0;top:1px;width:26px;height:26px;border-radius:50%;background:var(--brand);color:#fff;font-weight:700;display:grid;place-items:center;font-size:13px}
details{border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:10px 0;background:var(--card)}
summary{font-weight:700;cursor:pointer}
.next{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:24px}
.next a{flex:1 1 220px;border:1px solid var(--line);border-radius:12px;padding:12px 16px;text-decoration:none;color:var(--ink)}
.next a small{display:block;color:var(--muted)}
.src{font-size:14px;color:var(--muted)}.src li{margin:4px 0;word-break:break-word}
footer{border-top:1px solid var(--line);padding:24px 0 40px;color:var(--muted);font-size:14px}
footer a{color:var(--muted)}
.diagram{width:100%;height:auto;margin:10px 0}
"""

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" rel="stylesheet">')
ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' "
        "fill='%2300b37e'/%3E%3Ctext x='32' y='44' font-size='34' text-anchor='middle' fill='%23fff' font-family='Arial' font-weight='700'%3E%23%3C/text%3E%3C/svg%3E")

SERIES = [
    ("/kien-thuc/sha-256-la-gi/", "SHA-256 là gì? Vai trò trong Bitcoin và bảo mật web"),
    ("/kien-thuc/may-tinh-luong-tu-pha-vi-bitcoin/", "Máy tính lượng tử có phá được ví Bitcoin không?"),
    ("/kien-thuc/ma-hoa-khang-luong-tu-cho-website/", "Cách bật mã hóa kháng lượng tử cho website"),
]

SOCIAL = [
    ("YouTube", "https://www.youtube.com/@Frogvu"),
    ("TikTok", "https://www.tiktok.com/@frogvufx"),
    ("Telegram", "https://t.me/Forexfactoryvietnam"),
    ("Facebook", "https://www.facebook.com/JRFrogVu"),
]


def esc(s):
    return html.escape(s, quote=True)


def header(active):
    items = [("/kien-thuc/", "Kiến thức", "kt"), ("/cong-cu-hash/", "Công cụ hash", "hash"), ("/tien-ich/", "Tiện ích", "ti"), ("/", "Trang chủ", "home")]
    links = "".join(f'<a href="{u}"{" class=on" if k == active else ""}{" class=hide-m" if k == "home" else ""}>{t}</a>' for u, t, k in items)
    return (f'<header class="top"><div class="wrap"><a class="logo" href="/"><i>#</i><span>frogvu.com<small>Crypto · AI · Công nghệ</small></span></a>'
            f'<nav class="menu" aria-label="Điều hướng chính">{links}</nav></div></header>')


def footer():
    soc = " · ".join(f'<a href="{u}" rel="noopener" target="_blank">{n}</a>' for n, u in SOCIAL)
    return (f'<footer><div class="wrap"><p><b>frogvu.com</b> · Kênh {BRAND}: kiến thức Crypto, AI và công nghệ viết dễ hiểu.</p>'
            f'<p>Theo dõi: {soc}</p>'
            '<p>Nội dung chỉ nhằm mục đích giáo dục, không phải lời khuyên đầu tư. Crypto biến động mạnh, hãy tự tìm hiểu kỹ trước khi quyết định.</p>'
            '<p>© 2026 frogvu.com</p></div></footer>')


def page(*, path, title, description, keywords, body, active="kt", jsonld=(), og_type="article", extra_head="", script=""):
    url = SITE + path
    ld = "".join(f'<script type="application/ld+json">{json.dumps(j, ensure_ascii=False)}</script>' for j in jsonld)
    return f"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
<meta name="keywords" content="{esc(keywords)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="{og_type}">
<meta property="og:locale" content="vi_VN">
<meta property="og:site_name" content="frogvu.com">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:url" content="{url}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#0b1a2b">
{FONTS}
<link rel="icon" href="{ICON}">
<style>{CSS}</style>
{extra_head}{ld}
</head>
<body>
{header(active)}
<main class="wrap">
{body}
</main>
{footer()}
{script}
</body>
</html>
"""


def breadcrumb_ld(items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate(items)]}


def faq_ld(faqs):
    return {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}


def faq_html(faqs):
    return "<h2 id=\"hoi-dap\">Câu hỏi thường gặp</h2>" + "".join(f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>" for q, a in faqs)


def article_ld(path, headline, description, date_pub, date_mod):
    return {"@context": "https://schema.org", "@type": "Article", "headline": headline, "description": description,
            "inLanguage": "vi-VN", "datePublished": date_pub, "dateModified": date_mod,
            "mainEntityOfPage": SITE + path,
            "author": {"@type": "Person", "name": "Frogvu", "url": SITE + "/kien-thuc/", "sameAs": [u for _, u in SOCIAL]},
            "publisher": {"@type": "Organization", "name": "frogvu.com", "url": SITE + "/"}}


def sidebar(path, toc):
    ser = "".join(f'<li{" class=cur" if u == path else ""}><a href="{u}">{esc(t)}</a></li>' for u, t in SERIES)
    tocs = "".join(f'<li><a href="#{a}">{esc(t)}</a></li>' for a, t in toc)
    return (f'<aside class="side"><div class="box"><h4>Trong bài này</h4><ol>{tocs}</ol></div>'
            f'<div class="box"><h4>Chuỗi bài bảo mật & lượng tử</h4><ol>{ser}</ol></div>'
            '<div class="box"><h4>Thử ngay</h4><p style="margin:0 0 10px">Tính SHA-256, HMAC, SHA-3 và kiểm tra mật khẩu ngay trên trình duyệt.</p>'
            '<a class="btn" href="/cong-cu-hash/">Mở công cụ hash</a></div></aside>')


def cta():
    soc = "".join(f'<a class="btn" href="{u}" rel="noopener" target="_blank">{n}</a>' for n, u in SOCIAL[:3])
    return (f'<div class="cta"><h3>Theo dõi {BRAND} để không bỏ lỡ bài mới</h3>'
            '<p>Mỗi tuần một chủ đề Crypto, AI và công nghệ, giải thích bằng ngôn ngữ đời thường, kèm video ngắn minh họa.</p>'
            f'{soc}</div>')


def author_box():
    return (f'<div class="author"><i>🐸</i><div><b>Frogvu ({BRAND})</b><br>Viết về Crypto, giao dịch và công nghệ bảo mật cho người mới. '
            'Bài viết được kiểm tra với tài liệu gốc (NIST, IETF, Bitcoin BIPs, nghiên cứu của Google) và ghi rõ nguồn ở cuối bài.</div></div>')


def prev_next(path):
    idx = [u for u, _ in SERIES].index(path)
    out = []
    if idx > 0:
        u, t = SERIES[idx - 1]
        out.append(f'<a href="{u}"><small>← Bài trước</small>{esc(t)}</a>')
    if idx < len(SERIES) - 1:
        u, t = SERIES[idx + 1]
        out.append(f'<a href="{u}" style="text-align:right"><small>Bài tiếp →</small>{esc(t)}</a>')
    return f'<div class="next">{"".join(out)}</div>'


def sources(items):
    return '<h2 id="nguon">Nguồn tham khảo</h2><ol class="src">' + "".join(
        f'<li><a href="{u}" rel="noopener" target="_blank">{esc(t)}</a></li>' for t, u in items) + "</ol>"


def article_page(*, path, title, h1, description, keywords, date_pub, date_mod, read_min, lead, tldr, toc, content, faqs, srcs, crumb_name):
    crumbs = [("Trang chủ", "/"), ("Kiến thức", "/kien-thuc/"), (crumb_name, path)]
    crumb_html = '<nav class="crumb" aria-label="breadcrumb"><a href="/">Trang chủ</a> › <a href="/kien-thuc/">Kiến thức</a> › ' + esc(crumb_name) + "</nav>"
    tl = "".join(f"<li>{x}</li>" for x in tldr)
    d = date_mod.split("-")
    body = f"""{crumb_html}
<div class="layout">
<article>
<h1>{esc(h1)}</h1>
<div class="meta"><span>Frogvu ({BRAND})</span><span>Cập nhật {d[2]}/{d[1]}/{d[0]}</span><span>Đọc khoảng {read_min} phút</span></div>
<p class="lead">{lead}</p>
<div class="tldr"><b>Tóm tắt nhanh</b><ul>{tl}</ul></div>
{content}
{cta()}
{faq_html(faqs)}
{sources(srcs)}
{author_box()}
{prev_next(path)}
</article>
{sidebar(path, toc)}
</div>"""
    return page(path=path, title=title, description=description, keywords=keywords, body=body,
                jsonld=[article_ld(path, h1, description, date_pub, date_mod), breadcrumb_ld(crumbs), faq_ld(faqs)])
