# Tạo trang chủ frogvu.com (public_html/index.php) kiểu hồ sơ GitHub / X / Binance Square.
# Chạy: python3 build_home.py out/index.php
import json, sys, os, html

SITE = "https://frogvu.com"
ZALO = "0968130650"
YT = "https://www.youtube.com/@Frogvu"
TT = "https://www.tiktok.com/@frogvufx"
TG = "https://t.me/Forexfactoryvietnam"
FB = "https://www.facebook.com/JRFrogVu"
GH = "https://github.com/ForexfactoryVietnam"
X = "https://x.com/FrogvuX"        # điền link X (Twitter) của anh, ví dụ "https://x.com/tenanh"; để trống thì ẩn
BINANCE = "https://www.binance.com/vi/square/profile/Jrfrogvutrader"  # điền link Binance Square, ví dụ "https://www.binance.com/vi/square/profile/tenanh"; để trống thì ẩn
EXNESS = "https://one.exnessonelink.com/a/uetastql"

SAME_AS = [u for u in (YT, TT, TG, FB, GH, X, BINANCE) if u]
ORG_ID, PERSON_ID = SITE + "/#organization", SITE + "/#frogvu"
LD = {"@context": "https://schema.org", "@graph": [
    {"@type": "Organization", "@id": ORG_ID, "name": "Frogvu", "alternateName": ["frogvu.com", "@tradecungfrogvu"], "url": SITE + "/",
     "sameAs": SAME_AS, "founder": {"@id": PERSON_ID},
     "areaServed": [{"@type": "City", "name": "Thái Nguyên"}, {"@type": "Country", "name": "Việt Nam"}],
     "contactPoint": {"@type": "ContactPoint", "contactType": "customer service", "telephone": "+84" + ZALO[1:], "availableLanguage": "vi"}},
    {"@type": "Person", "@id": PERSON_ID, "name": "Phùng Văn Vũ", "alternateName": "Frogvu", "url": SITE + "/gioi-thieu/", "sameAs": SAME_AS,
     "worksFor": {"@id": ORG_ID}, "homeLocation": {"@type": "Place", "name": "Sông Công, Thái Nguyên"},
     "knowsAbout": ["Thiết kế website", "Video AI", "Giao dịch vàng XAU/USD", "MetaTrader 4", "Bảo mật, mã hóa"]},
    {"@type": "WebSite", "@id": SITE + "/#website", "url": SITE + "/", "name": "frogvu.com", "inLanguage": "vi-VN", "publisher": {"@id": ORG_ID}},
    {"@type": "ProfilePage", "@id": SITE + "/#profile", "url": SITE + "/", "name": "Frogvu (@tradecungfrogvu)", "mainEntity": {"@id": PERSON_ID},
     "isPartOf": {"@id": SITE + "/#website"}, "inLanguage": "vi-VN"},
]}

