#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SỬA SEO TOÀN DIỆN CHO frogvu.com (13/12/2026)

Script tự tải từng trang ĐANG CHẠY trên hosting về, sửa SEO, cho anh xem trước,
rồi mới đẩy lên (có sao lưu từng file cạnh file gốc: *.backup-2026-12-13-seo.*).

Cách chạy (máy tính có Python 3):
    python seo_frogvu.py               -> tải về, sửa, hỏi trước khi đẩy lên
    python seo_frogvu.py --chi-xem     -> chỉ tải về và sửa, KHÔNG đẩy lên (xem thư mục ket-qua/)
    python seo_frogvu.py --khoi-phuc   -> trả lại toàn bộ file như trước khi sửa
    python seo_frogvu.py --thu-muc D:\\public_html   -> sửa bản sao trên máy (đã tải bằng cPanel), ghi ra D:\\public_html_moi

Mật khẩu FTP được hỏi khi chạy, không lưu vào file.

Những gì script làm cho mỗi trang:
  1. <title> 50-60 ký tự và <meta name="description"> 140-155 ký tự mới, đồng bộ og:/twitter:,
     thêm canonical và thẻ og: nếu trang đang thiếu.
  2. data-nosnippet cho popup/modal/toast/cookie (có sẵn trong HTML và cả popup do JS tạo sau),
     để Google không lấy chữ trong popup làm đoạn mô tả.
  3. JSON-LD bổ sung: Organization (đủ kênh chính thức), WebSite, ProfessionalService
     (thiết kế web AI Sông Công) và InternetCafe (phòng máy FrogGaming).
  4. alt cho ảnh thiếu alt, loading="lazy" cho ảnh/iframe dưới màn hình đầu, defer cho thư viện icon.
  5. Khối liên kết chân trang (footer navigation) nối tất cả chuyên mục.
  6. robots.txt và sitemap.xml mới.
