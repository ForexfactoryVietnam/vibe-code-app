# Tạo 5 bài viết SEO + trang mục lục cho game Chùa Ếch (https://frogvu.com/chua-ech/).
# Chạy: python3 tao_bai.py <thư mục xuất>   → <xuất>/chua-ech/<slug>/index.html
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from khung import *  # noqa

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")

BAI = [
    ("/chua-ech/go-mo-online/", "Gõ mõ online miễn phí trên điện thoại: tích công đức với Chùa Ếch"),
    ("/chua-ech/choi-tren-telegram/", "Cách chơi game Chùa Ếch trên Telegram (Mini App @ChuaEchFrogBot)"),
    ("/chua-ech/huong-dan-choi/", "Hướng dẫn chơi Chùa Ếch từ A đến Z: nhiệm vụ, quẻ, chăm chùa, mẹo lên Bảng Vàng"),
    ("/chua-ech/lich-ram-mung-mot/", "Lịch Rằm, Mùng Một 2027 và những điều nên biết khi đi chùa"),
    ("/chua-ech/go-mo-thu-gian/", "Gõ mõ 5 phút mỗi ngày: cách thư giãn, tập chánh niệm tại nhà"),
]


def related(cur):
    li = "".join(f'<li><a href="{p}">{t}</a></li>' for p, t in BAI if p != cur)
    return f'<h2>Đọc thêm về Chùa Ếch</h2><ul>{li}<li><a href="{GAME}">Chơi game Chùa Ếch Đào Coin</a></li></ul>'


def head(path, title, quick, toc):
    t = "".join(f'<li><a href="#{a}">{b}</a></li>' for a, b in toc)
    return (crumb_html(title) + f"<article><h1>{title}</h1>" + AUTHOR_HTML.replace("</p>", " · Cập nhật 12/2026</p>")
            + answer(quick) + f'<nav class="toc" aria-label="Mục lục"><b>Trong bài này</b><ol>{t}</ol></nav>')


def tail(path, faq):
    return faq_html(faq) + game_cta() + related(path) + DISCLAIMER + "</article>"