# Icon SVG nhỏ (đường path đơn giản, tự vẽ)
I = {
    "yt": '<svg viewBox="0 0 24 24"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15.1V8.9L15.5 12Z"/></svg>',
    "tt": '<svg viewBox="0 0 24 24"><path d="M16.6 2h-3.4v13.4a3 3 0 1 1-2.1-2.9V9a6.5 6.5 0 1 0 5.5 6.4V8.6a8 8 0 0 0 4.4 1.4V6.6a4.5 4.5 0 0 1-4.4-4.6Z"/></svg>',
    "tg": '<svg viewBox="0 0 24 24"><path d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2l-11 6.9-4.7-1.5c-1-.3-1-1 .2-1.5L20.6 3c.9-.3 1.6.2 1.3 1.3Z"/></svg>',
    "fb": '<svg viewBox="0 0 24 24"><path d="M14 8.5V6.6c0-.9.6-1.1 1-1.1h2.6V1.6L14 1.5c-4 0-4.9 3-4.9 4.9v2.1H6.8v4H9V22.5h5V12.5h3.4l.4-4Z"/></svg>',
    "gh": '<svg viewBox="0 0 24 24"><path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5Z"/></svg>',
    "x": '<svg viewBox="0 0 24 24"><path d="M17.8 2.5h3.3l-7.2 8.2 8.5 10.8h-6.6l-5.2-6.7-5.9 6.7H1.4l7.7-8.8L1 2.5h6.8l4.7 6.1Zm-1.2 17h1.8L6.5 4.3H4.6Z"/></svg>',
    "bn": '<svg viewBox="0 0 24 24"><path d="m12 2 3 3-3 3-3-3Zm-5 5 3 3-3 3-3-3Zm10 0 3 3-3 3-3-3Zm-5 5 3 3-3 3-3-3Zm0-2.2L13.8 12 12 13.8 10.2 12Z"/></svg>',
    "pin": '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>',
    "link": '<svg viewBox="0 0 24 24"><path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0ZM8.5 18.5a3.5 3.5 0 0 1-2.5-6l2.1-2.1 1.4 1.4-2.1 2.1a1.5 1.5 0 0 0 2.1 2.1l2.1-2.1 1.4 1.4-2.1 2.1a3.5 3.5 0 0 1-2.4 1.1Zm7.4-4.9-1.4-1.4 2.1-2.1a1.5 1.5 0 0 0-2.1-2.1l-2.1 2.1L11 8.7l2.1-2.1a3.5 3.5 0 0 1 4.9 4.9Z"/></svg>',
    "zalo": '<svg viewBox="0 0 24 24"><path d="M12 2C6.5 2 2 5.9 2 10.7c0 2.7 1.4 5.1 3.6 6.7L5 21.5l4.1-2.3c.9.2 1.9.3 2.9.3 5.5 0 10-3.9 10-8.8S17.5 2 12 2Zm-4.7 11.2H4.9l2.4-3.3H5v-1h3.6l-2.4 3.3h1.1Zm2.8 0h-1v-4.3h1Zm4.3 0h-.9l-.1-.4a1.7 1.7 0 1 1 0-2.6V10h1Zm3.7-.3a1.6 1.6 0 1 1 0-3.3 1.6 1.6 0 0 1 0 3.3Z"/></svg>',
}

SOCIAL = [(YT, "yt", "YouTube", "@Frogvu"), (TT, "tt", "TikTok", "@frogvufx"), (TG, "tg", "Telegram", "Cộng đồng"),
          (FB, "fb", "Facebook", "JRFrogVu"), (GH, "gh", "GitHub", "ForexfactoryVietnam"),
          (X, "x", "X", "@FrogvuX"), (BINANCE, "bn", "Binance Square", "Jrfrogvutrader")]

# Thẻ ghim kiểu repository: (đường dẫn, tên, mô tả, nhãn, màu nhãn)
PINNED = [
    ("/thiet-ke-web/", "thiet-ke-web", "Làm website trọn gói cho cửa hàng, nhà hàng, đại lý: tên miền riêng, Google Maps, video AI. Gói từ 4.900.000đ.", "Dịch vụ", "#3fb950"),
    ("/tram-bieu-do/", "tram-bieu-do", "Biểu đồ XAU/USD trực tiếp, tóm tắt tin kinh tế Mỹ, máy tính lot, nhật ký giao dịch. Công cụ học tập.", "Tài chính", "#f0b90b"),
    ("/thai-nguyen-ve-dem/", "thai-nguyen-ve-dem", "Tính cước Xanh SM theo biểu giá niêm yết, quán ăn đêm có thật, phòng trọ quanh KCN Sông Công, Yên Bình.", "Địa phương", "#58a6ff"),
    ("/kien-thuc-bao-mat/", "kien-thuc-bao-mat", "Mật mã học bằng tiếng Việt: SHA-256 trong Bitcoin, máy tính lượng tử, mã hóa kháng lượng tử cho web.", "Kiến thức", "#a371f7"),
    ("/cong-cu-ai/", "cong-cu-ai", "Bộ câu lệnh AI tiếng Việt cho chủ cửa hàng, cài trợ lý AI, làm video quảng cáo AI.", "AI", "#db61a2"),
    ("/tao-ma-qr/", "tao-ma-qr", "Tạo mã QR miễn phí cho website, Zalo, Wi-Fi, số điện thoại. Tải PNG để in, không cần đăng ký.", "Công cụ", "#39c5cf"),
]

