# Nội dung bài Hướng dẫn và công cụ Tạo mã QR. build.py chạy file này để thêm vào PAGES.
# Dùng các biến có sẵn trong build.py: SITE, ZALO, MSG, contact_buttons, zalo_link, PAGES.

AUTHOR = {"@id": PERSON_ID}


def article_ld(path, headline, desc):
    return [{"@context": "https://schema.org", "@type": "Article", "headline": headline, "description": desc,
             "url": SITE + path, "datePublished": TODAY, "dateModified": TODAY, "inLanguage": "vi-VN",
             "author": PERSON, "publisher": {"@id": ORG_ID}, "mainEntityOfPage": SITE + path}]


def cta():
    return f"""<div class="hero" style="margin-top:28px">
<h2 style="color:#fff;margin-top:0">Muốn có website cho cửa hàng mà không phải tự làm?</h2>
<p>Frogvu làm trọn gói: tên miền riêng, đẹp trên điện thoại, nút gọi và Zalo, Google Maps, video AI. Ưu đãi tháng 12/2026: gói Chuyên nghiệp còn 7.990.000đ. Xem bản thử trước khi trả đủ tiền.</p>
<a class="btn or" href="/thiet-ke-web/">Xem bảng giá và mẫu</a>{contact_buttons()}
</div>"""


def related(cur):
    items = [(p, t) for p, t in HD_LIST if p != cur]
    return "<h2>Đọc thêm</h2><ul>" + "".join(f'<li><a href="{p}">{t}</a></li>' for p, t in items) + \
        '<li><a href="/tao-ma-qr/">Công cụ tạo mã QR miễn phí</a></li></ul>'


HD_LIST = [
    ("/huong-dan/gia-thiet-ke-website/", "Giá thiết kế website 2026 bao nhiêu? Chi phí thật cho cửa hàng nhỏ"),
    ("/huong-dan/dua-cua-hang-len-google-maps/", "Cách đưa cửa hàng lên Google Maps miễn phí"),
    ("/huong-dan/tao-ma-qr-cho-cua-hang/", "Cách tạo mã QR cho cửa hàng: Zalo, website, Wi-Fi"),
]