# ---------------- Bài 1: gõ mõ online ----------------
P1, T1 = BAI[0]
F1 = [
    ("Gõ mõ online có mất tiền không?", "Trong Chùa Ếch thì không. Bạn mở trang frogvu.com/chua-ech/ trên trình duyệt là gõ được ngay, không cần tải app, không cần nạp tiền."),
    ("Gõ mõ online có được tính công đức thật không?", "Công đức thật đến từ việc làm tốt và tâm của mỗi người, không đến từ một con số trên màn hình. Số công đức trong game là điểm để vui và để nhắc mình dành vài phút tĩnh lại."),
    ("Có gõ mõ online trên máy tính được không?", "Được. Trên máy tính bạn bấm chuột vào Sư Thầy Ếch hoặc nhấn phím Space để gõ."),
    ("Vì sao không nghe thấy tiếng mõ?", "Hãy tắt chế độ im lặng của điện thoại, tăng âm lượng và chạm vào màn hình một lần để trình duyệt cho phép phát âm thanh."),
]
D1 = "Gõ mõ online miễn phí ngay trên điện thoại hoặc máy tính, có tiếng mõ thật, đếm công đức, nhạc thiền. Hướng dẫn gõ mõ ảo với game Chùa Ếch, không cần tải app."
B1 = head(P1, T1, "Muốn gõ mõ online, bạn mở <a href=\"/chua-ech/\">frogvu.com/chua-ech</a> trên điện thoại hoặc máy tính rồi chạm vào Sư Thầy Ếch (hoặc nhấn phím Space). Mỗi tiếng mõ được đếm thành công đức, có âm thanh và rung nhẹ. Game miễn phí, không cần tải app hay đăng ký.",
          [("la-gi", "Gõ mõ online là gì?"), ("cach-go", "Cách gõ mõ online với Chùa Ếch"), ("vi-sao", "Vì sao nhiều người thích gõ mõ ảo"), ("so-sanh", "Gõ mõ online và mõ thật"), ("luu-y", "Vài lưu ý để gõ mõ có ý nghĩa")]) + f"""
<h2 id="la-gi">Gõ mõ online là gì?</h2>
<p>Ở chùa, tiếng mõ gỗ giữ nhịp cho người tụng kinh, giúp tâm không bị trôi đi. Gõ mõ online (còn gọi là mõ ảo, gõ mõ điện tử) mang cảm giác đó lên màn hình: mỗi lần chạm là một tiếng “cốc” vang lên, kèm con số công đức tăng dần. Trào lưu này nổi lên vì nó đơn giản, ai cũng làm được, và cho người ta vài giây dừng lại giữa một ngày bận rộn.</p>
<p>Chùa Ếch là phiên bản gõ mõ online do FrogVu làm cho người Việt. Thay vì một chiếc mõ trơn, bạn gõ mõ cùng <b>Sư Thầy Ếch</b> trong một ngôi chùa nhỏ có đèn lồng, cây bồ đề, nhạc thiền, và một Bảng Vàng để xem hôm nay ai chăm chỉ nhất.</p>

<h2 id="cach-go">Cách gõ mõ online với Chùa Ếch</h2>
<ol class="steps">
<li><b>Mở game.</b> Vào <a href="{GAME}">frogvu.com/chua-ech/</a> bằng Chrome, Safari, Cốc Cốc hay bất kỳ trình duyệt nào. Nếu dùng Telegram, mở bot <a href="{BOT}" rel="noopener" target="_blank">@ChuaEchFrogBot</a>.</li>
<li><b>Bật âm thanh.</b> Tắt chế độ im lặng để nghe tiếng mõ. Tiếng mõ được tạo trực tiếp bằng Web Audio nên tải rất nhanh, kể cả khi mạng yếu.</li>
<li><b>Chạm vào Sư Thầy Ếch.</b> Mỗi lần chạm là một tiếng mõ và một phần công đức. Trên máy tính, nhấn phím <b>Space</b>.</li>
<li><b>Gõ theo nhịp.</b> Gõ đều tay sẽ có combo; gõ đúng nhịp còn được “Perfect” nhân thêm công đức. Không cần gõ thật nhanh, cứ đều và thả lỏng.</li>
<li><b>Ghi danh nếu muốn lưu điểm.</b> Đặt tên và mật khẩu (hoặc tự đăng nhập trong Telegram) để công đức được lưu lên máy chủ và hiện trên Bảng Vàng.</li>
</ol>

<h2 id="vi-sao">Vì sao nhiều người thích gõ mõ ảo</h2>
<ul>
<li><b>Một khoảng nghỉ ngắn.</b> Gõ mõ vài chục tiếng trong lúc chờ xe, nghỉ trưa hay trước khi ngủ giúp mình rời khỏi màn hình tin tức và mạng xã hội một chút.</li>
<li><b>Âm thanh dễ chịu.</b> Tiếng gỗ khô, đều đặn là loại âm thanh nhiều người thấy thư thái. Chùa Ếch có thêm nhạc thiền tự sinh, bật bằng nút 🎵.</li>
<li><b>Có chút vui.</b> Con số công đức tăng lên, danh hiệu đổi dần, Sư Thầy Ếch “tiến hóa” qua từng cấp. Cảm giác tiến bộ nhỏ mỗi ngày giúp mình muốn quay lại.</li>
<li><b>Đi cùng bạn bè.</b> Bạn có thể mời bạn vào chùa, thắp hương hộ nhau và cùng đua trên Bảng Vàng theo ngày, tuần.</li>
</ul>

<h2 id="so-sanh">Gõ mõ online và mõ thật</h2>
<table><thead><tr><th></th><th>Mõ gỗ thật</th><th>Gõ mõ online (Chùa Ếch)</th></tr></thead><tbody>
<tr><td>Chi phí</td><td>Phải mua mõ, dùi</td><td>Miễn phí</td></tr>
<tr><td>Âm thanh</td><td>Tiếng gỗ thật, vang to</td><td>Tiếng mõ tổng hợp, chỉnh được âm lượng, đeo tai nghe được</td></tr>
<tr><td>Nơi dùng</td><td>Ở nhà, ở chùa</td><td>Mọi nơi có điện thoại</td></tr>
<tr><td>Đếm số</td><td>Phải tự nhớ hoặc dùng chuỗi hạt</td><td>Tự đếm, lưu lại theo ngày</td></tr>
<tr><td>Ý nghĩa nghi lễ</td><td>Dùng trong tụng niệm</td><td>Chủ yếu để thư giãn, giải trí</td></tr>
</tbody></table>
<p>Hai thứ không thay thế nhau. Nếu bạn tụng kinh ở nhà, mõ gỗ vẫn là lựa chọn đúng. Gõ mõ online hợp với những lúc bạn chỉ có chiếc điện thoại trong tay và muốn tĩnh lại một chút.</p>

<h2 id="luu-y">Vài lưu ý để gõ mõ có ý nghĩa</h2>
<ul>
<li>Gõ chậm và để ý hơi thở, đừng biến nó thành cuộc thi bấm nhanh làm mỏi tay.</li>
<li>Đặt giới hạn: 5 đến 10 phút là đủ. Gõ mõ để nghỉ ngơi, không phải để dán mắt vào màn hình thêm.</li>
<li>Nhớ rằng con số trong game chỉ là điểm vui. Công đức thật là những việc tốt bạn làm ngoài đời.</li>
</ul>
<p>Nếu muốn thử cách gõ mõ kết hợp hít thở, đọc tiếp bài <a href="/chua-ech/go-mo-thu-gian/">Gõ mõ 5 phút mỗi ngày</a>.</p>
""" + tail(P1, F1)