# Bài viết (kiểu dòng thời gian X / Binance Square): (ngày, đường dẫn, tiêu đề, trích)
POSTS = [
    ("04/12/2026", "/kien-thuc-bao-mat/may-tinh-luong-tu-co-pha-duoc-vi-bitcoin.html", "Máy tính lượng tử có phá được ví Bitcoin không?",
     "Hiện nay thì chưa. Ví gặp rủi ro trước là ví đã lộ khóa công khai, như địa chỉ đời cũ hoặc dùng lại nhiều lần.", "#Bitcoin #Bảo_mật"),
    ("04/12/2026", "/exness/", "Mở tài khoản Exness: đăng ký, xác minh và quản lý rủi ro",
     "Ba bước: đăng ký, xác minh danh tính, luyện Demo trước khi nạp tiền thật. Đòn bẩy có thể làm mất toàn bộ vốn.", "#XAUUSD #Quản_lý_rủi_ro"),
    ("04/12/2026", "/huong-dan/gia-thiet-ke-website/", "Giá thiết kế website 2026 bao nhiêu? Chi phí thật cho cửa hàng nhỏ",
     "Tên miền và hosting trả hằng năm, công làm web trả một lần. Luôn hỏi trước phí năm thứ hai.", "#Website #Cửa_hàng"),
    ("04/12/2026", "/kien-thuc-bao-mat/sha-256-bitcoin-bao-mat-web.html", "SHA-256 là gì? Vai trò trong Bitcoin và bảo mật web",
     "Hàm băm một chiều, luôn trả 64 ký tự hex. Không dùng SHA-256 trần để lưu mật khẩu.", "#Crypto #Lập_trình"),
    ("04/12/2026", "/huong-dan/dua-cua-hang-len-google-maps/", "Cách đưa cửa hàng lên Google Maps miễn phí",
     "Tạo Google Business Profile bằng Gmail, nhập đúng tên biển hiệu, xác minh rồi thêm ảnh thật.", "#Google_Maps #Kinh_doanh"),
]

CHANGELOG = [
    ("05/12/2026", "Trang chủ mới, dữ liệu có cấu trúc cho Google, ChatGPT, Perplexity, Copilot"),
    ("04/12/2026", "Ra mắt dịch vụ thiết kế web, 3 bài hướng dẫn, công cụ tạo mã QR"),
    ("04/12/2026", "Chuỗi 3 bài kiến thức bảo mật và công cụ băm SHA-256"),
    ("12/2026", "Thái Nguyên về đêm: tính cước Xanh SM, quán ăn đêm, phòng trọ"),
]

MORE = [("/hen-ho-thai-nguyen/", "Hẹn hò Thái Nguyên"), ("/quan-net/", "Vua Lướt Sóng Vàng"), ("/nghe-nhac/", "SoundVault nghe nhạc"),
        ("/cong-cu-hash/", "Công cụ hash"), ("/huong-dan/", "Hướng dẫn"), ("/vinfast-song-cong/", "Mẫu: VinFast Sông Công"),
        ("/hai-san-song-cong/", "Mẫu: Hải sản Sông Công"), ("/cokhisongcong/", "Mẫu: Cơ khí Sông Công"), ("/tra-thai-nguyen/", "Mẫu: Chè Thái Nguyên"),
        ("/mercedes/", "Mẫu: Mercedes-Benz")]

TITLE = "Frogvu (@tradecungfrogvu): thiết kế web, công cụ vàng XAU/USD, Thái Nguyên về đêm | frogvu.com"
DESC = "Frogvu ở Sông Công, Thái Nguyên: thiết kế website trọn gói cho cửa hàng, công cụ học giao dịch vàng XAU/USD, tính cước Xanh SM và quán ăn đêm Thái Nguyên, kiến thức bảo mật và AI bằng tiếng Việt."