# ---------- Bài 1: giá thiết kế website ----------
B1 = """<article>
<h1>Giá thiết kế website 2026 bao nhiêu? Chi phí thật cho cửa hàng nhỏ</h1>
"""+AUTHOR_HTML+answer("Một website cho cửa hàng nhỏ năm 2026 gồm ba khoản: tên miền và hosting trả hằng năm, công làm web trả một lần. Web theo mẫu thường vài triệu đồng; web trọn gói có tên miền riêng, Google Maps và nội dung quảng cáo thường khoảng 5 đến 15 triệu đồng. Luôn hỏi trước phí năm thứ hai.")+"""
<p class="lead">Hỏi “làm web hết bao nhiêu tiền” sẽ nhận được câu trả lời từ vài trăm nghìn đến vài chục triệu. Bài này tách từng khoản chi phí ra để chủ cửa hàng, quán ăn, đại lý nhỏ biết mình cần trả cho cái gì và không bị “vẽ” thêm.</p>
<div class="note"><b>Tóm tắt nhanh</b><ul>
<li>Một website có 3 khoản: <b>tên miền</b> (trả hằng năm), <b>hosting</b> (chỗ đặt web, trả hằng năm) và <b>công làm web</b> (trả một lần).</li>
<li>Cửa hàng nhỏ thường chỉ cần trang 1–5 trang, web theo mẫu vài triệu đồng; web trọn gói có tên miền riêng, Google Maps và nội dung quảng cáo thường khoảng 5–15 triệu đồng.</li>
<li>Hỏi kỹ phí năm thứ hai trước khi ký, vì đây là chỗ hay phát sinh nhất.</li>
</ul></div>

<h2>1. Các khoản tạo nên giá một website</h2>
<table><thead><tr><th>Khoản</th><th>Là gì</th><th>Trả thế nào</th></tr></thead><tbody>
<tr><td>Tên miền</td><td>Địa chỉ web, ví dụ tencuahang.vn hoặc tencuahang.com</td><td>Hằng năm. Tên miền .vn thường đắt hơn .com</td></tr>
<tr><td>Hosting</td><td>Máy chủ chứa trang web, giúp web mở được 24/7</td><td>Hằng năm hoặc theo tháng</td></tr>
<tr><td>Thiết kế, lập trình</td><td>Công dựng giao diện, viết nội dung, gắn nút gọi, Zalo, bản đồ</td><td>Một lần</td></tr>
<tr><td>Chăm sóc, cập nhật</td><td>Sửa giá, thay ảnh, đăng ưu đãi, sao lưu</td><td>Theo tháng hoặc theo lần (không bắt buộc)</td></tr>
<tr><td>Quảng cáo, SEO</td><td>Viết bài, chạy quảng cáo Google/Facebook để có khách</td><td>Tùy nhu cầu</td></tr>
</tbody></table>

<h2>2. Ba mức giá phổ biến trên thị trường</h2>
<h3>Web dựng sẵn bằng công cụ kéo thả</h3>
<p>Bạn tự làm trên các nền tảng tạo web, trả phí thuê bao hằng tháng. Rẻ lúc đầu nhưng phải tự bỏ thời gian học, tự viết nội dung, và khi ngừng trả phí thì web cũng mất.</p>
<h3>Web theo mẫu do người làm web dựng giúp</h3>
<p>Mức phổ biến nhất với cửa hàng nhỏ: người làm web lấy một bố cục đã có sẵn, thay ảnh, giá, số điện thoại của bạn, chỉnh màu theo thương hiệu. Thường vài triệu đồng, giao trong vài ngày. Nếu cần thêm tên miền riêng, nhiều trang, công cụ đặt bàn hoặc tính trả góp, Google Maps và video quảng cáo thì gói trọn gói thường khoảng 8–15 triệu đồng. Tham khảo <a href="/thiet-ke-web/#bang-gia">bảng giá Frogvu</a>: Gói Cơ bản 4.900.000đ, Gói Chuyên nghiệp 9.000.000đ (ưu đãi tháng 12/2026 còn 7.990.000đ), Gói Doanh nghiệp 15.900.000đ.</p>
<h3>Web thiết kế riêng, có chức năng phức tạp</h3>
<p>Có giỏ hàng, thanh toán online, quản lý kho, tài khoản thành viên. Chi phí từ chục triệu trở lên và cần người bảo trì lâu dài. Cửa hàng mới bắt đầu thường chưa cần.</p>

<h2>3. Cửa hàng nhỏ thật sự cần gì?</h2>
<p>Khách vào web của một quán ăn, một đại lý xe hay một xưởng cơ khí thường chỉ muốn biết 4 điều: <b>bán gì, giá bao nhiêu, ở đâu, gọi ai</b>. Vì vậy một trang web tốt cho cửa hàng nhỏ chỉ cần:</p>
<ul>
<li>Ảnh thật, bảng giá hoặc thực đơn rõ ràng.</li>
<li>Nút gọi, nút Zalo, nút chỉ đường Google Maps nằm ở chỗ dễ bấm trên điện thoại.</li>
<li>Giờ mở cửa, địa chỉ, câu hỏi thường gặp.</li>
<li>Tiêu đề và mô tả chứa tên khu vực (ví dụ “hải sản Sông Công”) để lên Google.</li>
</ul>
<p>Xem các mẫu thật: <a href="/vinfast-song-cong/">đại lý ô tô</a>, <a href="/hai-san-song-cong/">nhà hàng hải sản</a>, <a href="/cokhisongcong/">xưởng cơ khí</a>, <a href="/tra-thai-nguyen/">cửa hàng chè</a>.</p>

<h2>4. Năm câu nên hỏi trước khi trả tiền làm web</h2>
<ol>
<li><b>Năm thứ hai mất bao nhiêu?</b> Hỏi rõ phí gia hạn tên miền và hosting, vì giá năm đầu hay được giảm.</li>
<li><b>Tên miền đứng tên ai?</b> Nên đứng tên bạn để sau này đổi người làm web vẫn giữ được địa chỉ.</li>
<li><b>Có được xem bản thử trước khi trả đủ không?</b></li>
<li><b>Sửa nội dung sau khi giao tính phí thế nào?</b></li>
<li><b>Web có đẹp trên điện thoại không?</b> Hơn 80% khách tìm cửa hàng bằng điện thoại, hãy mở thử bản mẫu trên máy của bạn.</li>
</ol>

<h2>5. Có web rồi, làm sao có khách?</h2>
<p>Web chỉ là “cửa hàng trên mạng”, cần thêm biển chỉ đường. Ba việc miễn phí nên làm ngay:</p>
<ul>
<li><a href="/huong-dan/dua-cua-hang-len-google-maps/">Đưa cửa hàng lên Google Maps</a> và gắn link web vào đó.</li>
<li>In <a href="/huong-dan/tao-ma-qr-cho-cua-hang/">mã QR dẫn tới web hoặc Zalo</a> lên biển hiệu, danh thiếp, bàn ăn.</li>
<li>Đăng video ngắn trên TikTok, Facebook Reels kèm link web.</li>
</ul>
""" + "{RELATED}{CTA}</article>"