Chạy lại nhiều lần vẫn an toàn: các khối thêm vào có dấu <!-- fv-seo-... --> và được thay chứ không nhân đôi.
"""
import ftplib, getpass, html as H, io, json, os, re, sys, urllib.request

HOST = "ftp.frogvu.com"
SITE = "https://frogvu.com"
TODAY = "2026-12-13"
BK = ".backup-2026-12-13-seo"
BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "ket-qua")

META = {
    '/': (
        'FrogVu - Công cụ Trading XAUUSD & Crypto, Thiết kế Web AI & Game',
        'FrogVu (Phùng Văn Vũ): công cụ Trading XAUUSD & Crypto miễn phí, thiết kế web AI tại Sông Công, Thái Nguyên, game Chùa Ếch và cổng FrogGaming.'),
    '/thiet-ke-web/': (
        'Thiết kế web AI trọn gói Sông Công, Thái Nguyên | FrogVu',
        'Thiết kế website AI trọn gói cho cửa hàng, doanh nghiệp ở Sông Công, Thái Nguyên: chuẩn SEO, nút Zalo, Google Maps, video AI. Xem thử trước khi trả.'),
    '/gioi-thieu/': (
        'Giới thiệu FrogVu: Trading, thiết kế web AI và game Việt',
        'FrogVu (Phùng Văn Vũ, @tradecungfrogvu) ở Sông Công, Thái Nguyên: công cụ Trading XAUUSD & Crypto, thiết kế web AI, video AI và game cộng đồng.'),
    '/lien-he/': (
        'Liên hệ FrogVu: thiết kế web AI, video AI, hợp tác Zalo',
        'Liên hệ FrogVu qua Zalo 0968130650, Telegram, Messenger, YouTube, TikTok để đặt thiết kế website AI, làm video AI hoặc hợp tác quảng cáo tại Thái Nguyên.'),
    '/chinh-sach-bao-mat/': (
        'Chính sách bảo mật frogvu.com: cookie, dữ liệu, quảng cáo',
        'Chính sách bảo mật của frogvu.com: dữ liệu được thu thập, cách dùng cookie, quảng cáo Google AdSense, công cụ chạy trên trình duyệt và quyền của bạn.'),
    '/dieu-khoan-su-dung/': (
        'Điều khoản sử dụng frogvu.com: công cụ, nội dung, rủi ro',
        'Điều khoản sử dụng frogvu.com: quyền và trách nhiệm khi dùng công cụ Trading, nội dung Crypto, dịch vụ thiết kế web và giới hạn trách nhiệm về rủi ro.'),
    '/huong-dan/': (
        'Hướng dẫn chủ cửa hàng: làm web, Google Maps, mã QR | FrogVu',
        'Hướng dẫn miễn phí cho chủ cửa hàng: giá thiết kế website 2026, đưa cửa hàng lên Google Maps, tạo mã QR Zalo và Wi-Fi. Viết dễ hiểu, làm theo từng bước.'),
    '/huong-dan/gia-thiet-ke-website/': (
        'Giá thiết kế website 2026 bao nhiêu? Chi phí thật | FrogVu',
        'Giá thiết kế website 2026 cho cửa hàng nhỏ: tên miền, hosting, giao diện, chuẩn SEO, chi phí phải trả hằng năm. So sánh các gói và mẹo tránh phát sinh.'),
    '/huong-dan/dua-cua-hang-len-google-maps/': (
        'Cách đưa cửa hàng lên Google Maps miễn phí 2026 | FrogVu',
        'Cách đưa cửa hàng lên Google Maps miễn phí năm 2026: tạo hồ sơ doanh nghiệp, xác minh, thêm ảnh, giờ mở cửa và cách lấy nhiều đánh giá thật từ khách.'),
    '/huong-dan/tao-ma-qr-cho-cua-hang/': (
        'Cách tạo mã QR cho cửa hàng: Zalo, website, Wi-Fi | FrogVu',
        'Cách tạo mã QR cho cửa hàng miễn phí: QR Zalo, QR website, QR Wi-Fi, QR gọi điện. Kích thước in chuẩn, cách đặt trên bàn, biển hiệu và cách kiểm tra.'),
    '/tao-ma-qr/': (
        'Tạo mã QR miễn phí: Website, Zalo, Wi-Fi, tải PNG | FrogVu',
        'Công cụ tạo mã QR miễn phí, không quảng cáo: QR website, Zalo, Wi-Fi, gọi điện, tin nhắn. Tải ảnh PNG sắc nét để in, chạy ngay trên trình duyệt.'),
    '/exness/': (
        'Mở tài khoản Exness: đăng ký, xác minh, quản lý rủi ro',
        'Hướng dẫn mở tài khoản Exness từng bước: đăng ký, xác minh, nạp rút, chọn loại tài khoản và quản lý rủi ro. Giao dịch đòn bẩy có thể mất toàn bộ vốn.'),
    '/cong-cu-ai/': (
        'Công cụ AI cho chủ cửa hàng: câu lệnh ChatGPT, video AI',
        'Công cụ AI cho chủ cửa hàng: bộ câu lệnh ChatGPT viết bài bán hàng, làm video AI, trợ lý AI trả lời khách. Dùng ngay, miễn phí, có ví dụ cụ thể từng bước.'),
    '/kien-thuc-bao-mat/': (
        'Kiến thức bảo mật Crypto: SHA-256, lượng tử, mã hóa web',
        'Kiến thức bảo mật Crypto giải thích bằng tiếng Việt: SHA-256 trong Bitcoin, máy tính lượng tử có phá được ví không, cách bật mã hóa kháng lượng tử cho web.'),
    '/kien-thuc-bao-mat/sha-256-bitcoin-bao-mat-web.html': (
        'SHA-256 là gì? Vai trò trong Bitcoin và bảo mật web',
        'SHA-256 là gì? Giải thích dễ hiểu hàm băm SHA-256, cách Bitcoin dùng nó để đào và bảo vệ giao dịch, vai trò trong HTTPS, mật khẩu và bảo mật website.'),
    '/kien-thuc-bao-mat/may-tinh-luong-tu-co-pha-duoc-vi-bitcoin.html': (
        'Máy tính lượng tử có phá được ví Bitcoin không? 2026',
        'Máy tính lượng tử có phá được ví Bitcoin không? Sự thật 2026 về thuật toán Shor, Grover, loại địa chỉ dễ bị lộ và cách giữ coin an toàn trước lượng tử.'),
    '/kien-thuc-bao-mat/ma-hoa-khang-luong-tu-cho-website.html': (
        'Cách bật mã hóa kháng lượng tử cho website (X25519MLKEM768)',
        'Cách bật mã hóa kháng lượng tử X25519MLKEM768 cho website: Cloudflare, Nginx, trình duyệt hỗ trợ, cách kiểm tra kết nối và những gì cần biết trước khi bật.'),
    '/cong-cu-hash/': (
        'Công cụ hash SHA-256, SHA-3, HMAC online miễn phí | FrogVu',
        'Công cụ tạo mã hash SHA-256, SHA-3, HMAC-SHA256 online miễn phí, chạy ngay trên trình duyệt, không gửi dữ liệu lên máy chủ. Kèm kiểm tra độ mạnh mật khẩu.'),
    '/nghe-nhac/': (
        'FrogVu SoundVault: nghe nhạc V-Pop, Vinahouse, EDM online',
        'FrogVu SoundVault: nghe nhạc V-Pop, Vinahouse, EDM online miễn phí, playlist theo thể loại, kho nhạc cá nhân và trình phát gọn đẹp trên điện thoại.'),
    '/vinfast-song-cong/': (
        'VinFast Sông Công Thái Nguyên: giá xe điện, ưu đãi, trả góp',
        'VinFast Sông Công, Thái Nguyên: bảng giá xe điện VF 3, VF 5, VF 6, VF 7, VF 8, ưu đãi tháng 12, trả góp, lái thử. Mẫu web demo do FrogVu thiết kế bằng AI.'),
    '/mercedes/': (
        'Giá xe Mercedes-Benz 2026: lăn bánh, trả góp | Tư vấn FrogVu',
        'Bảng giá xe Mercedes-Benz 2026: C-Class, E-Class, S-Class, GLC, GLE, chi phí lăn bánh và trả góp. Mẫu website tư vấn ô tô do FrogVu thiết kế bằng AI.'),
    '/hai-san-song-cong/': (
        'Nhà hàng hải sản Sông Công: hải sản tươi, đặt bàn, đặt tiệc',
        'Nhà hàng hải sản tươi tại Sông Công, Thái Nguyên: thực đơn, giá, đặt bàn và đặt tiệc qua Zalo. Mẫu website nhà hàng chuẩn SEO do FrogVu thiết kế bằng AI.'),
    '/cokhisongcong/': (
        'Cơ Khí Sông Công: chế tạo máy thổi khí Lobe, gia công cơ khí',
        'Công ty Cơ Khí Sông Công, Thái Nguyên: chế tạo máy thổi khí Lobe Blower, gia công cơ khí chính xác theo bản vẽ. Mẫu website doanh nghiệp do FrogVu làm.'),
    '/tra-thai-nguyen/': (
        'Chè Thái Nguyên đặc sản: trà móc câu, trà búp, hộp quà biếu',
        'Chè Thái Nguyên đặc sản: trà móc câu, trà búp, hộp quà biếu, giá theo cân, giao tận nơi. Mẫu website bán đặc sản chuẩn SEO do FrogVu thiết kế bằng AI.'),
    '/tram-bieu-do/': (
        'Trạm biểu đồ XAU/USD trực tiếp: công cụ Trading vàng FrogVu',
        'Trạm biểu đồ XAUUSD trực tiếp: biểu đồ TradingView, tóm tắt tin Mỹ, bảng tự đánh giá xu hướng, công cụ tính lot. Công cụ học Trading, không phải tín hiệu.'),
    '/thai-nguyen-ve-dem/': (
        'Thái Nguyên về đêm: tính cước Xanh SM, quán ăn đêm ngon',
        'Thái Nguyên về đêm: tính cước Xanh SM, danh sách quán ăn đêm ngon ở TP Thái Nguyên và Sông Công, chỗ đi chơi buổi tối, mẹo đi lại an toàn khi về khuya.'),
    '/hen-ho-thai-nguyen/': (
        'Hẹn hò Thái Nguyên: gặp mặt an toàn tại điểm hẹn công khai',
        'Hẹn hò Thái Nguyên an toàn: gợi ý quán cà phê, điểm hẹn công khai ở TP Thái Nguyên, Sông Công, mẹo gặp mặt lần đầu và cách tránh lừa đảo khi quen qua mạng.'),
    '/quan-net/': (
        'Quán Net FrogGaming Sông Công: cổng thưởng, Aim Trainer',
        'Cổng thưởng phòng máy FrogGaming Sông Công: game Vua Lướt Sóng Vàng, Aim Trainer luyện phản xạ, giá vàng, XSMB, tích điểm đổi giờ chơi và nước ngọt.'),
    '/chua-ech/': (
        'Chùa Ếch: game gõ mõ online tích công đức miễn phí | FrogVu',
        'Chùa Ếch: game gõ mõ online miễn phí trên điện thoại và Telegram, tích công đức, thắp hương, thả đèn, lắc quẻ, xếp hạng. Điểm chỉ để chơi, không đổi tiền.'),
    '/chua-ech/bai-viet/': (
        'Bài viết Chùa Ếch: gõ mõ online, lịch Rằm, thư giãn | FrogVu',
        'Tổng hợp bài viết Chùa Ếch: cách gõ mõ online, chơi trên Telegram, hướng dẫn nhiệm vụ, lịch Rằm Mùng Một và bài tập gõ mõ thư giãn, chánh niệm tại nhà.'),
    '/chua-ech/go-mo-online/': (
        'Gõ mõ online miễn phí trên điện thoại, tích công đức',
        'Gõ mõ online miễn phí ngay trên điện thoại, không cần cài app: tiếng mõ thật, đếm công đức, chuỗi ngày, nhạc thiền. Cách chơi Chùa Ếch nhanh trong 1 phút.'),
    '/chua-ech/choi-tren-telegram/': (
        'Chơi Chùa Ếch trên Telegram: mở bot @ChuaEchFrogBot',
        'Cách chơi Chùa Ếch trên Telegram: mở bot @ChuaEchFrogBot, bấm Gõ Mõ, đăng nhập tự động, giữ điểm giữa điện thoại và máy tính, mời bạn cùng tích công đức.'),
    '/chua-ech/huong-dan-choi/': (
        'Hướng dẫn chơi Chùa Ếch A–Z: nhiệm vụ, quẻ, Bảng Vàng',
        'Hướng dẫn chơi Chùa Ếch từ A đến Z: gõ mõ, nhiệm vụ hằng ngày, lắc quẻ, thắp hương, tưới cây bồ đề, Hồ Sen và mẹo lên Bảng Vàng nhanh mà không tốn tiền.'),
    '/chua-ech/lich-ram-mung-mot/': (
        'Lịch Rằm, Mùng Một 2027 (Đinh Mùi) và lưu ý khi đi chùa',
        'Lịch Rằm và Mùng Một năm 2027 (Đinh Mùi) theo âm lịch Việt Nam, kèm ngày dương tương ứng, lưu ý khi đi chùa lễ Phật và gợi ý gõ mõ online tại nhà.'),
    '/chua-ech/go-mo-thu-gian/': (
        'Gõ mõ thư giãn 5 phút: bài tập chánh niệm tại nhà | FrogVu',
        'Gõ mõ thư giãn 5 phút mỗi ngày: bài tập chánh niệm đơn giản tại nhà, cách thở theo nhịp mõ, nhạc thiền đi kèm, giúp giảm căng thẳng sau giờ làm việc.'),
}

# Độ ưu tiên trong sitemap.xml (giữ như sitemap cũ, chỉnh nhẹ cho các trang chính)
PRIORITY = {
    "/": "1.0", "/thiet-ke-web/": "0.9", "/tram-bieu-do/": "0.8", "/chua-ech/": "0.8", "/quan-net/": "0.7",
    "/gioi-thieu/": "0.5", "/lien-he/": "0.5", "/chinh-sach-bao-mat/": "0.3", "/dieu-khoan-su-dung/": "0.3",
    "/huong-dan/": "0.7", "/huong-dan/gia-thiet-ke-website/": "0.8", "/huong-dan/dua-cua-hang-len-google-maps/": "0.8",
    "/huong-dan/tao-ma-qr-cho-cua-hang/": "0.7", "/tao-ma-qr/": "0.8", "/exness/": "0.7", "/cong-cu-ai/": "0.8",
    "/kien-thuc-bao-mat/": "0.8", "/cong-cu-hash/": "0.7", "/nghe-nhac/": "0.6",
    "/vinfast-song-cong/": "0.7", "/mercedes/": "0.6", "/hai-san-song-cong/": "0.6", "/cokhisongcong/": "0.6",
    "/tra-thai-nguyen/": "0.6", "/thai-nguyen-ve-dem/": "0.6", "/hen-ho-thai-nguyen/": "0.4",
}

# Trang không gắn khối chân trang: /nghe-nhac/ đang được nhúng trong khung (iframe) ở trang chủ,
# /chua-ech/ là game toàn màn hình (đã có khối "Bài viết" riêng).
NO_FOOTER = {"/nghe-nhac/", "/chua-ech/"}

# Ảnh không được lazy (nằm ở màn hình đầu tiên): ảnh đại diện, ảnh hero, logo
EAGER = re.compile(r"photo_2026-08-01_13-28-01|frogvu-avatar|hero|logo", re.I)

# Sửa alt kém chất lượng đang có
ALT_FIX = {
    "/tra-thai-nguyen/": {"hero": "Chè Thái Nguyên móc câu pha nước xanh"},
}

SAME_AS = [
    "https://www.youtube.com/@tradecungfrogvu",
    "https://www.youtube.com/@Frogvu",
    "https://www.tiktok.com/@frogvufx",
    "https://x.com/Frogvux",
    "https://t.me/Forexfactoryvietnam",
    "https://t.me/FrogVuAI",
    "https://github.com/ForexfactoryVietnam",
    "https://www.facebook.com/JRFrogVu",
    "https://www.binance.com/en/square/profile/Jrfrogvutrader",
]
AREA = [
    {"@type": "City", "name": "Sông Công", "containedInPlace": {"@type": "AdministrativeArea", "name": "Thái Nguyên"}},
    {"@type": "AdministrativeArea", "name": "Thái Nguyên"},
]
ADDRESS = {"@type": "PostalAddress", "addressLocality": "Sông Công", "addressRegion": "Thái Nguyên", "addressCountry": "VN"}
LOGO = SITE + "/wp-content/uploads/2026/11/photo_2026-08-01_13-28-01.jpg"


def ld_graph(url):
    org = {
        "@type": "Organization", "@id": SITE + "/#organization", "name": "FrogVu",
        "alternateName": ["Frogvu", "frogvu.com", "@tradecungfrogvu"],
        "url": SITE + "/", "logo": {"@type": "ImageObject", "url": LOGO},
        "description": "FrogVu - Công cụ Trading XAUUSD & Crypto, Thiết kế Web AI & Game, Sông Công, Thái Nguyên.",
        "address": ADDRESS, "areaServed": "VN",
        "contactPoint": {"@type": "ContactPoint", "telephone": "+84968130650", "contactType": "customer service",
                         "areaServed": "VN", "availableLanguage": ["vi"]},
        "sameAs": SAME_AS,
    }
    site = {
        "@type": "WebSite", "@id": SITE + "/#website", "url": SITE + "/", "name": "FrogVu",
        "alternateName": "FrogVu - Công cụ Trading XAUUSD & Crypto, Thiết kế Web AI & Game",
        "inLanguage": "vi-VN", "publisher": {"@id": SITE + "/#organization"},
    }
    graph = [org, site]
    if url in ("/", "/thiet-ke-web/", "/gioi-thieu/", "/lien-he/"):
        graph.append({
            "@type": "ProfessionalService", "@id": SITE + "/thiet-ke-web/#dich-vu",
            "name": "FrogVu - Thiết kế Web AI Sông Công, Thái Nguyên",
            "description": "Thiết kế website AI trọn gói cho cửa hàng và doanh nghiệp: chuẩn SEO, Google Maps, nút Zalo, video AI.",
            "url": SITE + "/thiet-ke-web/", "image": LOGO, "telephone": "+84968130650",
            "priceRange": "4.900.000 ₫ - 15.900.000 ₫", "address": ADDRESS, "areaServed": AREA,
            "serviceType": ["Thiết kế website", "Thiết kế web AI", "SEO", "Video AI"],
            "parentOrganization": {"@id": SITE + "/#organization"},
        })
    if url in ("/", "/quan-net/"):
        graph.append({
            "@type": "InternetCafe", "@id": SITE + "/quan-net/#froggaming",
            "name": "Phòng máy FrogGaming Sông Công",
            "description": "Phòng máy game FrogGaming tại Sông Công, Thái Nguyên: cổng thưởng, Aim Trainer, tích điểm đổi giờ chơi.",
            "url": SITE + "/quan-net/", "image": LOGO, "telephone": "+84968130650",
            "address": ADDRESS, "areaServed": AREA,
            "parentOrganization": {"@id": SITE + "/#organization"},
        })
    data = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=1)
    return '<!-- fv-seo-ld --><script type="application/ld+json">\n' + data + '\n</script><!-- /fv-seo-ld -->'


FOOTNAV = """<!-- fv-seo-footnav -->
<style>
.fvfn{background:#06120e;color:#cfe9dc;border-top:1px solid #1d3b2f;padding:28px 16px 18px;font:14px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;clear:both;position:relative;z-index:1}
.fvfn *{box-sizing:border-box}
.fvfn .fvfn-w{max-width:1120px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:18px 24px}
.fvfn .fvfn-h{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#f5c451;margin:0 0 8px;font-weight:700;line-height:1.4}
.fvfn ul{list-style:none;margin:0;padding:0}
.fvfn li{margin:0 0 4px}
.fvfn a{color:#cfe9dc;text-decoration:none}
.fvfn a:hover{color:#f5c451;text-decoration:underline}
.fvfn .fvfn-b{max-width:1120px;margin:18px auto 0;padding-top:12px;border-top:1px solid #1d3b2f;font-size:12.5px;color:#8fb5a3}
</style>
<nav class="fvfn" aria-label="Sơ đồ trang FrogVu">
<div class="fvfn-w">
<div><p class="fvfn-h">Công cụ Trading</p><ul>
<li><a href="/tram-bieu-do/">Trạm biểu đồ XAU/USD</a></li>
<li><a href="/exness/">Mở tài khoản Exness</a></li>
<li><a href="/kien-thuc-bao-mat/">Kiến thức bảo mật Crypto</a></li>
<li><a href="/cong-cu-hash/">Công cụ hash SHA-256</a></li>
</ul></div>
<div><p class="fvfn-h">Thiết kế Web AI</p><ul>
<li><a href="/thiet-ke-web/">Thiết kế web AI Sông Công</a></li>
<li><a href="/huong-dan/gia-thiet-ke-website/">Giá thiết kế website</a></li>
<li><a href="/cong-cu-ai/">Công cụ AI cho cửa hàng</a></li>
<li><a href="/tao-ma-qr/">Tạo mã QR miễn phí</a></li>
<li><a href="/huong-dan/">Hướng dẫn chủ cửa hàng</a></li>
</ul></div>
<div><p class="fvfn-h">Mẫu web đã làm</p><ul>
<li><a href="/cokhisongcong/">Cơ Khí Sông Công</a></li>
<li><a href="/vinfast-song-cong/">VinFast Sông Công</a></li>
<li><a href="/mercedes/">Mercedes-Benz</a></li>
<li><a href="/hai-san-song-cong/">Hải sản Sông Công</a></li>
<li><a href="/tra-thai-nguyen/">Chè Thái Nguyên</a></li>
</ul></div>
<div><p class="fvfn-h">Game &amp; Giải trí</p><ul>
<li><a href="/chua-ech/">Game Chùa Ếch Online</a></li>
<li><a href="/chua-ech/bai-viet/">Bài viết Chùa Ếch</a></li>
<li><a href="/quan-net/">Quán Net FrogGaming</a></li>
<li><a href="/nghe-nhac/">Nghe nhạc SoundVault</a></li>
<li><a href="/thai-nguyen-ve-dem/">Thái Nguyên về đêm</a></li>
</ul></div>
<div><p class="fvfn-h">FrogVu</p><ul>
<li><a href="/">Trang chủ</a></li>
<li><a href="/gioi-thieu/">Giới thiệu</a></li>
<li><a href="/lien-he/">Liên hệ</a></li>
<li><a href="/chinh-sach-bao-mat/">Chính sách bảo mật</a></li>
<li><a href="/dieu-khoan-su-dung/">Điều khoản sử dụng</a></li>
</ul></div>
</div>
<div class="fvfn-b">© 2026 FrogVu · Sông Công, Thái Nguyên ·
<a href="https://www.youtube.com/@tradecungfrogvu" rel="noopener" target="_blank">YouTube</a> ·
<a href="https://www.tiktok.com/@frogvufx" rel="noopener" target="_blank">TikTok</a> ·
<a href="https://x.com/Frogvux" rel="noopener" target="_blank">X</a> ·
<a href="https://t.me/Forexfactoryvietnam" rel="noopener" target="_blank">Telegram</a> ·
<a href="https://github.com/ForexfactoryVietnam" rel="noopener" target="_blank">GitHub</a></div>
</nav>
<!-- /fv-seo-footnav -->"""

# Gắn data-nosnippet cho popup do JavaScript tạo ra sau khi trang tải (Google có chạy JS khi đọc trang)
TAIL = """<!-- fv-seo-tail --><script>
(function(){var S='[id*="cookie" i],[class*="cookie" i],[id*="consent" i],[class*="consent" i],[id*="popup" i],[id*="modal" i],[class~="modal"],[id*="toast" i],[id*="welcome" i],[role="dialog"],[aria-modal="true"],dialog,.fc-consent-root,#fvMindful,#fvDemon,#fvRain';
function t(e){if(!e.hasAttribute('data-nosnippet'))e.setAttribute('data-nosnippet','');}
function m(r){try{if(r.matches&&r.matches(S))t(r);if(r.querySelectorAll)r.querySelectorAll(S).forEach(t);}catch(x){}}
m(document.documentElement);
try{new MutationObserver(function(l){l.forEach(function(x){x.addedNodes.forEach(function(n){if(n.nodeType===1)m(n);});});}).observe(document.documentElement,{childList:true,subtree:true});}catch(x){}
document.addEventListener('DOMContentLoaded',function(){if(window.lucide&&lucide.createIcons)lucide.createIcons();});
})();
</script><!-- /fv-seo-tail -->"""

NOSNIP_ID = re.compile(r"cookie|consent|gdpr|modal|popup|toast|dialog|welcome", re.I)
NOSNIP_CLASS = re.compile(r"^(modal|modal-box|modal-card|cookie\S*|consent\S*|popup\S*|toast\S*)$", re.I)
DEFER_SRC = re.compile(r"unpkg\.com/lucide", re.I)


def esc(s):
    return H.escape(s, quote=True)


def attr(tag, name):
    m = re.search(r'\b' + name + r'\s*=\s*("([^"]*)"|\'([^\']*)\')', tag, re.I)
    if not m:
        return None
    return m.group(2) if m.group(2) is not None else m.group(3)


def add_attr(tag, text):
    # chèn thuộc tính ngay sau tên thẻ: <img ...> -> <img text ...>
    return re.sub(r"^<(\w+)", lambda m: "<" + m.group(1) + " " + text, tag, count=1)


def strip_block(html, name):
    return re.sub(r"\s*<!-- " + name + r" -->.*?<!-- /" + name + r" -->", "", html, flags=re.S)


def set_meta(head, notes, kind, key, value):
    """kind = name|property. Thay thẻ meta có sẵn hoặc trả None nếu không có."""
    pat = re.compile(r"<meta\b[^>]*\b" + kind + r"\s*=\s*[\"']" + re.escape(key) + r"[\"'][^>]*>", re.I)
    new = '<meta ' + kind + '="' + key + '" content="' + esc(value) + '">'
    if pat.search(head):
        head = pat.sub(lambda m: new, head, count=1)
        # xóa thẻ trùng (nếu trang có 2 thẻ description)
        first = head.find(new) + len(new)
        head = head[:first] + pat.sub("", head[first:])
        return head, True
    return head, False


def transform(url, html):
    notes = []
    title, desc = META[url]
    canon = SITE + url
    hi = html.lower().find("</head>")
    if hi < 0:
        return html, ["KHÔNG thấy </head>, bỏ qua"]
    head, body = html[:hi], html[hi:]
    head = strip_block(head, "fv-seo-ld")

    # 1. title + description + og/twitter + canonical
    if re.search(r"<title\b[^>]*>.*?</title>", head, re.S | re.I):
        head = re.sub(r"<title\b[^>]*>.*?</title>", lambda m: "<title>" + H.escape(title, quote=False) + "</title>", head, count=1, flags=re.S | re.I)
    else:
        head = re.sub(r"(<meta\b[^>]*charset[^>]*>)", lambda m: m.group(1) + "\n<title>" + H.escape(title, quote=False) + "</title>", head, count=1, flags=re.I)
    notes.append("title (%d ký tự)" % len(title))
    head, ok = set_meta(head, notes, "name", "description", desc)
    if not ok:
        head = re.sub(r"(</title>)", lambda m: m.group(1) + '\n<meta name="description" content="' + esc(desc) + '">', head, count=1, flags=re.I)
    notes.append("description (%d ký tự)" % len(desc))
    head, has_og = set_meta(head, notes, "property", "og:title", title)
    head, _ = set_meta(head, notes, "property", "og:description", desc)
    head, _ = set_meta(head, notes, "name", "twitter:title", title)
    head, _ = set_meta(head, notes, "name", "twitter:description", desc)
    extra = []
    if not re.search(r"<link\b[^>]*rel\s*=\s*[\"']canonical[\"']", head, re.I):
        extra.append('<link rel="canonical" href="' + canon + '">')
        notes.append("thêm canonical")
    if not has_og:
        extra += ['<meta property="og:type" content="website">', '<meta property="og:site_name" content="FrogVu">',
                  '<meta property="og:locale" content="vi_VN">', '<meta property="og:url" content="' + canon + '">',
                  '<meta property="og:title" content="' + esc(title) + '">',
                  '<meta property="og:description" content="' + esc(desc) + '">']
        notes.append("thêm thẻ og:")
    if extra:
        head = re.sub(r"(<meta\s+name=\"description\"[^>]*>)", lambda m: m.group(1) + "\n" + "\n".join(extra), head, count=1)

    # 3. JSON-LD bổ sung
    head = head.rstrip() + "\n" + ld_graph(url) + "\n"
    notes.append("JSON-LD Organization/WebSite" + (" + ProfessionalService" if url in ("/", "/thiet-ke-web/", "/gioi-thieu/", "/lien-he/") else "") + (" + InternetCafe" if url in ("/", "/quan-net/") else ""))

    # 4a. defer cho thư viện icon (lucide) trong <head>
    def defer_fix(m):
        tag = m.group(0)
        src = attr(tag, "src") or ""
        if DEFER_SRC.search(src) and not re.search(r"\b(defer|async)\b", tag, re.I):
            notes.append("defer " + src.split("/")[2])
            return add_attr(tag, "defer")
        return tag
    head = re.sub(r"<script\b[^>]*\bsrc\s*=[^>]*>", defer_fix, head, flags=re.I)

    html = head + body
    html = strip_block(html, "fv-seo-footnav")
    html = strip_block(html, "fv-seo-tail")

    # Các phần ngoài <script>/<style> mới được sửa thẻ (tránh làm hỏng chuỗi HTML trong JavaScript)
    parts = re.split(r"(<script\b.*?</script\s*>|<style\b.*?</style\s*>|<\?(?:php|=).*?(?:\?>|\Z))", html, flags=re.S | re.I)
    counters = {"img": 0, "alt": 0, "lazy": 0, "iframe": 0, "nosnip": 0}

    def img_fix(m):
        tag = m.group(0)
        idx = counters["img"]
        counters["img"] += 1
        alt = attr(tag, "alt")
        fix = ALT_FIX.get(url, {})
        if alt is not None and alt.strip() in fix:
            tag = re.sub(r'\balt\s*=\s*("[^"]*"|\'[^\']*\')', lambda _m: 'alt="' + esc(fix[alt.strip()]) + '"', tag, count=1)
            counters["alt"] += 1
        elif alt is None or not alt.strip():
            label = title.split(":")[0].split("|")[0].split(" - ")[0].strip()
            new_alt = "Ảnh minh họa " + label
            if alt is None:
                tag = add_attr(tag, 'alt="' + esc(new_alt) + '"')
            else:
                tag = re.sub(r'\balt\s*=\s*("[^"]*"|\'[^\']*\')', lambda _m: 'alt="' + esc(new_alt) + '"', tag, count=1)
            counters["alt"] += 1
        src = attr(tag, "src") or ""
        if (idx > 0 and not re.search(r"\bloading\s*=", tag, re.I) and not re.search(r"fetchpriority", tag, re.I)
                and not EAGER.search(src) and not EAGER.search(attr(tag, "class") or "")):
            tag = add_attr(tag, 'loading="lazy" decoding="async"')
            counters["lazy"] += 1
        return tag

    def iframe_fix(m):
        tag = m.group(0)
        if not re.search(r"\bloading\s*=", tag, re.I):
            counters["iframe"] += 1
            return add_attr(tag, 'loading="lazy"')
        return tag

    def nosnip_fix(m):
        tag = m.group(0)
        if "data-nosnippet" in tag:
            return tag
        i = attr(tag, "id") or ""
        cls = (attr(tag, "class") or "").split()
        role = (attr(tag, "role") or "").lower()
        if (i and NOSNIP_ID.search(i)) or any(NOSNIP_CLASS.match(c) for c in cls) or role in ("dialog", "alertdialog") or tag.lower().startswith("<dialog"):
            counters["nosnip"] += 1
            return add_attr(tag, "data-nosnippet")
        return tag

    for k in range(0, len(parts), 2):
        p = parts[k]
        p = re.sub(r"<img\b[^>]*>", img_fix, p, flags=re.I)
        p = re.sub(r"<iframe\b[^>]*>", iframe_fix, p, flags=re.I)
        p = re.sub(r"<(?:div|section|aside|dialog)\b[^>]*>", nosnip_fix, p, flags=re.I)
        parts[k] = p
    html = "".join(parts)
    if counters["alt"]:
        notes.append("alt cho %d ảnh" % counters["alt"])
    if counters["lazy"]:
        notes.append("lazy cho %d ảnh" % counters["lazy"])
    if counters["iframe"]:
        notes.append("lazy cho %d iframe" % counters["iframe"])
    if counters["nosnip"]:
        notes.append("data-nosnippet cho %d popup/modal" % counters["nosnip"])

    # 2. H1 chứa từ khóa trọng tâm
    if url == "/":
        html, n = re.subn(r"(<h1\b[^>]*>)\s*Phùng Văn Vũ\s*(</h1>)",
                          r'\1Phùng Văn Vũ <span class="block text-sm font-semibold text-emerald-300">FrogVu - Công cụ Trading XAUUSD &amp; Crypto, Thiết kế Web AI &amp; Game</span>\2',
                          html, count=1)
        if n:
            notes.append("H1 thêm từ khóa")
    if url == "/quan-net/":
        html, n = re.subn(r"(<h1\b[^>]*>)\s*VUA LƯỚT SÓNG VÀNG\s*(</h1>)",
                          r'\1VUA LƯỚT SÓNG VÀNG <span class="block text-xs font-semibold text-amber-300">Cổng thưởng Quán Net FrogGaming Sông Công</span>\2',
                          html, count=1)
        if n:
            notes.append("H1 thêm từ khóa FrogGaming")
    h1 = len(re.findall(r"<h1\b", "".join(re.split(r"<script\b.*?</script\s*>", html, flags=re.S | re.I)), re.I))
    if h1 != 1:
        notes.append("CHÚ Ý: trang có %d thẻ <h1>" % h1)

    # 5. chân trang + script data-nosnippet cho popup JS
    bi = html.lower().rfind("</body>")
    if bi < 0:
        notes.append("KHÔNG thấy </body>, bỏ qua chân trang")
        return html, notes
    add = ""
    if url not in NO_FOOTER:
        add += FOOTNAV + "\n"
        notes.append("khối liên kết chân trang")
    add += TAIL + "\n"
    html = html[:bi].rstrip() + "\n" + add + html[bi:]
    return html, notes


ROBOTS = """# robots.txt cho frogvu.com - cập nhật 13/12/2026
# Mở toàn bộ nội dung công khai cho Google, Bing, Cốc Cốc và trợ lý AI; chặn thư mục hệ thống, trang tìm kiếm và file sao lưu.
User-agent: *
User-agent: Googlebot
User-agent: Googlebot-Image
User-agent: Google-Extended
User-agent: Bingbot
User-agent: CoccocBot
User-agent: DuckDuckBot
User-agent: Applebot
User-agent: Applebot-Extended
User-agent: OAI-SearchBot
User-agent: GPTBot
User-agent: ChatGPT-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: Claude-User
Allow: /
Allow: /wp-admin/admin-ajax.php
Allow: /wp-content/uploads/
Disallow: /wp-admin/
Disallow: /wp-login.php
Disallow: /wp-includes/
Disallow: /xmlrpc.php
Disallow: /wp-json/
Disallow: /cgi-bin/
Disallow: /wp-content/upgrade/
Disallow: /wp-content/cache/
Disallow: /wp-content/plugins/*/readme.txt
Disallow: /feed/
Disallow: /*/feed/
Disallow: /trackback/
Disallow: /*?s=
Disallow: /*&s=
Disallow: /search/
Disallow: /*?fv_cu=
Disallow: /*?rest_route=
Disallow: /*.backup-
Disallow: /*.backup.
Disallow: /chua-ech/api.php

Sitemap: https://frogvu.com/sitemap.xml
"""


def sitemap():
    rows = []
    for u in META:
        rows.append("  <url><loc>%s%s</loc><lastmod>%s</lastmod><priority>%s</priority></url>"
                    % (SITE, u, TODAY, PRIORITY.get(u, "0.7" if u.startswith("/kien-thuc-bao-mat/") or u.startswith("/chua-ech/") else "0.6")))
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + "\n".join(rows) + "\n</urlset>\n")


def candidates(url):
    if url == "/":
        return ["index.php", "index.html"]
    if url.endswith(".html"):
        return [url.lstrip("/")]
    return [url.lstrip("/") + "index.html", url.lstrip("/") + "index.php"]


def backup_name(rel):
    folder, name = os.path.split(rel)
    stem, ext = os.path.splitext(name)
    return os.path.join(folder, stem + BK + ext).replace("\\", "/")


def save_local(sub, rel, data):
    p = os.path.join(OUT, sub, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "wb") as f:
        f.write(data)


# ---------------- FTP ----------------
def connect():
    user = input("Tên đăng nhập FTP (cPanel): ").strip()
    pwd = getpass.getpass("Mật khẩu FTP (gõ sẽ không hiện): ")
    try:
        ftp = ftplib.FTP_TLS(HOST, timeout=40)
        ftp.login(user, pwd)
        ftp.prot_p()
    except Exception:
        ftp = ftplib.FTP(HOST, timeout=40)
        ftp.login(user, pwd)
    ftp.encoding = "utf-8"
    root = "/public_html" if "public_html" in [os.path.basename(x) for x in ftp.nlst("/")] else ""
    return ftp, root


def get(ftp, path):
    buf = io.BytesIO()
    try:
        ftp.retrbinary("RETR " + path, buf.write)
    except ftplib.error_perm:
        return None
    return buf.getvalue()


def put(ftp, path, data):
    ftp.storbinary("STOR " + path, io.BytesIO(data))


def plan(read):
    """read(rel) -> bytes|None. Trả về danh sách (rel, cũ, mới, ghi chú)."""
    jobs = []
    for url in META:
        rel = None
        old = None
        for c in candidates(url):
            old = read(c)
            if old is not None:
                rel = c
                break
        if rel is None:
            print("  ! Không tìm thấy file cho", url, "- bỏ qua")
            continue
        try:
            text = old.decode("utf-8")
        except UnicodeDecodeError:
            print("  ! ", rel, "không phải UTF-8 - bỏ qua")
            continue
        new, notes = transform(url, text)
        jobs.append((rel, old, new.encode("utf-8"), notes))
    jobs.append(("robots.txt", read("robots.txt") or b"", ROBOTS.encode("utf-8"), ["robots.txt mới"]))
    jobs.append(("sitemap.xml", read("sitemap.xml") or b"", sitemap().encode("utf-8"), ["sitemap.xml %d URL" % len(META)]))
    return jobs


def report(jobs):
    print("\n===== KẾT QUẢ SỬA =====")
    for rel, old, new, notes in jobs:
        same = old == new
        print(("  = " if same else "  * ") + rel + (" (không đổi)" if same else ""))
        for n in notes:
            print("      - " + n)
        save_local("goc", rel, old)
        save_local("moi", rel, new)
    print("\nBản gốc: ket-qua/goc/   Bản đã sửa: ket-qua/moi/  (mở bằng Notepad++ hoặc VS Code để so sánh)")


def check_live():
    print("\n===== KIỂM TRA TRÊN WEB =====")
    for u in ["/", "/thiet-ke-web/", "/quan-net/", "/tram-bieu-do/", "/robots.txt", "/sitemap.xml"]:
        try:
            r = urllib.request.urlopen(urllib.request.Request(SITE + u + "?v=seo1312", headers={"User-Agent": "Mozilla/5.0"}), timeout=25)
            body = r.read().decode("utf-8", "ignore")
            t = re.search(r"<title>(.*?)</title>", body, re.S)
            print(" ", u, "->", r.status, (t.group(1)[:70] if t else ""), "| có fv-seo:", "fv-seo-ld" in body or u.endswith((".txt", ".xml")))
        except Exception as e:
            print(" ", u, "-> lỗi:", e)


def main():
    args = sys.argv[1:]
    if "--thu-muc" in args:
        src = args[args.index("--thu-muc") + 1].rstrip("/\\")
        dst = src + "_moi"
        def read(rel):
            p = os.path.join(src, rel)
            return open(p, "rb").read() if os.path.isfile(p) else None
        jobs = plan(read)
        report(jobs)
        for rel, old, new, notes in jobs:
            p = os.path.join(dst, rel)
            os.makedirs(os.path.dirname(p), exist_ok=True)
            open(p, "wb").write(new)
        print("\nĐã ghi bản sửa vào", dst, "- tải các file này lên public_html (ghi đè) bằng cPanel File Manager.")
        return

    ftp, root = connect()
    print("Đã kết nối. Thư mục web:", root or "/")

    if "--khoi-phuc" in args:
        n = 0
        for url in list(META) + ["/robots.txt", "/sitemap.xml"]:
            for c in ([url.lstrip("/")] if url.endswith((".txt", ".xml")) else candidates(url)):
                b = get(ftp, root + "/" + backup_name(c))
                if b is not None:
                    put(ftp, root + "/" + c, b)
                    print("  Đã khôi phục", c)
                    n += 1
                    break
        print("Xong, khôi phục %d file." % n)
        ftp.quit()
        return

    print("Đang tải các trang về để sửa...")
    jobs = plan(lambda rel: get(ftp, root + "/" + rel))
    report(jobs)
    changed = [j for j in jobs if j[1] != j[2]]
    if "--chi-xem" in args:
        print("\nChế độ chỉ xem: chưa đẩy gì lên hosting.")
        ftp.quit()
        return
    ans = input("\nĐẩy %d file đã sửa lên hosting? Gõ CO để đồng ý: " % len(changed)).strip().upper()
    if ans != "CO":
        print("Đã hủy, không đổi gì trên hosting.")
        ftp.quit()
        return
    for rel, old, new, notes in changed:
        bk = root + "/" + backup_name(rel)
        if old and get(ftp, bk) is None:
            put(ftp, bk, old)   # chỉ sao lưu lần đầu, để chạy lại vẫn giữ bản gốc thật
        put(ftp, root + "/" + rel, new)
        print("  Đã đẩy", rel)
    ftp.quit()
    check_live()
    print("\nViệc tiếp theo: xóa cache LiteSpeed (WP Admin -> LiteSpeed Cache -> Toolbox -> Purge All),"
          "\nrồi Google Search Console -> Sơ đồ trang web -> gửi lại https://frogvu.com/sitemap.xml")


if __name__ == "__main__":
    main()
