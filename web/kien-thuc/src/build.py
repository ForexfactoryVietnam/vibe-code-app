"""Dựng chuỗi bài Kiến thức + Công cụ hash thành các tệp tĩnh.

Chạy:  python3 web/kien-thuc/src/build.py [thư_mục_đích]
Mặc định ghi vào web/kien-thuc/dist/. Cấu trúc thư mục khớp đường dẫn trên frogvu.com.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout import page, breadcrumb_ld, SERIES, esc, cta, SITE
import bai1, bai2, bai3, tool_page

DATE = "2026-12-03"

HUB_DESC = {
    bai1.PATH: "Hàm băm “vân tay dữ liệu” giữ an toàn cho Bitcoin và HTTPS: đào coin, cây Merkle, HMAC, lưu mật khẩu đúng cách.",
    bai2.PATH: "Lượng tử đe dọa chữ ký ECDSA chứ không phải SHA-256. Nghiên cứu Google 2026, ví nào có rủi ro, BIP-360 và việc nên làm.",
    bai3.PATH: "Bật trao đổi khóa X25519MLKEM768 qua Cloudflare, Nginx + OpenSSL 3.5, Apache, Caddy và cách kiểm tra.",
}


def hub():
    path = "/kien-thuc/"
    cards = "".join(f'<li><h3 style="margin:0"><a href="{u}">{esc(t)}</a></h3><p style="margin:.3em 0 0;color:var(--muted)">{esc(HUB_DESC[u])}</p></li>' for u, t in SERIES)
    body = f"""<nav class="crumb" aria-label="breadcrumb"><a href="/">Trang chủ</a> › Kiến thức</nav>
<article>
<h1>Kiến thức Crypto & bảo mật: từ SHA-256 đến mật mã kháng lượng tử</h1>
<p class="lead">Chuỗi bài của kênh @tradecungfrogvu giải thích công nghệ đứng sau Bitcoin và Internet bằng ngôn ngữ dễ hiểu. Đọc theo thứ tự để nắm từ nền tảng đến thực hành.</p>
<ol class="series">{cards}</ol>
<div class="tldr"><b>Công cụ đi kèm</b>Tính SHA-256, SHA-3, HMAC-SHA256, kiểm tra checksum tệp và độ mạnh mật khẩu ngay trên trình duyệt: <a href="/cong-cu-hash/">frogvu.com/cong-cu-hash</a></div>
{cta()}
</article>"""
    coll = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "Kiến thức Crypto & bảo mật", "url": SITE + path, "inLanguage": "vi-VN",
            "hasPart": [{"@type": "Article", "headline": t, "url": SITE + u} for u, t in SERIES]}
    return page(path=path, title="Kiến thức Crypto & bảo mật: SHA-256, lượng tử, mã hóa website | frogvu.com",
                description="Chuỗi bài dễ hiểu về SHA-256 trong Bitcoin, máy tính lượng tử và ví BTC, cách bật mã hóa kháng lượng tử cho website. Kèm công cụ hash miễn phí.",
                keywords="kiến thức crypto, bảo mật bitcoin, sha256, máy tính lượng tử, mật mã hậu lượng tử, tradecungfrogvu",
                body=body, og_type="website", jsonld=[coll, breadcrumb_ld([("Trang chủ", "/"), ("Kiến thức", path)])])


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist")
    pages = {"/kien-thuc/": hub(), bai1.PATH: bai1.build(), bai2.PATH: bai2.build(), bai3.PATH: bai3.build(), tool_page.PATH: tool_page.build()}
    for p, h in pages.items():
        d = os.path.join(out, p.strip("/"))
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
            f.write(h)
        print(f"{p:55s} {len(h)/1024:6.1f} KB")
    sm = "".join(f"<url><loc>{SITE}{p}</loc><lastmod>{DATE}</lastmod></url>" for p in pages)
    with open(os.path.join(out, "sitemap-kien-thuc.xml"), "w", encoding="utf-8") as f:
        f.write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{sm}</urlset>\n')


if __name__ == "__main__":
    main()