CSS = """
:root{--bg:#0d1117;--bg2:#010409;--card:#161b22;--line:#30363d;--line2:#21262d;--tx:#e6edf3;--mu:#8b949e;--brand:#00b37e;--gold:#f0b90b;--blue:#58a6ff;--r:12px}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.6 'Be Vietnam Pro',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif}
a{color:var(--blue);text-decoration:none}a:hover{text-decoration:underline}
svg{width:16px;height:16px;fill:currentColor;flex:none}
.wrap{max-width:1240px;margin:0 auto;padding:0 20px}
.top{background:var(--bg2);border-bottom:1px solid var(--line2);position:sticky;top:0;z-index:20}
.top .wrap{display:flex;align-items:center;gap:18px;height:62px}
.logo{display:flex;align-items:center;gap:10px;color:var(--tx);font-weight:800;font-size:17px}.logo:hover{text-decoration:none}
.logo i{width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#00b37e,#0a7f5c);display:grid;place-items:center;font-style:normal;color:#fff}
.nav{display:flex;gap:4px;flex:1;overflow-x:auto;scrollbar-width:none}.nav::-webkit-scrollbar{display:none}
.nav a{color:var(--tx);padding:6px 10px;border-radius:8px;white-space:nowrap;font-size:14px;font-weight:600}.nav a:hover{background:var(--line2);text-decoration:none}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:8px 16px;border-radius:8px;font-weight:700;font-size:14px;border:1px solid var(--line);background:#21262d;color:var(--tx);cursor:pointer;white-space:nowrap}
.btn:hover{background:#30363d;text-decoration:none}
.btn.pri{background:#238636;border-color:#2ea043;color:#fff}.btn.pri:hover{background:#2ea043}
.btn.gold{background:var(--gold);border-color:var(--gold);color:#1e2329}.btn.gold:hover{filter:brightness(1.08)}
.cover{height:150px;background:radial-gradient(1200px 300px at 20% -40%,rgba(0,179,126,.45),transparent 60%),radial-gradient(800px 260px at 90% 0,rgba(240,185,11,.28),transparent 60%),linear-gradient(180deg,#0f2a22,#0d1117)}
.layout{display:grid;grid-template-columns:300px 1fr;gap:32px;margin-top:-86px}
.side{position:relative}
.ava{width:172px;height:172px;border-radius:50%;border:4px solid var(--bg);background:linear-gradient(135deg,#00b37e 0%,#0a7f5c 55%,#f0b90b 130%);display:grid;place-items:center;font-size:84px;font-weight:800;color:#fff;box-shadow:0 0 0 1px var(--line)}
.side h1{font-size:26px;line-height:1.25;margin:16px 0 0}
.handle{color:var(--mu);font-size:19px;font-weight:400}
.verified{display:inline-flex;align-items:center;gap:4px;background:rgba(240,185,11,.12);color:var(--gold);border:1px solid rgba(240,185,11,.35);border-radius:999px;padding:1px 9px;font-size:12px;font-weight:700;margin-top:8px}
.bio{margin:14px 0}
.side .acts{display:flex;gap:8px;margin:14px 0}.side .acts .btn{flex:1}
.meta{list-style:none;padding:0;margin:14px 0;color:var(--mu);font-size:14px}.meta li{display:flex;align-items:center;gap:8px;margin:6px 0}.meta a{color:var(--tx)}
.soc{display:flex;flex-direction:column;gap:6px;margin:16px 0;padding-top:16px;border-top:1px solid var(--line2)}
.soc a{display:flex;align-items:center;gap:10px;color:var(--tx);padding:6px 8px;border-radius:8px;font-size:14px}.soc a:hover{background:var(--line2);text-decoration:none}
.soc small{color:var(--mu);margin-left:auto}
.stats{display:flex;gap:16px;color:var(--mu);font-size:14px;margin:6px 0}.stats b{color:var(--tx)}
.main{min-width:0;padding-top:96px}
.tabs{display:flex;gap:4px;border-bottom:1px solid var(--line2);margin-bottom:20px;overflow-x:auto;scrollbar-width:none}
.tabs a{color:var(--tx);padding:10px 14px;border-bottom:2px solid transparent;font-weight:600;font-size:14px;white-space:nowrap}
.tabs a.on{border-color:#f78166}.tabs a:hover{text-decoration:none;border-color:var(--line)}
.readme{border:1px solid var(--line);border-radius:var(--r);padding:22px 24px;background:var(--bg)}
.readme .path{font-size:12px;color:var(--mu);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;margin-bottom:8px}
.readme h2{margin:0 0 8px;font-size:22px}
.answer{border-left:4px solid var(--brand);background:rgba(0,179,126,.08);padding:12px 16px;border-radius:8px;margin:14px 0}
.h3{display:flex;align-items:center;justify-content:space-between;margin:30px 0 12px}.h3 h2{font-size:16px;margin:0;font-weight:700}.h3 a{font-size:13px}
.pins{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.pin{border:1px solid var(--line);border-radius:var(--r);padding:16px;background:var(--bg);display:flex;flex-direction:column;gap:8px;transition:border-color .15s}
.pin:hover{border-color:#8b949e;text-decoration:none}
.pin b{color:var(--blue);font-size:15px;display:flex;align-items:center;gap:8px}
.pin span.d{color:var(--mu);font-size:13.5px;flex:1}
.pin .tag{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--mu)}.pin .tag i{width:12px;height:12px;border-radius:50%;display:inline-block}
.pub{font-size:11px;border:1px solid var(--line);border-radius:999px;padding:0 7px;color:var(--mu);font-weight:500}
.grid2{display:grid;grid-template-columns:1.1fr .9fr;gap:16px}
.card{border:1px solid var(--line);border-radius:var(--r);background:var(--card);padding:18px}
.card h3{margin:0 0 4px;font-size:16px}
.calc label{display:block;font-size:13px;color:var(--mu);margin:10px 0 4px}
.calc input{width:100%;background:var(--bg);border:1px solid var(--line);color:var(--tx);border-radius:8px;padding:9px 12px;font:inherit}
.calc input:focus{outline:2px solid var(--blue);outline-offset:-1px}
.seg{display:flex;gap:6px}.seg button{flex:1;background:var(--bg);border:1px solid var(--line);color:var(--tx);border-radius:8px;padding:7px;font:inherit;font-size:13px;cursor:pointer}
.seg button.on{border-color:var(--gold);color:var(--gold);background:rgba(240,185,11,.08)}
.res{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.res div{background:var(--bg);border:1px solid var(--line2);border-radius:8px;padding:10px}
.res small{color:var(--mu);font-size:12px;display:block}.res b{font-size:22px}.res .g{color:var(--gold)}
.note{font-size:12px;color:var(--mu);margin:10px 0 0}
.feed{border:1px solid var(--line);border-radius:var(--r);overflow:hidden}
.post{display:flex;gap:12px;padding:16px;border-bottom:1px solid var(--line2);color:var(--tx)}.post:last-child{border-bottom:0}
.post:hover{background:#161b22;text-decoration:none}
.post .av{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#00b37e,#0a7f5c);display:grid;place-items:center;font-weight:800;color:#fff;flex:none}
.post .hd{font-size:14px}.post .hd b{margin-right:4px}.post .hd span{color:var(--mu)}
.post h3{font-size:15.5px;margin:2px 0 4px;line-height:1.4}
.post p{margin:0;color:#c9d1d9;font-size:14px}
.post .tg{color:var(--gold);font-size:13px;margin-top:6px}
.risk{background:rgba(240,185,11,.08);border:1px solid rgba(240,185,11,.35);border-radius:8px;padding:10px 12px;font-size:13px;color:#e3c770;margin-top:12px}
.price{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:14px 0}
.price div{border:1px solid var(--line);border-radius:10px;padding:14px;background:var(--bg)}.price div.hot{border-color:#2ea043;box-shadow:0 0 0 1px #2ea043 inset}
.price small{color:var(--mu);display:block;font-size:12.5px}.price b{font-size:20px;display:block;margin:2px 0}
.log{list-style:none;margin:0;padding:0;border-left:2px solid var(--line);margin-left:6px}
.log li{position:relative;padding:0 0 14px 18px;font-size:14px}.log li:before{content:"";position:absolute;left:-7px;top:6px;width:12px;height:12px;border-radius:50%;background:var(--bg);border:2px solid var(--brand)}
.log time{color:var(--mu);font-size:12.5px;display:block}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chips a{border:1px solid var(--line);border-radius:999px;padding:4px 12px;font-size:13px;color:var(--tx)}.chips a:hover{border-color:var(--mu);text-decoration:none}
footer{border-top:1px solid var(--line2);margin-top:48px;padding:28px 0 40px;color:var(--mu);font-size:13px}
footer a{color:var(--mu)}footer .row{display:flex;flex-wrap:wrap;gap:6px 16px;margin:6px 0}
.float{position:fixed;right:16px;bottom:16px;display:flex;flex-direction:column;gap:8px;z-index:30}
.float a{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:#0068ff;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.45)}.float a svg{width:28px;height:28px}
@media (max-width:900px){.layout{grid-template-columns:1fr;gap:0;margin-top:-70px}.ava{width:120px;height:120px;font-size:58px}
 .main{padding-top:8px}.grid2{grid-template-columns:1fr}.top .hide-m{display:none}.side .soc{flex-direction:row;flex-wrap:wrap}.side .soc a{border:1px solid var(--line);padding:6px 10px}.side .soc small{display:none}}
@media (max-width:640px){.pins{grid-template-columns:1fr}.price{grid-template-columns:1fr}.wrap{padding:0 14px}.cover{height:110px}.readme{padding:18px}}
"""