# ---------------- Bài 2: Telegram ----------------
P2, T2 = BAI[1]
F2 = [
    ("Chơi Chùa Ếch trên Telegram có phải cài thêm gì không?", "Không. Bạn chỉ cần ứng dụng Telegram. Game là một Mini App, mở ngay trong Telegram như một trang web."),
    ("Điểm trên Telegram và trên web có chung không?", "Trên Telegram bạn được tự đăng nhập bằng tài khoản Telegram. Trên web, tài khoản ghi danh bằng tên và mật khẩu là một tài khoản riêng, nên điểm của hai cách đăng nhập này không tự gộp với nhau."),
    ("Bot @ChuaEchFrogBot có đọc tin nhắn của tôi không?", "Không. Khi mở Mini App, game chỉ nhận thông tin cơ bản Telegram gửi kèm (mã người dùng, tên hiển thị) để tạo tài khoản và xếp hạng. Máy chủ kiểm tra chữ ký của Telegram để chắc chắn dữ liệu là thật."),
    ("Làm sao mời bạn chơi qua Telegram?", "Trong game, vào phần mời bạn để lấy link mời riêng rồi gửi cho bạn bè. Khi bạn bè mở link và vào game, cả hai được tính vào Vòng Tròn Thiện Duyên."),
]
D2 = "Hướng dẫn chơi game Chùa Ếch trên Telegram từng bước: tìm bot @ChuaEchFrogBot, mở Mini App, tự đăng nhập, mời bạn bè. Miễn phí, không cần tải app riêng."
B2 = head(P2, T2, "Để chơi Chùa Ếch trên Telegram, bạn tìm bot <a href=\"https://t.me/ChuaEchFrogBot\" rel=\"noopener\" target=\"_blank\">@ChuaEchFrogBot</a>, bấm Start rồi bấm nút 🐸 Gõ Mõ ở góc dưới. Game mở toàn màn hình ngay trong Telegram, tự đăng nhập bằng tài khoản Telegram của bạn và lưu điểm lên Bảng Vàng. Không cần tải app riêng.",
          [("vi-sao", "Vì sao chơi trên Telegram tiện hơn"), ("buoc", "Các bước mở game trên Telegram"), ("dang-nhap", "Tự đăng nhập và lưu điểm"), ("moi-ban", "Mời bạn bè qua Telegram"), ("loi", "Lỗi hay gặp và cách xử lý")]) + f"""
<h2 id="vi-sao">Vì sao chơi trên Telegram tiện hơn</h2>
<p>Telegram cho phép chạy “Mini App”: một trang web mở ngay bên trong ứng dụng, có nút bấm và giao diện toàn màn hình như app thật. Chùa Ếch tận dụng điều đó, nên bạn được:</p>
<ul>
<li><b>Không cần nhớ địa chỉ web.</b> Bot nằm sẵn trong danh sách chat, mở lúc nào cũng được.</li>
<li><b>Không cần tạo mật khẩu.</b> Telegram xác nhận bạn là ai, game tự tạo tài khoản.</li>
<li><b>Dễ rủ bạn.</b> Link mời gửi thẳng vào nhóm chat, bạn bè bấm là vào chùa.</li>
<li><b>Nhẹ máy.</b> Không chiếm thêm bộ nhớ như một app tải về.</li>
</ul>

<h2 id="buoc">Các bước mở game trên Telegram</h2>
<ol class="steps">
<li>Mở Telegram trên điện thoại hoặc máy tính. Chưa có thì tải Telegram từ App Store hoặc Google Play.</li>
<li>Gõ <b>@ChuaEchFrogBot</b> vào ô tìm kiếm, hoặc bấm thẳng vào <a href="{BOT}" rel="noopener" target="_blank">t.me/ChuaEchFrogBot</a>. Bot có tên hiển thị “Chùa Ếch FrogVu”.</li>
<li>Bấm <b>Start</b> (Bắt đầu) để mở cuộc trò chuyện với bot.</li>
<li>Bấm nút <b>🐸 Gõ Mõ</b> ở góc dưới bên trái ô chat. Game mở toàn màn hình.</li>
<li>Chạm vào Sư Thầy Ếch để bắt đầu gõ mõ. Lần đầu sẽ có màn hình chào, bấm vào là vào chùa.</li>
</ol>
<div class="note"><b>Mẹo:</b> Ghim cuộc trò chuyện với bot lên đầu danh sách chat để mỗi ngày mở nhanh, thắp hương giữ chuỗi ngày và nhận phần đào tự động.</div>

<h2 id="dang-nhap">Tự đăng nhập và lưu điểm</h2>
<p>Khi mở trong Telegram, game nhận thông tin đăng nhập do Telegram ký sẵn. Máy chủ của FrogVu kiểm tra chữ ký này trước khi tạo tài khoản, nên người khác không giả danh bạn được. Công đức của bạn được đồng bộ lên máy chủ vài giây một lần và hiện trên <b>Bảng Vàng</b> theo ba mốc: Hôm nay, Tuần và Mọi lúc.</p>
<p>Nếu bạn từng chơi trên web bằng tên và mật khẩu, đó là một tài khoản riêng. Hãy chọn một cách chơi chính để điểm dồn vào một chỗ.</p>

<h2 id="moi-ban">Mời bạn bè qua Telegram</h2>
<p>Trong game có phần <b>Vòng Tròn Thiện Duyên</b>. Bạn lấy link mời riêng, gửi vào nhóm chat hoặc cho từng người. Mỗi người bạn mở link và vào game đều được ghi nhận thật trên máy chủ, giúp bạn tăng tốc độ đào điểm, mở thêm lượt mini-game và làm được các nhiệm vụ mời bạn. Người mời và người được mời còn có thể vào <b>Am Tu</b> để thắp hương hộ nhau mỗi ngày.</p>

<h2 id="loi">Lỗi hay gặp và cách xử lý</h2>
<table><thead><tr><th>Hiện tượng</th><th>Cách xử lý</th></tr></thead><tbody>
<tr><td>Không thấy nút 🐸 Gõ Mõ</td><td>Cập nhật Telegram lên bản mới nhất, đóng rồi mở lại cuộc trò chuyện với bot.</td></tr>
<tr><td>Game trắng màn hình</td><td>Kiểm tra mạng, kéo xuống để tải lại, hoặc đóng Mini App rồi mở lại.</td></tr>
<tr><td>Không có tiếng mõ</td><td>Tắt chế độ im lặng, tăng âm lượng, chạm vào màn hình một lần để cho phép âm thanh.</td></tr>
<tr><td>Không vào được Telegram</td><td>Bạn vẫn chơi được bản web tại <a href="{GAME}">frogvu.com/chua-ech/</a>.</td></tr>
</tbody></table>
""" + tail(P2, F2)

