# Khung chung cho 5 bài viết về game Chùa Ếch. Chạy: python3 tao_bai.py <thư mục xuất>
# Dùng lại giao diện, CSS và JSON-LD chung từ web/frogvu-trang/build.py (exec vào namespace riêng).
import html, json, os, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
_ns = {"__name__": "frogvu_build", "__file__": os.path.abspath(os.path.join(HERE, "..", "frogvu-trang", "build.py"))}
_old = sys.argv
sys.argv = ["build.py", tempfile.mkdtemp()]
_src = os.path.join(HERE, "..", "frogvu-trang", "build.py")
_cwd = os.getcwd()
os.chdir(os.path.dirname(_src))
exec(compile(open(_src, encoding="utf-8").read(), _src, "exec"), _ns)
os.chdir(_cwd)
sys.argv = _old

SITE, PERSON_ID, ORG_ID = _ns["SITE"], _ns["PERSON_ID"], _ns["ORG_ID"]
page, answer, AUTHOR_HTML = _ns["page"], _ns["answer"], _ns["AUTHOR_HTML"]

TODAY = "2026-12-12"
GAME = "/chua-ech/"
BOT = "https://t.me/ChuaEchFrogBot"
OG_IMG = SITE + "/chua-ech/anh-chia-se.jpg"
HUB = "/chua-ech/bai-viet/"

EXTRA_CSS = """<style>
.game-cta{background:linear-gradient(135deg,#3b1d06,#7a4a12);color:#fff;border-radius:var(--r);padding:clamp(18px,4vw,32px);margin:26px 0}
.game-cta h2{color:#fde68a;margin-top:0}.game-cta p{color:#fbe8c4}
.game-cta .btn{background:#f59e0b}.game-cta .btn:hover{background:#d97706}.game-cta .btn.ghost{background:transparent;color:#fde68a!important;border-color:#fcd34d}
.toc{background:var(--note);border:1px solid var(--note-b);border-radius:12px;padding:12px 18px;margin:16px 0}
.toc ol{margin:6px 0 0;padding-left:20px}.disc{font-size:14px;color:var(--muted);border-top:1px dashed var(--line);margin-top:24px;padding-top:12px}
</style>"""


def crumb_html(title):
    return (f'<nav class="crumb" aria-label="breadcrumb"><a href="/">Trang chủ</a> › <a href="{GAME}">Chùa Ếch</a> › '
            f'<a href="{HUB}">Bài viết</a> › {html.escape(title)}</nav>')


def crumb_ld(path, title):
    items = [("Trang chủ", "/"), ("Chùa Ếch", GAME), ("Bài viết", HUB), (title, path)]
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate(items)]}


def game_cta(text="Chạm vào Sư Thầy Ếch để gõ mõ, nghe tiếng mõ thật, đua tên trên Bảng Vàng. Miễn phí, không cần tải app."):
    return f"""<div class="game-cta">
<h2>🐸 Vào chùa gõ mõ ngay</h2>
<p>{text}</p>
<a class="btn" href="{GAME}">Chơi Chùa Ếch trên web</a><a class="btn ghost" href="{BOT}" rel="noopener" target="_blank">Mở trong Telegram</a>
</div>"""


DISCLAIMER = ('<p class="disc">Chùa Ếch là trò chơi giải trí. $FROG trong game chỉ là điểm để vui, không phải tiền điện tử, '
              'không mua bán, không quy đổi ra tiền hay token nào và không có airdrop. Bài viết không thay thế lời khuyên của nhà chuyên môn.</p>')


def faq_html(faq):
    return "<h2>Câu hỏi thường gặp</h2>" + "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in faq)


def faq_ld(faq):
    import re
    strip = lambda s: re.sub(r"<[^>]+>", "", s)
    return {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": strip(q), "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in faq]}


def article_ld(path, headline, desc, keywords):
    return {"@context": "https://schema.org", "@type": "Article", "headline": headline, "description": desc,
            "url": SITE + path, "mainEntityOfPage": SITE + path, "image": OG_IMG, "inLanguage": "vi-VN",
            "datePublished": TODAY, "dateModified": TODAY, "keywords": keywords,
            "author": {"@id": PERSON_ID}, "publisher": {"@id": ORG_ID},
            "about": {"@type": "VideoGame", "name": "Chùa Ếch Đào Coin", "url": SITE + GAME}}


def with_og(doc):
    tags = (f'<meta property="og:image" content="{OG_IMG}">\n<meta name="twitter:image" content="{OG_IMG}">\n'
            f'<meta property="article:published_time" content="{TODAY}">\n')
    doc = doc.replace('<meta property="og:type" content="website">', '<meta property="og:type" content="article">')
    doc = doc.replace('<meta name="twitter:card" content="summary">', '<meta name="twitter:card" content="summary_large_image">\n' + tags)
    return doc.replace("</head>", EXTRA_CSS + "\n</head>")


def write(out, path, title, desc, body, lds):
    d = os.path.join(out, path.strip("/"))
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
        f.write(with_og(page(path, title, desc, body, ld=lds)))