def soc_html():
    return "".join(f'<a href="{u}" rel="me noopener" target="_blank">{I[k]}<span>{n}</span><small>{s}</small></a>' for u, k, n, s in SOCIAL if u)

pins = "".join(f'<a class="pin" href="{p}"><b><svg viewBox="0 0 16 16"><path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.71 1.71.75.75 0 0 1-1.06 1.06A2.5 2.5 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.71A2.5 2.5 0 0 1 4.5 9h8Z"/></svg>{n} <span class="pub">Công khai</span></b><span class="d">{d}</span><span class="tag"><i style="background:{c}"></i>{t}</span></a>' for p, n, d, t, c in PINNED)
posts = "".join(f'<a class="post" href="{p}"><span class="av">F</span><span><span class="hd"><b>Frogvu</b><span>@tradecungfrogvu · {dt}</span></span><h3>{html.escape(t)}</h3><p>{html.escape(x)}</p><span class="tg">{tg}</span></span></a>' for dt, p, t, x, tg in POSTS)
log = "".join(f"<li><time>{d}</time>{t}</li>" for d, t in CHANGELOG)
more = "".join(f'<a href="{p}">{t}</a>' for p, t in MORE)

BODY = f"""<header class="top"><div class="wrap">
<a class="logo" href="/"><i>F</i>frogvu.com</a>
<nav class="nav" aria-label="Điều hướng chính"><a href="/thiet-ke-web/">Thiết kế web</a><a href="/tram-bieu-do/">Trạm biểu đồ</a><a href="/thai-nguyen-ve-dem/">Thái Nguyên về đêm</a><a href="/kien-thuc-bao-mat/">Kiến thức</a><a href="/cong-cu-ai/">Công cụ AI</a><a href="/lien-he/">Liên hệ</a></nav>
<a class="btn pri hide-m" href="/thiet-ke-web/#bao-gia">Nhận báo giá</a>
</div></header>
<div class="cover" role="presentation"></div>
<div class="wrap layout">
<aside class="side" aria-label="Hồ sơ Frogvu">
<div class="ava" aria-hidden="true">F</div>
<h1>Frogvu<br><span class="handle">@tradecungfrogvu</span></h1>
<span class="verified">✓ Trang chính thức</span>
<p class="bio">Làm website, video AI và công cụ miễn phí cho người Việt. Chia sẻ kiến thức giao dịch vàng XAU/USD, Crypto và bảo mật bằng tiếng Việt dễ hiểu.</p>
<div class="acts"><a class="btn pri" href="{TG}" rel="noopener" target="_blank">Theo dõi</a><a class="btn" href="https://zalo.me/{ZALO}" rel="noopener" target="_blank">Nhắn Zalo</a></div>
<ul class="meta">
<li>{I['pin']}Sông Công, Thái Nguyên, Việt Nam</li>
<li>{I['link']}<a href="/gioi-thieu/">Phùng Văn Vũ, người sáng lập</a></li>
<li>{I['zalo']}<a href="https://zalo.me/{ZALO}" rel="noopener" target="_blank">Zalo {ZALO[:4]} {ZALO[4:7]} {ZALO[7:]}</a></li>
</ul>
<nav class="soc" aria-label="Kênh chính thức">{soc_html()}</nav>
</aside>

<main class="main">
<nav class="tabs" aria-label="Mục trên trang"><a class="on" href="#tong-quan">Tổng quan</a><a href="#ghim">Chuyên trang</a><a href="#cong-cu-nhanh">Tính lot</a><a href="#bai-viet">Bài viết</a><a href="#thiet-ke-web">Bảng giá web</a></nav>

<section class="readme" id="tong-quan">
<div class="path">frogvu / README.md</div>
<h2>Xin chào, mình là Frogvu 👋</h2>
<p class="answer"><b>Trả lời nhanh:</b> frogvu.com là trang của Frogvu (Phùng Văn Vũ) ở Sông Công, Thái Nguyên. Tại đây có dịch vụ thiết kế website trọn gói cho cửa hàng, công cụ học giao dịch vàng XAU/USD, cổng thông tin Thái Nguyên về đêm và các bài kiến thức bảo mật, AI viết bằng tiếng Việt. Mọi công cụ đều miễn phí.</p>
<p style="margin:0;color:var(--mu);font-size:14px">Frogvu không bán tín hiệu, không nhận ủy thác vốn, không cam kết lợi nhuận. Nội dung tài chính chỉ để học tập.</p>
</section>

<div class="h3" id="ghim"><h2>Chuyên trang được ghim</h2><a href="/gioi-thieu/">Tìm hiểu thêm</a></div>
<div class="pins">{pins}</div>

<div class="h3"><h2>Công cụ và đối tác</h2></div>
<div class="grid2">
<section class="card calc" id="cong-cu-nhanh">
<h3>Tính khối lượng lot XAU/USD</h3>
<p class="note" style="margin:0">Ước tính số lot theo vốn, % rủi ro và khoảng dừng lỗ tính bằng giá vàng.</p>
<label for="cap">Vốn tài khoản (USD)</label><input id="cap" type="number" min="0" step="10" value="1000" inputmode="decimal">
<label>Rủi ro mỗi lệnh</label><div class="seg" id="seg"><button type="button" data-r="1" class="on">1% an toàn</button><button type="button" data-r="2">2%</button><button type="button" data-r="5">5% cao</button></div>
<label for="sl">Khoảng dừng lỗ (USD giá vàng, ví dụ 5 = $5)</label><input id="sl" type="number" min="0.1" step="0.1" value="5" inputmode="decimal">
<div class="res"><div><small>Số tiền chịu rủi ro</small><b id="rk">$10.00</b></div><div><small>Khối lượng gợi ý</small><b class="g" id="lot">0.02 lot</b></div></div>
<p class="note">Quy ước 1 lot XAU/USD = 100 ounce, giá đi $1 thì lời hoặc lỗ khoảng $100 mỗi lot. Kiểm tra hợp đồng và spread của sàn trước khi vào lệnh. <a href="/tram-bieu-do/">Mở Trạm biểu đồ đầy đủ →</a></p>
</section>
<section class="card" id="exness">
<h3>Giao dịch vàng cùng @tradecungfrogvu</h3>
<p style="margin:6px 0 12px;color:#c9d1d9;font-size:14px">Frogvu dùng Exness trong các video phân tích vàng. Có hướng dẫn đăng ký, xác minh và quản lý rủi ro từng bước.</p>
<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn gold" href="{EXNESS}" rel="sponsored nofollow noopener" target="_blank">Mở tài khoản Exness</a><a class="btn" href="/exness/">Xem hướng dẫn</a></div>
<p class="note">Không mở được link? Cài ứng dụng 1.1.1.1 của Cloudflare, bật WARP rồi mở lại.</p>
<div class="risk"><b>Cảnh báo rủi ro:</b> giao dịch vàng, ngoại hối dùng đòn bẩy có thể mất toàn bộ vốn. Đây là link giới thiệu (affiliate), không phải lời khuyên đầu tư.</div>
</section>
</div>

<div class="h3" id="bai-viet"><h2>Bài viết mới</h2><a href="/kien-thuc-bao-mat/">Xem tất cả</a></div>
<div class="feed">{posts}</div>

<div class="grid2" style="margin-top:30px">
<section class="card" id="thiet-ke-web">
<h3>Thiết kế website trọn gói cho cửa hàng</h3>
<p style="margin:4px 0 0;color:#c9d1d9;font-size:14px">Đẹp trên điện thoại, chuẩn SEO Google, nút gọi và Zalo, Google Maps, video AI. Xem bản thử trước khi trả đủ tiền.</p>
<div class="price"><div><small>Cơ bản</small><b>4,9 triệu</b><small>Trang 1 trang, giao 5 ngày</small></div><div class="hot"><small>Chuyên nghiệp</small><b>9 triệu</b><small>Tên miền riêng, 5–7 trang, 3 video AI</small></div><div><small>Doanh nghiệp</small><b>15,9 triệu</b><small>Bán hàng online, 10+ trang</small></div></div>
<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn pri" href="/thiet-ke-web/">Xem bảng giá và mẫu</a><a class="btn" href="https://zalo.me/{ZALO}" rel="noopener" target="_blank">Tư vấn qua Zalo</a></div>
</section>
<section class="card">
<h3>Hoạt động gần đây</h3>
<ul class="log" style="margin-top:12px">{log}</ul>
</section>
</div>

<div class="h3"><h2>Các trang khác</h2></div>
<div class="chips">{more}</div>
</main>
</div>

<footer><div class="wrap">
<div class="row"><b style="color:var(--tx)">frogvu.com</b><span>© 2026 Frogvu · Sông Công, Thái Nguyên</span></div>
<div class="row"><a href="/gioi-thieu/">Giới thiệu</a><a href="/lien-he/">Liên hệ</a><a href="/thiet-ke-web/">Thiết kế web</a><a href="/huong-dan/">Hướng dẫn</a><a href="/tao-ma-qr/">Tạo mã QR</a><a href="/cong-cu-hash/">Công cụ hash</a><a href="/chinh-sach-bao-mat/">Chính sách bảo mật</a><a href="/dieu-khoan-su-dung/">Điều khoản sử dụng</a><a href="/llms.txt">llms.txt</a></div>
<p>Nội dung về tài chính, crypto chỉ nhằm mục đích giáo dục, không phải lời khuyên đầu tư. Giao dịch có đòn bẩy rủi ro cao, có thể mất toàn bộ vốn. Frogvu không bán tín hiệu, không nhận ủy thác.</p>
</div></footer>
<div class="float"><a href="https://zalo.me/{ZALO}" rel="noopener" target="_blank" aria-label="Nhắn Zalo cho Frogvu">{I['zalo']}</a></div>
<script>
(function(){{var r=1,cap=document.getElementById('cap'),sl=document.getElementById('sl'),rk=document.getElementById('rk'),lot=document.getElementById('lot');
function calc(){{var c=parseFloat(cap.value)||0,s=parseFloat(sl.value)||0,risk=c*r/100;rk.textContent='$'+risk.toFixed(2);
var l=s>0?Math.floor(risk/(s*100)*100)/100:0;lot.textContent=(l<0.01?'< 0.01':l.toFixed(2))+' lot';}}
document.getElementById('seg').addEventListener('click',function(e){{var b=e.target.closest('button');if(!b)return;r=+b.dataset.r;
[].forEach.call(this.children,function(x){{x.classList.toggle('on',x===b)}});calc();}});
cap.addEventListener('input',calc);sl.addEventListener('input',calc);calc();}})();
</script>"""

PAGE = f"""<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(TITLE)}</title>
<meta name="description" content="{html.escape(DESC)}">
<link rel="canonical" href="{SITE}/">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="profile">
<meta property="og:locale" content="vi_VN">
<meta property="og:site_name" content="frogvu.com">
<meta property="og:title" content="{html.escape(TITLE)}">
<meta property="og:description" content="{html.escape(DESC)}">
<meta property="og:url" content="{SITE}/">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#0d1117">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2300b37e'/%3E%3Ctext x='32' y='44' font-size='34' text-anchor='middle' fill='%23fff' font-family='Arial' font-weight='700'%3EF%3C/text%3E%3C/svg%3E">
{''.join(f'<link rel="me" href="{u}">' for u in SAME_AS)}
<style>{CSS}</style>
<!-- frogvu-ld --><script type="application/ld+json">{json.dumps(LD, ensure_ascii=False)}</script><!-- /frogvu-ld -->
</head>
<body>
{BODY}
</body>
</html>
"""

out = sys.argv[1] if len(sys.argv) > 1 else "out/index.php"
os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
open(out, "w", encoding="utf-8").write(PAGE)
print("Xong:", out, len(PAGE), "ký tự")