# ---------- Bài 2: Google Maps ----------
B2 = """<article>
<h1>Cách đưa cửa hàng lên Google Maps miễn phí (Google Business Profile)</h1>
"""+AUTHOR_HTML+answer("Để cửa hàng hiện trên Google Maps, hãy tạo Hồ sơ doanh nghiệp trên Google (Google Business Profile) miễn phí bằng một tài khoản Gmail: nhập tên đúng biển hiệu, địa chỉ, số điện thoại, giờ mở cửa, rồi xác minh theo cách Google yêu cầu, thường là quay video cửa hàng. Thêm ảnh thật và trả lời đánh giá để lên hạng.")+"""
<p class="lead">Khi khách gõ “quán hải sản gần đây” hay “sửa xe Sông Công”, Google hiện bản đồ với vài cửa hàng ở trên cùng. Muốn có mặt ở đó, bạn cần một <b>Hồ sơ doanh nghiệp trên Google</b> (Google Business Profile). Việc này miễn phí và làm trên điện thoại được.</p>
<div class="note"><b>Cần chuẩn bị</b><ul>
<li>Một tài khoản Gmail (nên dùng Gmail riêng cho cửa hàng).</li>
<li>Tên cửa hàng đúng như trên biển hiệu, địa chỉ, số điện thoại, giờ mở cửa.</li>
<li>5–10 ảnh thật: mặt tiền, bên trong, sản phẩm.</li>
<li>Website hoặc trang Facebook (không bắt buộc nhưng giúp lên hạng tốt hơn).</li>
</ul></div>

<h2>Bước 1: Tạo hồ sơ</h2>
<ol>
<li>Mở <a href="https://www.google.com/business/" rel="noopener" target="_blank">google.com/business</a> và đăng nhập Gmail.</li>
<li>Nhập tên cửa hàng. Nếu Google gợi ý một cửa hàng trùng tên ở đúng địa chỉ, có thể ai đó đã thêm trước, hãy chọn nó để “xác nhận quyền sở hữu”.</li>
<li>Chọn danh mục chính sát nhất, ví dụ “Nhà hàng hải sản”, “Đại lý ô tô”, “Xưởng cơ khí”. Danh mục ảnh hưởng nhiều tới việc bạn hiện ra khi khách tìm.</li>
<li>Chọn có địa điểm cho khách đến hay không, rồi nhập địa chỉ và kéo ghim cho đúng vị trí trên bản đồ.</li>
<li>Thêm số điện thoại và website.</li>
</ol>

<h2>Bước 2: Xác minh cửa hàng</h2>
<p>Google cần chắc chắn bạn là chủ cửa hàng. Tùy loại hình và khu vực, Google sẽ đưa ra một hoặc vài cách: quay video ngắn quanh cửa hàng, nhận mã qua điện thoại hoặc email, hay nhận thư bưu điện có mã. Mẹo khi quay video:</p>
<ul>
<li>Quay liền một mạch: biển hiệu, đường phố xung quanh, bên trong cửa hàng, và cảnh chứng minh bạn là chủ (mở khóa cửa, quầy thu ngân, giấy phép kinh doanh).</li>
<li>Biển hiệu phải đọc được tên giống tên bạn đã nhập.</li>
<li>Việc duyệt có thể mất vài ngày. Đừng sửa tên, địa chỉ trong lúc chờ.</li>
</ul>

<h2>Bước 3: Làm hồ sơ “đẹp” để lên top</h2>
<ul>
<li><b>Điền đủ mọi mục:</b> giờ mở cửa, ngày lễ, dịch vụ, khoảng giá, mô tả có tên khu vực.</li>
<li><b>Ảnh thật, thêm đều đặn:</b> mỗi tuần 1–2 ảnh mới. Hồ sơ có nhiều ảnh thường được bấm nhiều hơn.</li>
<li><b>Xin đánh giá:</b> nhờ khách quen đánh giá và trả lời mọi đánh giá, kể cả đánh giá xấu, một cách lịch sự. Không mua hay tự viết đánh giá giả, Google có thể khóa hồ sơ.</li>
<li><b>Đăng bài cập nhật:</b> ưu đãi, món mới, xe mới về.</li>
<li><b>Gắn website:</b> trang web có cùng tên, địa chỉ, số điện thoại giúp Google tin tưởng hồ sơ hơn.</li>
</ul>

<h2>Lỗi hay gặp</h2>
<table><thead><tr><th>Lỗi</th><th>Cách tránh</th></tr></thead><tbody>
<tr><td>Nhồi từ khóa vào tên (“Hải sản ABC giá rẻ nhất Thái Nguyên”)</td><td>Dùng đúng tên trên biển hiệu, đưa từ khóa vào phần mô tả</td></tr>
<tr><td>Ghim sai vị trí</td><td>Phóng to bản đồ, kéo ghim đúng cửa ra vào</td></tr>
<tr><td>Số điện thoại trên Maps khác trên web, Facebook</td><td>Thống nhất một số ở mọi nơi</td></tr>
<tr><td>Bỏ hồ sơ sau khi tạo</td><td>Mỗi tháng vào cập nhật ảnh, trả lời đánh giá</td></tr>
</tbody></table>
<p>Ngại tự làm? Gói <a href="/thiet-ke-web/">Cửa hàng</a> của Frogvu đã bao gồm việc đăng ký Google Maps giúp bạn, hoặc làm riêng với giá 500.000đ.</p>
""" + "{RELATED}{CTA}</article>"