# ---------------- Bài 3: hướng dẫn chơi ----------------
P3, T3 = BAI[2]
F3 = [
    ("Chơi Chùa Ếch có cần đăng ký không?", "Không bắt buộc. Bạn gõ mõ được ngay. Ghi danh (tên + mật khẩu, hoặc tự đăng nhập trong Telegram) chỉ cần khi muốn lưu điểm lên máy chủ và hiện trên Bảng Vàng."),
    ("Tắt game thì có còn được cộng điểm không?", "Có. Chùa tự đào điểm theo giờ, lúc quay lại bạn nhận phần đã tích. Tuy vậy máy chủ có giới hạn cho mỗi lần đồng bộ để công bằng với mọi người."),
    ("Hồ Sen trong game là gì?", "Hồ Sen là chỗ gửi điểm $FROG để nhận thêm điểm theo thời gian, giống một trò chơi tiết kiệm. Mọi thứ chỉ là điểm trong game, không phải đầu tư và không có tiền thật."),
    ("Ủng hộ qua Hòm Công Đức có được thêm điểm không?", "Không. Hòm Công Đức là mã QR để ai quý game có thể mời FrogVu ly cà phê. Ủng hộ hoàn toàn tự nguyện, không cộng điểm và không ảnh hưởng thứ hạng."),
    ("Gian lận bằng auto click có được không?", "Máy chủ giới hạn số điểm tối đa mỗi lần đồng bộ theo thời gian thực, nên auto click không giúp vượt lên được. Hãy chơi thong thả cho vui."),
]
D3 = "Hướng dẫn chơi game Chùa Ếch Đào Coin đầy đủ: gõ mõ, đào tự động, nhiệm vụ, gieo quẻ, thắp hương, tưới cây bồ đề, đèn hoa đăng, mini-game, mời bạn và mẹo lên Bảng Vàng."
B3 = head(P3, T3, "Chùa Ếch chơi theo vòng lặp đơn giản: chạm Sư Thầy Ếch để gõ mõ lấy công đức ($FROG), để chùa tự đào điểm khi vắng mặt, mỗi ngày thắp hương, tưới cây bồ đề, làm nhiệm vụ và gieo quẻ để nhận thưởng thêm. Mời bạn bè giúp đào nhanh hơn. Điểm cao sẽ lên Bảng Vàng ngày, tuần.",
          [("bat-dau", "Bắt đầu trong 1 phút"), ("go-mo", "Gõ mõ, combo và nhịp Perfect"), ("hang-ngay", "Việc nên làm mỗi ngày"), ("phap-bao", "Pháp Bảo & Quẻ, nhiệm vụ, Hồ Sen"), ("mini-game", "Mini-game ở sảnh chùa"), ("ban-be", "Bạn bè và Am Tu"), ("meo", "Mẹo lên Bảng Vàng")]) + f"""
<h2 id="bat-dau">Bắt đầu trong 1 phút</h2>
<ol class="steps">
<li>Mở <a href="{GAME}">frogvu.com/chua-ech/</a> (hoặc bot <a href="{BOT}" rel="noopener" target="_blank">@ChuaEchFrogBot</a> trên Telegram).</li>
<li>Xem màn hình chào, nhận pháp danh của ngày, bấm để vào chùa.</li>
<li>Chạm vào Sư Thầy Ếch vài lần để quen tay.</li>
<li>Bấm <b>Ghi danh</b>, đặt tên và mật khẩu để lưu điểm. Trên Telegram bước này tự động.</li>
</ol>

<h2 id="go-mo">Gõ mõ, combo và nhịp Perfect</h2>
<p>Mỗi lần chạm (hoặc nhấn Space trên máy tính) là một tiếng mõ. Gõ liên tục sẽ lên combo. Khi bạn gõ đều theo nhịp, game báo <b>Perfect</b> và nhân công đức lên từ 3 đến 5 lần cho tiếng mõ đó. Bí quyết là giữ nhịp đều, không phải gõ thật nhanh.</p>
<p>Thỉnh thoảng sẽ có <b>mưa lộc</b> rơi xuống màn hình trong khoảng 15 giây, chạm vào đồng xu để hứng thêm. Thi thoảng <b>Tâm Ma</b> (hoặc Ếch Ngủ Gật) xuất hiện trong 15 giây: chạm kịp để hàng phục và được gõ mõ nhân đôi trong 5 phút.</p>
<p>Tổng công đức càng nhiều, Sư Thầy Ếch càng “tiến hóa” qua các cấp, có cả cấp cuối dành cho người thật kiên trì. Bầu trời trong chùa đổi ngày, đêm theo giờ Việt Nam.</p>

<h2 id="hang-ngay">Việc nên làm mỗi ngày</h2>
<table><thead><tr><th>Việc</th><th>Cách làm</th><th>Lợi ích</th></tr></thead><tbody>
<tr><td>Thắp hương</td><td>Vào tab chăm chùa, thắp một nén mỗi ngày</td><td>Giữ chuỗi ngày liên tiếp, thưởng lớn hơn ở ngày thứ 3 và thứ 7</td></tr>
<tr><td>Tưới cây bồ đề</td><td>Tưới, chờ vài giờ rồi tưới tiếp</td><td>Tưới đủ thì thu hoạch thưởng và danh hiệu</td></tr>
<tr><td>Thả đèn hoa đăng</td><td>Viết một điều ước ngắn, thả xuống hồ</td><td>Mọi người thả tim cho nhau, cả hai cùng được thưởng</td></tr>
<tr><td>Nhiệm vụ hằng ngày</td><td>Xem danh sách nhiệm vụ trong game</td><td>Thưởng điểm và lên danh hiệu</td></tr>
<tr><td>Quay lại nhận đào</td><td>Mở game vài lần trong ngày</td><td>Nhận điểm chùa tự đào khi bạn vắng mặt</td></tr>
</tbody></table>
<p>Game còn hiện lịch âm hôm nay và nhắc ngày Rằm, Mùng Một. Xem thêm <a href="/chua-ech/lich-ram-mung-mot/">lịch Rằm, Mùng Một 2027</a>.</p>

<h2 id="phap-bao">Pháp Bảo & Quẻ, nhiệm vụ, Hồ Sen</h2>
<ul>
<li><b>Gieo quẻ linh xăm:</b> lắc quẻ để nhận lộc may mắn. Quẻ chỉ mang tính vui, đừng coi là lời phán thật.</li>
<li><b>Nhiệm vụ theo dõi kênh:</b> theo dõi các kênh của FrogVu (YouTube, TikTok, Telegram...) để nhận điểm.</li>
<li><b>Nhiệm vụ mời bạn:</b> mời 1, 3, 8 người để nhận thưởng. Thưởng này vào “Lộc Khóa” và mở dần trong 7 ngày.</li>
<li><b>Hồ Sen:</b> gửi điểm vào hồ để nhận thêm điểm theo giờ. Đây chỉ là cơ chế điểm trong game.</li>
</ul>

<h2 id="mini-game">Mini-game ở sảnh chùa</h2>
<ul>
<li><b>Lắc Ống Xăm:</b> lắc điện thoại (hoặc vuốt nếu máy không có cảm biến) để rút xăm.</li>
<li><b>Thả Cá Vũ Môn:</b> thả cá chép vượt Vũ Môn.</li>
<li><b>Vòng Quay Bát Quái:</b> cứ 100 tiếng mõ được một lượt quay.</li>
</ul>
<p>Mỗi ngày có vài lượt miễn phí, và mỗi người bạn đã mời cho thêm một lượt. Game không ép xem quảng cáo để lấy lượt.</p>

<h2 id="ban-be">Bạn bè và Am Tu</h2>
<p>Người mời và người được mời trở thành bạn trong <b>Am Tu</b>. Mỗi ngày hai bên có thể <b>thắp hương hộ</b> nhau để cùng nhận thưởng. Có cả trò “bắt Cóc Vàng” lấy một phần nhỏ công đức hôm nay của bạn mình (có giới hạn, mỗi người chỉ bị bắt vài lần một ngày), nên nhớ vào chùa thường xuyên.</p>

<h2 id="meo">Mẹo lên Bảng Vàng</h2>
<ol>
<li>Ghi danh sớm, vì chỉ điểm đã đồng bộ lên máy chủ mới được xếp hạng.</li>
<li>Thắp hương liên tục 7 ngày để nhận mốc thưởng lớn.</li>
<li>Tập gõ đúng nhịp để ăn Perfect thay vì bấm loạn.</li>
<li>Mời vài người bạn thật, vừa tăng tốc độ đào vừa có người thắp hương hộ.</li>
<li>Xem Bảng Vàng “Hôm nay” để biết cần bao nhiêu điểm nữa là vào top.</li>
</ol>
""" + tail(P3, F3)

