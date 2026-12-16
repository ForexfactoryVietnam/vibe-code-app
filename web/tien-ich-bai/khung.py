# Khung chung cho 5 bài hướng dẫn về các tiện ích miễn phí trên frogvu.com.
# Dùng lại giao diện, CSS và JSON-LD chung từ web/frogvu-trang/build.py (exec vào namespace riêng).
import html, json, os, re, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
_src = os.path.abspath(os.path.join(HERE, "..", "frogvu-trang", "build.py"))
_ns = {"__name__": "frogvu_build", "__file__": _src}
_old, _cwd = sys.argv, os.getcwd()
sys.argv = ["build.py", tempfile.mkdtemp()]
os.chdir(os.path.dirname(_src))
exec(compile(open(_src, encoding="utf-8").read(), _src, "exec"), _ns)
os.chdir(_cwd)
sys.argv = _old

SITE, PERSON_ID, ORG_ID = _ns["SITE"], _ns["PERSON_ID"], _ns["ORG_ID"]
page, answer, AUTHOR_HTML = _ns["page"], _ns["answer"], _ns["AUTHOR_HTML"]
zalo_link, MSG = _ns["zalo_link"], _ns["MSG"]

TODAY = "2026-12-16"
HUB = "/huong-dan/"

EXTRA_CSS = """<style>
.tool-cta{background:linear-gradient(135deg,#0b1a2b,#0f4a3a);color:#fff;border-radius:var(--r);padding:clamp(18px,4vw,32px);margin:26px 0}
.tool-cta h2{color:#7ef0c4;margin-top:0}.tool-cta p{color:#d3efe4}
.tool-cta .btn.ghost{background:transparent;color:#7ef0c4!important;border:1.5px solid #3fe0a8}
.toc{background:var(--note);border:1px solid var(--note-b);border-radius:12px;padding:12px 18px;margin:16px 0}
.toc ol{margin:6px 0 0;padding-left:20px}
.disc{font-size:14px;color:var(--muted);border-top:1px dashed var(--line);margin-top:24px;padding-top:12px}
.prompt{background:var(--note);border-left:4px solid var(--brand);border-radius:8px;padding:10px 14px;margin:10px 0;font-size:15px}
.prompt b{display:block;font-size:13px;color:var(--muted);margin-bottom:2px}
</style>"""


def crumb_html(title):
    return (f'<nav class="crumb" aria-label="breadcrumb"><a href="/">Trang chủ</a> › <a href="{HUB}">Hướng dẫn</a> › '
            f'{html.escape(title)}</nav>')


def crumb_ld(path, title):
    items = [("Trang chủ", "/"), ("Hướng dẫn", HUB), (title, path)]
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u}
                                for i, (n, u) in enumerate(items)]}


def tool_cta(title, text, href, label, href2=None, label2=None):
    b2 = f'<a class="btn ghost" href="{href2}">{label2}</a>' if href2 else ""
    return f"""<div class="tool-cta">
<h2>{title}</h2>
<p>{text}</p>
<a class="btn" href="{href}">{label}</a>{b2}
</div>"""


def faq_html(faq):
    return "<h2>Câu hỏi thường gặp</h2>" + "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in faq)


def _strip(s):
    return re.sub(r"<[^>]+>", "", s)


def faq_ld(faq):
    return {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": _strip(q),
                            "acceptedAnswer": {"@type": "Answer", "text": _strip(a)}} for q, a in faq]}


def article_ld(path, headline, desc, keywords, about):
    name, url, cat = about
    return {"@context": "https://schema.org", "@type": "Article", "headline": headline, "description": desc,
            "url": SITE + path, "mainEntityOfPage": SITE + path, "inLanguage": "vi-VN",
            "datePublished": TODAY, "dateModified": TODAY, "keywords": keywords,
            "author": {"@id": PERSON_ID}, "publisher": {"@id": ORG_ID},
            "about": {"@type": "WebApplication", "name": name, "url": SITE + url,
                      "applicationCategory": cat, "operatingSystem": "Any",
                      "offers": {"@type": "Offer", "price": "0", "priceCurrency": "VND"}}}


def with_og(doc):
    tags = f'<meta property="article:published_time" content="{TODAY}">\n'
    doc = doc.replace('<meta property="og:type" content="website">', '<meta property="og:type" content="article">\n' + tags)
    return doc.replace("</head>", EXTRA_CSS + "\n</head>")


def write(out, path, title, desc, body, lds):
    d = os.path.join(out, path.strip("/"))
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
        f.write(with_og(page(path, title, desc, body, ld=lds)))