# ---------- Bài 3: mã QR ----------
B3 = """<article>
<h1>Cách tạo mã QR cho cửa hàng: Zalo, website, Wi-Fi, in lên biển hiệu</h1>
"""+AUTHOR_HTML+answer("Cửa hàng có thể tạo mã QR miễn phí cho website, Zalo, Wi-Fi hoặc số điện thoại bằng công cụ trực tuyến, không cần đăng ký. Khi in, mã nên rộng ít nhất 2 đến 3 cm, màu đậm trên nền sáng, có dòng chữ hướng dẫn bên dưới, và luôn quét thử bằng vài điện thoại trước khi in nhiều.")+"""
<p class="lead">Một mã QR in trên bàn ăn, danh thiếp hay cửa kính giúp khách lưu cửa hàng chỉ bằng một lần quét. Bài này chỉ cách chọn loại mã, tạo miễn phí và in sao cho dễ quét.</p>
<p><a class="btn" href="/tao-ma-qr/">Mở công cụ tạo mã QR miễn phí</a></p>

<h2>1. Cửa hàng nên dùng mã QR nào?</h2>
<table><thead><tr><th>Loại mã</th><th>Khách quét sẽ</th><th>Đặt ở đâu</th></tr></thead><tbody>
<tr><td>Website</td><td>Mở trang web: thực đơn, bảng giá, đặt bàn</td><td>Bàn ăn, tờ rơi, biển hiệu</td></tr>
<tr><td>Zalo</td><td>Mở khung chat Zalo với cửa hàng</td><td>Quầy thu ngân, danh thiếp, túi hàng</td></tr>
<tr><td>Wi-Fi</td><td>Tự kết nối Wi-Fi, không cần đọc mật khẩu</td><td>Quán cà phê, nhà hàng, phòng chờ</td></tr>
<tr><td>Gọi điện</td><td>Mở sẵn màn hình gọi số của bạn</td><td>Xe giao hàng, biển quảng cáo</td></tr>
<tr><td>Google Maps</td><td>Mở chỉ đường tới cửa hàng hoặc trang đánh giá</td><td>Hóa đơn, cuối thực đơn (“Đánh giá giúp quán”)</td></tr>
</tbody></table>
<div class="note"><b>Mã QR chuyển khoản ngân hàng</b> hãy lấy trực tiếp trong ứng dụng ngân hàng của bạn (mục “Mã QR nhận tiền”), không dùng công cụ bên ngoài để tránh sai số tài khoản.</div>

<h2>2. Tạo mã QR trong 30 giây</h2>
<ol>
<li>Mở <a href="/tao-ma-qr/">frogvu.com/tao-ma-qr</a> trên điện thoại hoặc máy tính.</li>
<li>Chọn loại: Website, Zalo, Wi-Fi, Gọi điện hoặc Văn bản.</li>
<li>Nhập thông tin. Mã hiện ra ngay; công cụ chạy trên máy bạn, không gửi dữ liệu đi đâu.</li>
<li>Bấm “Tải ảnh PNG” rồi gửi cho tiệm in.</li>
<li><b>Quét thử bằng 2 điện thoại khác nhau</b> trước khi in số lượng nhiều.</li>
</ol>

<h2>3. In mã QR sao cho dễ quét</h2>
<ul>
<li><b>Kích thước:</b> tối thiểu khoảng 2 x 2 cm cho danh thiếp; khoảng cách quét xa bao nhiêu thì mã cần to khoảng một phần mười khoảng cách đó (quét từ 1 m thì mã khoảng 10 cm).</li>
<li><b>Màu:</b> mã đậm trên nền sáng. Tránh mã màu nhạt hoặc nền có hoa văn.</li>
<li><b>Viền trắng:</b> giữ khoảng trắng xung quanh mã, đừng để chữ, hình dính sát.</li>
<li><b>Ghi chú bên cạnh:</b> “Quét để xem thực đơn”, “Quét để chat Zalo”. Khách biết lợi ích mới quét.</li>
<li><b>Mặt kính, giấy bóng:</b> dễ lóa đèn, nên in giấy mờ hoặc dán nghiêng tránh đèn.</li>
</ul>

<h2>4. Mẹo: dùng một đường link cố định</h2>
<p>Nếu in mã dẫn thẳng tới một file ảnh thực đơn, mỗi lần đổi giá bạn phải in lại. Hãy để mã dẫn tới <b>trang web của cửa hàng</b>; khi đổi giá chỉ cần sửa trang web, mã đã in vẫn dùng tốt. Đây cũng là lý do nhiều quán chuyển sang thực đơn online trên website.</p>
""" + "{RELATED}{CTA}</article>"