# ---------------- Bài 4: lịch Rằm, Mùng Một ----------------
P4, T4 = BAI[3]
# Ngày tính bằng thuật toán lịch âm Việt Nam (múi giờ +7) giống hệt fv-giao-dien.js trong game.
LICH = [
    ("Tháng 11 Bính Ngọ", "", "T4, 23/12/2026"),
    ("Tháng Chạp Bính Ngọ", "T6, 08/01/2027", "T6, 22/01/2027"),
    ("Tháng Giêng Đinh Mùi", "T7, 06/02/2027 (Tết Nguyên Đán)", "T7, 20/02/2027 (Rằm tháng Giêng)"),
    ("Tháng 2", "T2, 08/03/2027", "T2, 22/03/2027"),
    ("Tháng 3", "T4, 07/04/2027", "T4, 21/04/2027"),
    ("Tháng 4", "T5, 06/05/2027", "T5, 20/05/2027 (Rằm tháng Tư)"),
    ("Tháng 5", "T7, 05/06/2027", "T7, 19/06/2027"),
    ("Tháng 6", "CN, 04/07/2027", "CN, 18/07/2027"),
    ("Tháng 7", "T2, 02/08/2027", "T2, 16/08/2027 (Rằm tháng Bảy, Vu Lan)"),
    ("Tháng 8", "T4, 01/09/2027", "T4, 15/09/2027 (Trung Thu)"),
    ("Tháng 9", "T5, 30/09/2027", "T5, 14/10/2027"),
    ("Tháng 10", "T6, 29/10/2027", "T6, 12/11/2027"),
    ("Tháng 11", "CN, 28/11/2027", "CN, 12/12/2027"),
    ("Tháng Chạp", "T3, 28/12/2027", "T3, 11/01/2028"),
]
ROWS = "".join(f"<tr><td>{a}</td><td>{b or '(đã qua)'}</td><td>{c}</td></tr>" for a, b, c in LICH)
F4 = [
    ("Rằm tháng Giêng 2027 là ngày nào?", "Rằm tháng Giêng năm Đinh Mùi rơi vào thứ Bảy, ngày 20/02/2027 dương lịch."),
    ("Tết Nguyên Đán 2027 là ngày nào?", "Mùng Một Tết Đinh Mùi là thứ Bảy, ngày 06/02/2027 dương lịch."),
    ("Rằm tháng Bảy 2027 (Vu Lan) là ngày nào?", "Rằm tháng Bảy năm Đinh Mùi là thứ Hai, ngày 16/08/2027 dương lịch."),
    ("Đi chùa ngày Rằm nên mặc gì?", "Nên mặc quần áo kín đáo, màu nhã, tránh váy ngắn, áo hở vai. Đi giày dép dễ tháo vì nhiều chùa yêu cầu để dép ngoài khi vào chính điện."),
    ("Không đi chùa được thì làm gì vào ngày Rằm?", "Bạn có thể thắp hương ở nhà, ăn chay, làm một việc tốt, hoặc dành vài phút tĩnh tâm. Trong Chùa Ếch, game nhắc ngày Rằm và Mùng Một để bạn ghé chùa ảo thắp một nén hương."),
]
D4 = "Lịch Rằm, Mùng Một năm 2027 (Đinh Mùi) đổi sang dương lịch: Tết, Rằm tháng Giêng, Vu Lan, Trung Thu. Kèm lưu ý khi đi chùa: trang phục, lễ vật, cách cư xử."
B4 = head(P4, T4, "Năm 2027 (Đinh Mùi): Mùng Một Tết là thứ Bảy 06/02/2027, Rằm tháng Giêng là thứ Bảy 20/02/2027, Rằm tháng Bảy (Vu Lan) là thứ Hai 16/08/2027, Trung Thu là thứ Tư 15/09/2027. Bảng đầy đủ các ngày Rằm, Mùng Một ở dưới. Khi đi chùa nên mặc kín đáo, nói nhỏ, lễ vật đơn giản.",
          [("lich", "Bảng ngày Rằm, Mùng Một 2027"), ("y-nghia", "Vì sao người Việt đi chùa ngày Rằm, Mùng Một"), ("chuan-bi", "Chuẩn bị gì khi đi chùa"), ("ung-xu", "Những điều nên tránh trong chùa"), ("o-nha", "Không đi chùa được thì sao?")]) + f"""
<h2 id="lich">Bảng ngày Rằm, Mùng Một 2027</h2>
<p>Bảng dưới đổi ngày âm lịch Việt Nam (theo múi giờ Hà Nội, UTC+7) sang dương lịch, từ cuối năm Bính Ngọ 2026 đến hết năm Đinh Mùi 2027. Năm Đinh Mùi không có tháng nhuận.</p>
<table><thead><tr><th>Tháng âm lịch</th><th>Mùng Một</th><th>Rằm (ngày 15)</th></tr></thead><tbody>{ROWS}</tbody></table>
<p class="muted" style="font-size:14px">Lịch âm Việt Nam và lịch âm Trung Quốc dùng múi giờ khác nhau nên đôi khi lệch nhau một ngày. Bảng này tính theo giờ Việt Nam. Với việc quan trọng, hãy đối chiếu thêm với lịch in hoặc nhà chùa nơi bạn đến.</p>

<h2 id="y-nghia">Vì sao người Việt đi chùa ngày Rằm, Mùng Một</h2>
<p>Mùng Một là ngày trăng non, mở đầu một tháng mới. Rằm là ngày trăng tròn, giữa tháng. Từ lâu, người Việt coi hai ngày này là dịp để dừng lại: thắp hương tổ tiên, ăn chay, lên chùa lễ Phật và nghĩ về những gì mình đã làm trong nửa tháng qua. Nhiều chùa tổ chức tụng kinh, sám hối hoặc giảng pháp vào các ngày này.</p>
<p>Bốn ngày Rằm được chú ý nhiều nhất trong năm là Rằm tháng Giêng (Tết Nguyên Tiêu), Rằm tháng Tư (lễ Phật Đản theo nhiều nơi), Rằm tháng Bảy (Vu Lan báo hiếu) và Rằm tháng Tám (Trung Thu).</p>

<h2 id="chuan-bi">Chuẩn bị gì khi đi chùa</h2>
<ul>
<li><b>Trang phục:</b> kín đáo, màu nhã. Tránh quần short, váy ngắn, áo hai dây.</li>
<li><b>Lễ vật:</b> hương, hoa tươi, trái cây là đủ. Chùa là nơi thờ Phật nên không dâng đồ mặn. Không cần mua lễ đắt tiền.</li>
<li><b>Giờ đi:</b> ngày Rằm lớn thường rất đông vào buổi tối hôm trước và sáng sớm. Nếu muốn yên tĩnh, hãy đi vào giữa buổi sáng hoặc chiều.</li>
<li><b>Tiền lẻ công đức:</b> bỏ vào hòm công đức, không nhét tiền lên tay tượng hay rải khắp nơi.</li>
</ul>

<h2 id="ung-xu">Những điều nên tránh trong chùa</h2>
<ul>
<li>Nói to, cười đùa, gọi điện thoại trong chính điện.</li>
<li>Chụp ảnh ở những nơi chùa không cho phép, đặc biệt là khi đang có lễ.</li>
<li>Đi thẳng qua cửa chính giữa (thường dành cho các nhà sư); nên đi cửa hai bên.</li>
<li>Bẻ cành, hái hoa trong khuôn viên chùa để “lấy lộc”.</li>
<li>Xin xăm, cầu khấn như một cuộc mua bán. Đi chùa là để tâm an, không phải để đổi lễ lấy lộc.</li>
</ul>

<h2 id="o-nha">Không đi chùa được thì sao?</h2>
<p>Không phải ai cũng có thời gian lên chùa đúng ngày. Bạn có thể thắp nén hương ở nhà, ăn một bữa chay, gọi điện hỏi thăm bố mẹ, hoặc làm một việc tốt nhỏ. Những việc đó có ý nghĩa không kém.</p>
<p>Nếu muốn một lời nhắc vui, <a href="{GAME}">game Chùa Ếch</a> có lịch âm ngay trong chùa và báo khi đến ngày Rằm, Mùng Một. Bạn vào thắp một nén hương ảo, gõ mõ vài phút cho tâm lắng lại. Đó là một thói quen nhỏ, không thay cho việc đi chùa thật, nhưng giúp mình nhớ đến ngày ấy.</p>
""" + tail(P4, F4)

