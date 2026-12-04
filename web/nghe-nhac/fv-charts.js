/* FROGVU SoundVault — cập nhật bảng xếp hạng 04/12/2026
   - Danh sách V-Pop theo Spotify / Apple Music / YouTube Việt Nam (tuần 02/12/2026), chỉ còn 1 bài Sơn Tùng
   - Thêm hit quốc tế vào mục YouTube Mix, sửa các ID YouTube hỏng / không nhúng được
   - Tab Apple: sửa ID playlist Top 100 VN (ID cũ trả 404) + danh sách Top 20 Apple VN phát thử 30 giây ngay trên trang
   - Tab Spotify: danh sách Top 20 Spotify VN thật, bấm là phát bài đó */
(function () {
  var REV = '2026-12-04';
  var CHART_DATE = '02/12/2026';
  var AP_TOP100 = 'https://embed.music.apple.com/vn/playlist/top-100-vietnam/pl.550110ec6feb4ae0aff364bcde6d1372';

  // [title, artist, ytId, duration, views]
  var VPOP = [
    ['để dành cho em', 'Dangrangto & DONAL', 'QxXYWMIQAcQ', '4:54', '17M+'],
    ['Tìm Em (feat. Bảo Anh)', 'Hngle', 'gJAbDSse5WM', '4:33', '99M+'],
    ['Như Một Người Rưng', 'OSAD & Hà An Huy', 'hGu7BVQy5G0', '3:00', '28M+'],
    ['chờ chút... (feat. CONGB)', 'TINH HÀ "SAY HI"', 'eedlpxUw8zg', '4:14', '17M+'],
    ['Không Buông (feat. Ari)', 'Hngle', '9UcQ7ddVjoc', '3:25', '110M+'],
    ['vết thương', 'Fishy', 'LIKOvbJ-DZg', '4:18', '53M+'],
    ['dự báo thời tiết hôm nay mưa', 'GREY D', 'heMYSOZoT3c', '4:52', '81M+'],
    ['Exit Sign (feat. marzuz)', 'HIEUTHUHAI', 'sJt_i0hOugA', '3:22', '113M+'],
    ['Người Im Lặng Gặp Người Hay Nói', 'HIEUTHUHAI', '8sVtL0o-v7U', '5:23', '59M+'],
    ['xương rồng (intro)', 'Dangrangto & DONAL', '4jjOH2FR6-E', '4:14', '50M+'],
    ['Bông Hoa Đẹp Nhất', 'Quân A.P', 'fTXd-DpN3AI', '5:57', '142M+'],
    ['Nếu Ngày Ấy', 'SOOBIN', 'BMtaUb-E5Uc', '5:02', '78M+'],
    ['LAVIEM', 'Quang Hùng MasterD, CAPTAIN BOY, Pháp Kiều, CoolKid', 'K6rrVCFGAE8', '4:50', '7M+'],
    ['Em (feat. SOOBIN)', 'Binz', '6uVJqD2hSGQ', '4:56', '37M+'],
    ['Lưu Niên', 'Jack - J97', 'boKJ5XDs_mY', '3:15', '32M+'],
    ['Thiên Đường Với Người Thương', 'Phương Mỹ Chi x DTAP', 'UH21OnJwxZE', '4:07', '50M+'],
    ['Nếu Như Ta Chẳng Còn', 'RPT MCK', 'rYWLIJB214Q', '5:15', '23M+'],
    ['Vùng An Toàn', 'B Ray, V#', '_XX248bq6Pw', '4:26', '59M+'],
    ['In Love (feat. JustaTee)', 'Low G', 'T7ksmtaVeOk', '3:22', '58M+'],
    ['SECRET', 'Quang Hùng MasterD, CODYNAMVO, CONGB, Wren Evans', 'Rb3hfEPyJxQ', '5:20', '30M+'],
    ['THẾ NÀO LÀ ĐÚNG? (OST Chị Chị Em Em 3)', 'Bảo Anh', 'kMlcXrUET8I', '4:52', '6M+'],
    ['Chuyện Tình Tứ Cứ Từ Từ Tính', 'Trúc Nhân & MIN', 'hdG28jrzjmU', '4:17', '11M+'],
    ['Âm Thầm Bên Em', 'Sơn Tùng M-TP', '30KI5SuECuc', '14:10', '178M+'],
    ['Cắt Đôi Nỗi Sầu', 'Tăng Duy Tân', 'GpmOn4RyzZI', '3:24', '141M+'],
    ['Ngủ Một Mình (tình rất tình)', 'HIEUTHUHAI', '1OJQdxT6WHE', '3:26', '86M+'],
    ['Từng Quen', 'Wren Evans', 'zepHPnUDROE', '2:55', '79M+'],
    ['See Tình', 'Hoàng Thùy Linh', 'gJHSDZfJrRY', '3:05', '—'],
    ['Mang Tiền Về Cho Mẹ', 'Đen ft. Nguyên Thảo', 'UVbv-PJXm14', '6:47', '—']
  ];
  var GLOBAL = [
    ['Dear my crazy soulmate', 'IU', 'RdUV9Ms5GM4', '3:31', '62M+'],
    ['Seven (feat. Latto)', 'Jung Kook', 'QU9c0053UAU', '3:47', '666M+'],
    ['SWIM', 'BTS', 'b4iVv91Z6lY', '4:05', '179M+'],
    ["Choosin' Texas", 'Ella Langley', 'hLOheGDwD_0', '3:52', '117M+'],
    ['the cure', 'Olivia Rodrigo', 'B402rKl4bUg', '5:15', '70M+'],
    ['Dracula (JENNIE Remix)', 'Tame Impala & JENNIE', '0UPDBODtxzw', '3:31', '56M+'],
    ['Flower In A Hurricane', 'Justice, Tame Impala, SZA', '5dPwBWvmcbQ', '3:45', '43M+'],
    ['All I Want for Christmas Is You', 'Mariah Carey', 'aAkMkVFwAoo', '4:03', '994M+']
  ];
  // sửa ID hỏng (404) hoặc bị chặn nhúng (403) trong danh sách cũ
  var FIX = {
    'vh-2': ['3KadWjpqDXs', '3:16'], 'vh-3': ['1-Zee9ZJH7o', '4:40'],
    'ph-1': ['w-sQRS-Lc9k', '2:25'], 'ph-2': ['NS9z2QHcZdY', '2:23'],
    'ytm-3': ['60ItHLz5WEA', '3:33'], 'ytm-4': ['wJnBTPUQS5A', '3:27']
  };
  // Spotify VN daily 02/12/2026 — [title, artist, spotifyTrackId]
  var SPOTIFY = [
    ['để dành cho em', 'Dangrangto, DONAL', '2HEd2fkMbbIclpv8pYvWW0'],
    ['Tìm Em (feat. Bảo Anh)', 'Hngle', '6ELX356o21U28T73ZxruUj'],
    ['Như Một Người Rưng', 'Osad, Hà An Huy', '3vazRRgWcQXqWVmD0PJejS'],
    ['xương rồng (intro)', 'Dangrangto, DONAL', '6CTdPSNvUYw7UjerVIkUia'],
    ['chờ chút... (feat. CONGB)', 'TINH HÀ "SAY HI"', '6flJE5kzGGFK30F7kBPPno'],
    ['Không Buông', 'Hngle, Ari', '1ApIGNgp1azc0qB61x4GzG'],
    ['vết thương', 'Fishy', '6mKMGpkgP2cH5gmqILWe7b'],
    ['Seven (feat. Latto)', 'Jung Kook', '2HRgqmZQC0MC7GeNuDIXHN'],
    ['dự báo thời tiết hôm nay mưa', 'GREY D', '7bFFUPBiF15n8m8RziqS4o'],
    ['thế giới của anh', 'Dangrangto, DONAL', '6TGwaBlfUGVoeZMBLzvXGP'],
    ['In Love', 'Low G, JustaTee', '7uUuftbcr94tzGOCJSM25u'],
    ['Exit Sign', 'HIEUTHUHAI, marzuz', '4nXrVH5xwN1w6TpmP7uu8n'],
    ['Người Im Lặng Gặp Người Hay Nói', 'HIEUTHUHAI', '5xVCfx47vCXuLdpfbepqEo'],
    ['THẾ NÀO LÀ ĐÚNG?', 'Bảo Anh', '3zLYevIPZQMpSPF5TOaWtt'],
    ['Anh Vẫn Ở Đây', 'Quang Đăng Trần, ViAM', '1ULhtqJ4p9g0Giyu8bxCb4'],
    ['chẳng phải tình đầu sao đau đến thế', 'MIN, Dangrangto', '3T7XHOdRcyhKU3QCB6kZG3'],
    ['Bông Hoa Đẹp Nhất', 'Quân A.P', '4TyQKEifYDWTfTSRwpxlYI'],
    ['Nếu Ngày Ấy', 'SOOBIN', '4BdB08vuS9r4HOoY7GkAxT'],
    ['Và Thế Giới Đã Mất Đi Một Người Cô Đơn', 'marzuz, Changg', '6Qwl74olNi1rl65FNxG5We'],
    ['Vùng An Toàn', 'B Ray, V#', '6Zoi4ue74UdUeYmHXItXnf']
  ];
  // Apple Music VN — [title, artist, search term]
  var APPLE = [
    ['Như Một Người Rưng', 'OSAD & Hà An Huy'],
    ['Tìm Em (feat. Bảo Anh)', 'Hngle'],
    ['LAVIEM', 'TINH HÀ "SAY HI"'],
    ['hoá ra…', 'GREY D'],
    ['Em (feat. SOOBIN)', 'Binz'],
    ['Người Im Lặng Gặp Người Hay Nói', 'HIEUTHUHAI'],
    ['chờ chút... (feat. CONGB)', 'TINH HÀ "SAY HI"'],
    ['để dành cho em', 'Dangrangto & DONAL'],
    ['Hong Kong', 'The Weeknd'],
    ['Chuyện Tình Tứ Cứ Từ Từ Tính', 'Trúc Nhân & MIN'],
    ['hate that i made you love me', 'Ariana Grande'],
    ['Nếu Như Ta Chẳng Còn', 'RPT MCK'],
    ['SECRET', 'TINH HÀ "SAY HI"'],
    ['Không Thể Say', 'HIEUTHUHAI'],
    ['xương rồng (intro)', 'Dangrangto & DONAL'],
    ['giá như', 'SOOBIN'],
    ['DANCING IN THE DARK', 'SOOBIN'],
    ['thế giới của anh', 'TINH HÀ "SAY HI"'],
    ['Ai Ngoài Anh', 'VSTRA & Tyronee'],
    ['MRT', 'TINH HÀ "SAY HI"']
  ];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toSec(d) { var p = d.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function g(name) { try { return eval(name); } catch (e) { return undefined; } } // đọc biến let/const của trang

  // ---------- 1) Danh sách bài hát ----------
  try {
    var dc = g('defaultCatalog');
    if (Array.isArray(dc)) {
      var oldIds = {}; dc.forEach(function (t) { oldIds[t.id] = 1; });
      var tplV = dc.filter(function (t) { return t.category === 'vpop'; });
      var tplG = dc.filter(function (t) { return t.category === 'ytmix'; });
      if (!tplV.length) tplV = dc; if (!tplG.length) tplG = dc;
      var fb = (dc[0] && dc[0].fallbackYtId) || 'nS5Se6PgAQo';
      function mk(row, i, cat, mood, prefix, tpl) {
        var b = tpl[i % tpl.length];
        return { id: prefix + (i + 1), title: row[0], artist: row[1], category: cat, mood: mood, platform: 'youtube',
          ytId: row[2], fallbackYtId: fb, views: row[4] === '—' ? 'Hit V-Pop' : row[4] + ' Views', durationStr: row[3], durationSec: toSec(row[3]),
          bpm: b.bpm, synthPreset: b.synthPreset, chords: b.chords, melody: b.melody };
      }
      var vpop = VPOP.map(function (r, i) { return mk(r, i, 'vpop', 'V-Pop', 'vn26-', tplV); });
      var glob = GLOBAL.map(function (r, i) { return mk(r, i, 'ytmix', 'Global Hits', 'gl26-', tplG); });
      var rest = dc.filter(function (t) { return t.category !== 'vpop'; }).map(function (t) {
        if (FIX[t.id]) { t = Object.assign({}, t, { ytId: FIX[t.id][0], durationStr: FIX[t.id][1], durationSec: toSec(FIX[t.id][1]) }); }
        return t;
      });
      var ytm = rest.filter(function (t) { return t.category === 'ytmix'; });
      var others = rest.filter(function (t) { return t.category !== 'ytmix'; });
      var fresh = vpop.concat(others.filter(function (t) { return t.category === 'vinahouse' || t.category === 'starling'; }), glob, ytm,
        others.filter(function (t) { return t.category !== 'vinahouse' && t.category !== 'starling'; }));
      dc.splice.apply(dc, [0, dc.length].concat(fresh));

      var KEY = 'fv_vn_catalog_v1', custom = [];
      var cur = g('catalog');
      if (Array.isArray(cur)) custom = cur.filter(function (t) { return !oldIds[t.id] && !/^(vn26|gl26)-/.test(t.id); });
      var done = false; try { done = localStorage.getItem('fv_catalog_rev') === REV; } catch (e) {}
      if (!done || !Array.isArray(cur)) {
        var merged = dc.slice().concat(custom);
        eval('catalog = merged');
        try { localStorage.setItem(KEY, JSON.stringify(merged)); localStorage.setItem('fv_catalog_rev', REV); } catch (e) {}
      }
      ['renderCatalogUI', 'renderFeaturedCards', 'syncAllUI'].forEach(function (f) { try { var fn = g(f); if (typeof fn === 'function') fn(); } catch (e) { console.warn('[fv-charts]', f, e); } });
    }
  } catch (e) { console.warn('[fv-charts] catalog', e); }

  // ---------- 2) Trình phát xem thử (Apple) + chống phát đè ----------
  var audio = new Audio(); audio.preload = 'none';
  var AC = g('AudioCoordinator');
  if (AC) {
    ['stopAll', 'silenceNonYouTubeSources', 'switchSource', 'playTrack'].forEach(function (m) {
      if (typeof AC[m] !== 'function') return;
      var orig = AC[m];
      AC[m] = function () { if (!audio.paused) audio.pause(); markPlaying(null); return orig.apply(this, arguments); };
    });
  }
  function silenceOthers() { try { var yp = g('ytPlayer'); if (yp && yp.pauseVideo) yp.pauseVideo(); } catch (e) {} try { var s = g('stopSynthEngine'); if (s) s(); } catch (e) {}
    ['spotify-frame-holder', 'soundcloud-frame-holder'].forEach(function (id) { var h = document.getElementById(id); if (h) h.querySelectorAll('iframe').forEach(function (f) { f.remove(); }); });
    var ap = document.querySelector('#apple-frame-holder iframe'); if (ap) ap.remove(); }

  var css = document.createElement('style');
  css.textContent = '.fvc-list{margin-top:10px;max-height:300px;overflow:auto;border-radius:12px;border:1px solid rgba(255,255,255,.08);background:rgba(0,0,0,.25)}' +
    '.fvc-h{display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#a1a1aa;padding:10px 12px 6px}' +
    '.fvc-row{display:flex;gap:10px;align-items:center;width:100%;padding:7px 12px;text-align:left;font-size:12.5px;color:#e4e4e7;border-top:1px solid rgba(255,255,255,.04);cursor:pointer;background:none}' +
    '.fvc-row:hover{background:rgba(255,255,255,.06)}.fvc-row.on{background:rgba(250,204,21,.12)}.fvc-row.on .fvc-n{color:#facc15}' +
    '.fvc-n{width:20px;flex:none;text-align:right;font-weight:800;color:#71717a}.fvc-t{flex:1;min-width:0}.fvc-t b{display:block;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.fvc-t i{font-style:normal;color:#a1a1aa;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}.fvc-st{font-size:10.5px;color:#a1a1aa;padding:4px 12px 8px}' +
    '.fvc-ext{font-size:11px;color:#facc15;text-decoration:none;font-weight:700}';
  document.head.appendChild(css);

  var playingRow = null;
  function markPlaying(row) { if (playingRow) playingRow.classList.remove('on'); playingRow = row; if (row) row.classList.add('on'); }

  function buildList(holderId, title, rows, extHref, extLabel, onPick) {
    var holder = document.getElementById(holderId); if (!holder) return null;
    var box = document.createElement('div'); box.className = 'fvc-list';
    box.innerHTML = '<div class="fvc-h"><span>' + esc(title) + '</span>' + (extHref ? '<a class="fvc-ext" target="_blank" rel="noopener" href="' + extHref + '">' + esc(extLabel) + ' ↗</a>' : '') + '</div>' +
      rows.map(function (r, i) { return '<button type="button" class="fvc-row" data-i="' + i + '"><span class="fvc-n">' + (i + 1) + '</span><span class="fvc-t"><b>' + esc(r[0]) + '</b><i>' + esc(r[1]) + '</i></span></button>'; }).join('') +
      '<div class="fvc-st"></div>';
    holder.parentNode.insertBefore(box, holder.nextSibling);
    box.addEventListener('click', function (e) { var b = e.target.closest('.fvc-row'); if (b) onPick(+b.dataset.i, b, box.querySelector('.fvc-st')); });
    return box;
  }
  function setDeck(t, a, badge) {
    var dt = document.getElementById('deck-title'), da = document.getElementById('deck-artist'), db = document.getElementById('deck-source-badge');
    if (dt) dt.textContent = t; if (da) da.textContent = a; if (db && badge) db.textContent = badge;
  }

  // Apple: tìm bản xem thử qua iTunes Search (JSONP), phát ngay trên trang
  var itCache = {};
  function itunes(term, cb) {
    if (itCache[term]) return cb(itCache[term]);
    var name = '__fvIt' + Math.random().toString(36).slice(2), s = document.createElement('script'), t = setTimeout(function () { cleanup(); cb(null); }, 9000);
    function cleanup() { clearTimeout(t); try { delete window[name]; } catch (e) { window[name] = undefined; } s.remove(); }
    window[name] = function (d) { cleanup(); var r = d && d.results && d.results.filter(function (x) { return x.previewUrl; })[0]; itCache[term] = r || null; cb(r || null); };
    s.src = 'https://itunes.apple.com/search?country=vn&entity=song&limit=5&term=' + encodeURIComponent(term) + '&callback=' + name;
    s.onerror = function () { cleanup(); cb(null); };
    document.body.appendChild(s);
  }
  buildList('apple-frame-holder', 'Top Apple Music VN · ' + CHART_DATE, APPLE, 'https://music.apple.com/vn/playlist/top-100-vietnam/pl.550110ec6feb4ae0aff364bcde6d1372', 'Top 100', function (i, row, st) {
    var r = APPLE[i];
    if (playingRow === row && !audio.paused) { audio.pause(); markPlaying(null); st.textContent = 'Đã dừng.'; return; }
    st.textContent = 'Đang tải bản nghe thử từ Apple Music…';
    try { if (AC) { AC.activeSource = 'apple'; if (AC.highlightTab) AC.highlightTab('apple'); } } catch (e) {}
    silenceOthers();
    var term = r[0] + ' ' + r[1].replace(/"/g, '');
    if (itCache[term]) { audio.src = itCache[term].previewUrl; audio.play().catch(function () {}); } // phát ngay trong cú bấm
    itunes(term, function (x) {
      if (!x) { st.innerHTML = 'Không tìm thấy bản nghe thử. <a class="fvc-ext" target="_blank" rel="noopener" href="https://music.apple.com/vn/search?term=' + encodeURIComponent(r[0] + ' ' + r[1]) + '">Mở Apple Music ↗</a>'; return; }
      if (audio.src !== x.previewUrl) audio.src = x.previewUrl;
      audio.play().then(function () {
        markPlaying(row); setDeck(x.trackName, x.artistName, 'APPLE MUSIC');
        st.innerHTML = 'Đang phát 30 giây nghe thử · <a class="fvc-ext" target="_blank" rel="noopener" href="' + esc(x.trackViewUrl) + '">Nghe đầy đủ trên Apple Music ↗</a>';
      }).catch(function () { st.textContent = 'Trình duyệt chặn phát, bấm lại một lần nữa.'; });
    });
  });
  // tải sẵn link nghe thử khi mở tab Apple để bấm là phát ngay
  var prefetched = false;
  function prefetch() { if (prefetched) return; prefetched = true; var i = 0;
    (function next() { if (i >= APPLE.length) return; var r = APPLE[i++]; itunes(r[0] + ' ' + r[1].replace(/"/g, ''), function () { setTimeout(next, 150); }); })(); }
  var apTab = document.getElementById('src-tab-apple'); if (apTab) apTab.addEventListener('click', prefetch);
  var apPanel = document.getElementById('panel-apple'); if (apPanel) apPanel.addEventListener('pointerenter', prefetch);
  audio.addEventListener('ended', function () {
    if (!playingRow) return; var n = playingRow.nextElementSibling; if (n && n.classList.contains('fvc-row')) n.click(); else markPlaying(null);
  });

  // Spotify: bấm bài nào phát bài đó (embed bài hát)
  buildList('spotify-frame-holder', 'Top Spotify VN · ' + CHART_DATE, SPOTIFY, 'https://open.spotify.com/playlist/37i9dQZEVXbLdGSmz6xilI', 'Top 50 VN', function (i, row, st) {
    var r = SPOTIFY[i], holder = document.getElementById('spotify-frame-holder');
    if (!audio.paused) audio.pause();
    try { var yp = g('ytPlayer'); if (yp && yp.pauseVideo) yp.pauseVideo(); } catch (e) {}
    try { var s = g('stopSynthEngine'); if (s) s(); } catch (e) {}
    try { if (AC) { AC.activeSource = 'spotify'; if (AC.highlightTab) AC.highlightTab('spotify'); } } catch (e) {}
    holder.innerHTML = '<iframe style="border-radius:12px" src="https://open.spotify.com/embed/track/' + r[2] + '?utm_source=generator&theme=0" width="100%" height="152" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>';
    markPlaying(row); setDeck(r[0], r[1], 'SPOTIFY');
    st.textContent = 'Bấm nút ▶ trong khung Spotify để phát (chưa đăng nhập Spotify sẽ nghe 30 giây).';
  });

  // Sửa nút Top 100 VN của Apple (ID cũ không tồn tại)
  document.querySelectorAll('#panel-apple [onclick]').forEach(function (b) {
    var oc = b.getAttribute('onclick') || '';
    if (oc.indexOf('top-100-vietnam') > -1) b.setAttribute('onclick', "loadApplePreset('" + AP_TOP100 + "')");
  });
  function fixApple() { document.querySelectorAll('#apple-frame-holder iframe').forEach(function (f) { if (f.src.indexOf('pl.5535402c') > -1) f.src = AP_TOP100; }); }
  fixApple();
  var aph = document.getElementById('apple-frame-holder');
  if (aph && window.MutationObserver) new MutationObserver(fixApple).observe(aph, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  console.log('[fv-charts] cập nhật ' + REV);
})();