HUB = "<article><h1>Hướng dẫn cho chủ cửa hàng: làm web, lên Google, bán hàng online</h1>" \
      "<p class=\"lead\">Các bài viết ngắn, dễ làm theo, giúp cửa hàng nhỏ ở Thái Nguyên và khắp Việt Nam có thêm khách từ Internet mà không tốn nhiều tiền.</p>" \
      "<div class=\"grid\">" + "".join(
          f'<a class="card demo" href="{p}"><b>{t}</b><span style="color:var(--brand-d);font-weight:600">Đọc bài →</span></a>' for p, t in HD_LIST) + \
      '<a class="card demo" href="/tao-ma-qr/"><b>Công cụ tạo mã QR miễn phí</b><span>Website, Zalo, Wi-Fi, gọi điện. Tải PNG để in.</span></a>' \
      '<a class="card demo" href="/kien-thuc-bao-mat/"><b>Kiến thức Crypto và bảo mật</b><span>SHA-256, máy tính lượng tử, mã hóa website.</span></a>' \
      "</div>{CTA}</article>"

# ---------- Công cụ tạo mã QR ----------
QR = f"""<article>
<h1>Tạo mã QR miễn phí: Website, Zalo, Wi-Fi, Gọi điện</h1>
<p class="lead">Nhập thông tin, mã QR hiện ngay. Tải ảnh PNG chất lượng cao để in lên biển hiệu, thực đơn, danh thiếp. Không cần đăng ký, không giới hạn, dữ liệu không rời khỏi máy bạn.</p>
<div class="qrbox">
<form id="qr" class="quote" onsubmit="return false">
<label class="full">Loại mã<select id="t">
<option value="url">Website / đường link</option><option value="zalo">Zalo (số điện thoại)</option>
<option value="wifi">Wi-Fi</option><option value="tel">Gọi điện</option><option value="text">Văn bản</option></select></label>
<label class="full f-url">Đường link<input id="url" value="https://frogvu.com/" inputmode="url"></label>
<label class="full f-zalo f-tel" hidden>Số điện thoại<input id="phone" inputmode="tel" placeholder="VD: 0912345678"></label>
<label class="f-wifi" hidden>Tên Wi-Fi<input id="ssid" placeholder="VD: Quan Ca Phe ABC"></label>
<label class="f-wifi" hidden>Mật khẩu<input id="pass"></label>
<label class="f-wifi" hidden>Bảo mật<select id="enc"><option value="WPA">WPA/WPA2</option><option value="WEP">WEP</option><option value="nopass">Không mật khẩu</option></select></label>
<label class="full f-text" hidden>Nội dung<textarea id="txt" placeholder="Nhập chữ bất kỳ"></textarea></label>
<label>Màu mã<input id="fg" type="color" value="#0e1a2b"></label>
<label>Chữ dưới mã (tùy chọn)<input id="cap" placeholder="VD: Quét để xem thực đơn"></label>
</form>
<div class="qrout"><canvas id="cv" width="600" height="660" aria-label="Mã QR"></canvas>
<div><button class="btn" id="dl" type="button">Tải ảnh PNG</button><button class="btn ghost" id="cp" type="button">Chép nội dung</button></div>
<p class="muted" id="info" style="font-size:13px"></p></div>
</div>
<h2>Mẹo in mã QR</h2>
<ul><li>Quét thử bằng 2 điện thoại trước khi in nhiều.</li><li>Mã đậm trên nền sáng, chừa viền trắng xung quanh.</li><li>Quét từ xa 1 m thì mã nên rộng khoảng 10 cm.</li></ul>
<p>Xem hướng dẫn đầy đủ: <a href="/huong-dan/tao-ma-qr-cho-cua-hang/">Cách tạo mã QR cho cửa hàng</a>.</p>
{{CTA}}
</article>
<style>.qrbox{{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:24px;align-items:start}}@media (max-width:760px){{.qrbox{{grid-template-columns:1fr}}}}
.qrout{{text-align:center}}#cv{{width:100%;max-width:300px;height:auto;border:1px solid var(--line);border-radius:12px;background:#fff}}[hidden]{{display:none!important}}</style>
<script src="/tao-ma-qr/qrcode.js"></script>
<script>
(function(){{
var $=function(i){{return document.getElementById(i)}},cv=$('cv'),cx=cv.getContext('2d');
qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];
function esc(s){{return s.replace(/([\\\\;,:"])/g,'\\\\$1')}}
function data(){{var t=$('t').value,p=$('phone').value.replace(/[^0-9+]/g,'');
 if(t==='url')return $('url').value.trim();
 if(t==='zalo')return p?'https://zalo.me/'+p:'';
 if(t==='tel')return p?'tel:'+p:'';
 if(t==='wifi')return $('ssid').value?'WIFI:T:'+$('enc').value+';S:'+esc($('ssid').value)+';'+($('enc').value==='nopass'?'':'P:'+esc($('pass').value)+';')+';':'';
 return $('txt').value;}}
function show(){{var t=$('t').value;document.querySelectorAll('#qr [class*="f-"]').forEach(function(el){{el.hidden=!el.classList.contains('f-'+t)}});}}
function draw(){{var d=data(),cap=$('cap').value.trim(),H=cap?660:600;cv.height=H;cx.fillStyle='#fff';cx.fillRect(0,0,600,H);
 if(!d){{$('info').textContent='Nhập thông tin để tạo mã.';return}}
 var q=qrcode(0,'M');q.addData(d);q.make();var n=q.getModuleCount(),m=4,s=Math.floor(600/(n+2*m)),o=Math.floor((600-s*n)/2);
 cx.fillStyle=$('fg').value;for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))cx.fillRect(o+c*s,o+r*s,s,s);
 if(cap){{cx.fillStyle='#0e1a2b';cx.font='bold 30px "Be Vietnam Pro",Arial,sans-serif';cx.textAlign='center';cx.fillText(cap,300,630)}}
 $('info').textContent='Nội dung mã: '+d;}}
['t','url','phone','ssid','pass','enc','txt','fg','cap'].forEach(function(i){{$(i).addEventListener('input',function(){{show();draw()}})}});
$('dl').addEventListener('click',function(){{var a=document.createElement('a');a.download='ma-qr-frogvu.png';a.href=cv.toDataURL('image/png');a.click()}});
$('cp').addEventListener('click',function(){{try{{navigator.clipboard.writeText(data())}}catch(e){{}}}});
show();draw();
}})();
</script>"""