# ---------------- Bài 5: thư giãn, chánh niệm ----------------
P5, T5 = BAI[4]
F5 = [
    ("Gõ mõ có giúp giảm căng thẳng không?", "Nhiều người thấy dễ chịu hơn khi tập trung vào một âm thanh đều và hơi thở chậm trong vài phút. Đây là cách thư giãn đơn giản, không phải phương pháp chữa bệnh. Nếu căng thẳng kéo dài, hãy tìm gặp chuyên gia sức khỏe tâm thần."),
    ("Nên gõ mõ bao lâu mỗi ngày?", "5 đến 10 phút là vừa. Quan trọng là đều đặn mỗi ngày hơn là gõ thật lâu một lần."),
    ("Không theo đạo Phật có gõ mõ được không?", "Được. Trong bài tập này, tiếng mõ chỉ là một điểm để chú ý, giống như đếm hơi thở hay nghe tiếng chuông. Ai cũng dùng được."),
    ("Gõ mõ trước khi ngủ có tốt không?", "Gõ chậm, nhỏ tiếng vài phút có thể giúp bạn chuyển sang trạng thái nghỉ. Hãy bật chế độ ban đêm, giảm độ sáng và đặt điện thoại xuống ngay sau đó."),
]
D5 = "Bài tập gõ mõ 5 phút kết hợp hít thở để thư giãn, tập chánh niệm tại nhà hoặc nơi làm việc. Hướng dẫn từng bước với game Chùa Ếch, có nhạc thiền, miễn phí."
B5 = head(P5, T5, "Bài tập: ngồi thẳng, hít vào 4 nhịp mõ, thở ra 6 nhịp mõ, lặp lại trong 5 phút, chú ý vào tiếng mõ và hơi thở. Bạn có thể dùng game <a href=\"/chua-ech/\">Chùa Ếch</a> làm chiếc mõ ảo có nhạc thiền. Đây là cách thư giãn đơn giản, không thay thế điều trị y tế.",
          [("chanh-niem", "Chánh niệm là gì, tiếng mõ giúp gì?"), ("bai-tap", "Bài tập gõ mõ 5 phút"), ("khi-nao", "Nên tập vào lúc nào"), ("chua-ech", "Dùng Chùa Ếch làm chiếc mõ ảo"), ("loi", "Những lỗi hay gặp khi mới tập")]) + f"""
<h2 id="chanh-niem">Chánh niệm là gì, tiếng mõ giúp gì?</h2>
<p>Chánh niệm, nói đơn giản, là biết rõ mình đang làm gì ngay lúc này. Khi ăn thì biết mình đang ăn, khi thở thì biết mình đang thở, thay vì để đầu óc chạy theo công việc, tin nhắn hay chuyện ngày mai.</p>
<p>Khó nhất của người mới là tâm cứ chạy lung tung. Một âm thanh đều đặn như tiếng mõ cho tâm một “chỗ neo”: mỗi khi bạn lơ đãng, tiếng “cốc” tiếp theo kéo bạn quay về. Đó là lý do trong chùa, mõ được dùng để giữ nhịp tụng kinh.</p>

<h2 id="bai-tap">Bài tập gõ mõ 5 phút</h2>
<ol class="steps">
<li><b>Chuẩn bị (30 giây).</b> Ngồi trên ghế hoặc đệm, lưng thẳng nhưng không gồng. Mở <a href="{GAME}">Chùa Ếch</a>, bật nhạc thiền bằng nút 🎵 nếu thích, đeo tai nghe nếu đang ở chỗ đông người.</li>
<li><b>Gõ đều (1 phút).</b> Gõ mõ chậm, khoảng một tiếng mỗi giây. Chỉ nghe tiếng mõ, không cần nghĩ gì.</li>
<li><b>Ghép hơi thở (3 phút).</b> Hít vào bằng mũi trong 4 tiếng mõ, thở ra chậm trong 6 tiếng mõ. Thở ra dài hơn hít vào giúp cơ thể dễ thả lỏng.</li>
<li><b>Quay về khi lơ đãng.</b> Nếu thấy mình đang nghĩ chuyện khác, đừng trách mình. Chỉ cần nhận ra rồi quay lại tiếng mõ tiếp theo.</li>
<li><b>Kết thúc (30 giây).</b> Dừng gõ, ngồi yên vài hơi thở, để ý cơ thể cảm thấy thế nào rồi mới đứng dậy.</li>
</ol>
<div class="note"><b>Phiên bản 1 phút:</b> Khi bận, chỉ cần 10 hơi thở theo nhịp 4 tiếng mõ vào, 6 tiếng mõ ra. Khoảng một phút là xong.</div>

<h2 id="khi-nao">Nên tập vào lúc nào</h2>
<table><thead><tr><th>Thời điểm</th><th>Gợi ý</th></tr></thead><tbody>
<tr><td>Sáng sớm</td><td>5 phút trước khi mở tin nhắn, để bắt đầu ngày mới bình tĩnh.</td></tr>
<tr><td>Nghỉ trưa</td><td>Phiên bản 1 phút giữa giờ làm, giúp đầu óc nghỉ ngơi.</td></tr>
<tr><td>Sau giờ làm</td><td>Một ranh giới nhỏ giữa công việc và thời gian cho gia đình.</td></tr>
<tr><td>Trước khi ngủ</td><td>Gõ nhỏ, chậm, giảm độ sáng màn hình, rồi đặt điện thoại xuống.</td></tr>
</tbody></table>

<h2 id="chua-ech">Dùng Chùa Ếch làm chiếc mõ ảo</h2>
<p>Chùa Ếch được làm để vui, nhưng có vài thứ hợp với việc tập thư giãn:</p>
<ul>
<li>Tiếng mõ và <b>nhạc thiền tự sinh</b> ngay trong trình duyệt, không cần tải file nhạc.</li>
<li>Câu chánh niệm ngắn hiện trong chùa, mỗi ngày một pháp danh mới.</li>
<li>Lịch âm và nhắc ngày Rằm, Mùng Một.</li>
<li>Thắp hương mỗi ngày tạo thói quen quay lại tập đều.</li>
</ul>
<p>Khi tập thư giãn, bạn có thể bỏ qua Bảng Vàng và nhiệm vụ. Điểm số không quan trọng, nhịp thở mới quan trọng.</p>

<h2 id="loi">Những lỗi hay gặp khi mới tập</h2>
<ul>
<li><b>Gõ quá nhanh:</b> biến bài tập thành trò bấm, tim đập nhanh hơn thay vì chậm lại.</li>
<li><b>Cố không nghĩ gì:</b> suy nghĩ đến là bình thường; việc của bạn chỉ là nhận ra và quay về.</li>
<li><b>Tập rồi lướt mạng luôn:</b> hãy đặt điện thoại xuống sau bài tập để giữ cảm giác yên tĩnh lâu hơn.</li>
<li><b>Mong kết quả ngay:</b> lợi ích đến từ sự đều đặn qua nhiều ngày, không phải một lần.</li>
</ul>
<p>Muốn biết thêm về cách gõ mõ trên điện thoại, xem bài <a href="/chua-ech/go-mo-online/">Gõ mõ online miễn phí</a>.</p>
""" + tail(P5, F5)

KW = {
    P1: "gõ mõ online, gõ mõ ảo, gõ mõ tích công đức, mõ điện tử, game gõ mõ",
    P2: "Chùa Ếch Telegram, game Telegram, Telegram Mini App, ChuaEchFrogBot",
    P3: "hướng dẫn chơi Chùa Ếch, Chùa Ếch Đào Coin, mẹo chơi, Bảng Vàng",
    P4: "lịch Rằm 2027, Mùng Một 2027, Rằm tháng Giêng 2027, Tết 2027, đi chùa",
    P5: "gõ mõ thư giãn, chánh niệm, thiền tại nhà, giảm căng thẳng, hít thở",
}
TITLES = {
    P1: "Gõ mõ online miễn phí trên điện thoại, tích công đức | Chùa Ếch FrogVu",
    P2: "Cách chơi Chùa Ếch trên Telegram: mở bot @ChuaEchFrogBot | FrogVu",
    P3: "Hướng dẫn chơi Chùa Ếch A–Z: nhiệm vụ, quẻ, mẹo lên Bảng Vàng | FrogVu",
    P4: "Lịch Rằm, Mùng Một 2027 (Đinh Mùi) và lưu ý khi đi chùa | FrogVu",
    P5: "Gõ mõ thư giãn 5 phút: bài tập chánh niệm tại nhà | Chùa Ếch FrogVu",
}
ITEMS = [(P1, T1, D1, B1, F1), (P2, T2, D2, B2, F2), (P3, T3, D3, B3, F3), (P4, T4, D4, B4, F4), (P5, T5, D5, B5, F5)]