QR_LD = [{"@context": "https://schema.org", "@type": "WebApplication", "name": "Tạo mã QR miễn phí - Frogvu", "url": SITE + "/tao-ma-qr/",
          "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any", "inLanguage": "vi-VN",
          "offers": {"@type": "Offer", "price": "0", "priceCurrency": "VND"}}]

_cta = cta()
D1 = "Chi phí làm website cho cửa hàng nhỏ năm 2026: tên miền, hosting, công thiết kế, phí năm sau. 5 câu cần hỏi trước khi trả tiền để không bị phát sinh."
D2 = "Hướng dẫn từng bước tạo Google Business Profile miễn phí để cửa hàng hiện trên Google Maps: tạo hồ sơ, xác minh bằng video, mẹo lên top, lỗi hay gặp."
D3 = "Cách tạo mã QR cho cửa hàng miễn phí: mã dẫn tới website, Zalo, Wi-Fi, gọi điện. Kích thước, màu sắc, mẹo in để khách quét được ngay."
PAGES += [
    ("/huong-dan/", "Hướng dẫn cho chủ cửa hàng: làm web, Google Maps, mã QR | Frogvu",
     "Bài hướng dẫn dễ hiểu cho cửa hàng nhỏ: giá làm website, đưa cửa hàng lên Google Maps, tạo mã QR Zalo và Wi-Fi miễn phí.",
     HUB.replace("{CTA}", _cta), [{"@context": "https://schema.org", "@type": "CollectionPage", "name": "Hướng dẫn cho chủ cửa hàng", "url": SITE + "/huong-dan/"}], "Hướng dẫn", "0.7"),
    (HD_LIST[0][0], "Giá thiết kế website 2026 bao nhiêu? Chi phí cho cửa hàng nhỏ | Frogvu", D1,
     B1.replace("{RELATED}", related(HD_LIST[0][0])).replace("{CTA}", _cta), article_ld(HD_LIST[0][0], HD_LIST[0][1], D1), "Hướng dẫn", "0.8"),
    (HD_LIST[1][0], "Cách đưa cửa hàng lên Google Maps miễn phí 2026 (từng bước) | Frogvu", D2,
     B2.replace("{RELATED}", related(HD_LIST[1][0])).replace("{CTA}", _cta), article_ld(HD_LIST[1][0], HD_LIST[1][1], D2), "Hướng dẫn", "0.8"),
    (HD_LIST[2][0], "Cách tạo mã QR cho cửa hàng: Zalo, website, Wi-Fi | Frogvu", D3,
     B3.replace("{RELATED}", related(HD_LIST[2][0])).replace("{CTA}", _cta), article_ld(HD_LIST[2][0], HD_LIST[2][1], D3), "Hướng dẫn", "0.7"),
    ("/tao-ma-qr/", "Tạo mã QR miễn phí: Website, Zalo, Wi-Fi, Gọi điện, tải PNG | Frogvu",
     "Công cụ tạo mã QR miễn phí, không cần đăng ký: link website, Zalo, Wi-Fi, số điện thoại, văn bản. Đổi màu, thêm chữ, tải ảnh PNG để in.",
     QR.replace("{CTA}", _cta), QR_LD, "Tạo mã QR", "0.8"),
]