for p, t, d, b, f in ITEMS:
    write(OUT, p, TITLES[p], d, b, [article_ld(p, t, d, KW[p]), faq_ld(f), crumb_ld(p, t)])

# ---------------- Trang mục lục ----------------
cards = "".join(f'<a class="card demo" href="{p}"><b>{t}</b><span>{d}</span></a>' for p, t, d, _, _ in ITEMS)
HUB_BODY = (f'<nav class="crumb" aria-label="breadcrumb"><a href="/">Trang chủ</a> › <a href="{GAME}">Chùa Ếch</a> › Bài viết</nav>'
            '<article><h1>Bài viết về Chùa Ếch: gõ mõ, đi chùa, thư giãn</h1>'
            '<p class="lead">Hướng dẫn chơi game Chùa Ếch Đào Coin và những bài viết ngắn về gõ mõ, lịch Rằm, Mùng Một, cách tĩnh tâm mỗi ngày.</p>'
            f'<div class="grid">{cards}</div>' + game_cta() + DISCLAIMER + "</article>")
HUB_LD = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": "Bài viết về Chùa Ếch", "url": SITE + HUB,
           "hasPart": [{"@type": "Article", "headline": t, "url": SITE + p} for p, t, *_ in ITEMS]},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
              {"@type": "ListItem", "position": 1, "name": "Trang chủ", "item": SITE + "/"},
              {"@type": "ListItem", "position": 2, "name": "Chùa Ếch", "item": SITE + GAME},
              {"@type": "ListItem", "position": 3, "name": "Bài viết", "item": SITE + HUB}]}]
write(OUT, HUB, "Bài viết về Chùa Ếch: gõ mõ online, lịch Rằm, thư giãn | FrogVu",
      "Hướng dẫn chơi game Chùa Ếch và các bài viết về gõ mõ online, chơi trên Telegram, lịch Rằm Mùng Một 2027, gõ mõ thư giãn.", HUB_BODY, HUB_LD)

with open(os.path.join(OUT, "urls.txt"), "w", encoding="utf-8") as fh:
    fh.write("\n".join([HUB] + [p for p, *_ in ITEMS]) + "\n")
print("Xong:", OUT)
