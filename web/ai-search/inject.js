// Chạy trong tab cPanel (đã có window.FV và window.FVC). Chèn JSON-LD, tác giả, đoạn trả lời nhanh vào các trang tĩnh.
// Mỗi file được sao lưu thành *.backup-2026-12-05-ai.* trước khi ghi. Chạy lại an toàn: khối có marker sẽ được thay thế.
window.FVINJECT = async function (dry) {
  const C = window.FVC, log = [];
  const ldTag = (o) => '<script type="application/ld+json">' + JSON.stringify(o) + '</script>';
  const MARK_A = '<!-- frogvu-ld -->', MARK_B = '<!-- /frogvu-ld -->';
  function putHead(html, blocks) {
    const re = /<!-- frogvu-ld -->[\s\S]*?<!-- \/frogvu-ld -->\n?/;
    html = html.replace(re, '');
    const ins = MARK_A + blocks.map(ldTag).join('') + MARK_B + '\n';
    const i = html.search(/<\/head>/i);
    if (i < 0) throw new Error('no </head>');
    return html.slice(0, i) + ins + html.slice(i);
  }
  async function edit(dir, file, fn) {
    const old = await FV.get(file, dir);
    if (old == null) { log.push('MISSING ' + dir + '/' + file); return; }
    const neu = fn(old);
    if (neu === old) { log.push('unchanged ' + file); return; }
    if (!dry) {
      const bk = file.replace(/(\.[a-z]+)$/, '.backup-2026-12-05-ai$1');
      const has = await FV.get(bk, dir);
      if (has == null) { const r = await FV.put(bk, old, dir); if (r !== 'ok') throw new Error('backup ' + file + ' ' + r); }
      const r2 = await FV.put(file, neu, dir); if (r2 !== 'ok') throw new Error('save ' + file + ' ' + r2);
    }
    log.push((dry ? 'would edit ' : 'edited ') + dir + '/' + file + ' (' + old.length + ' -> ' + neu.length + ')');
  }
  const P = 'public_html';
  // 1. Trang chủ (index.php tĩnh)
  await edit(P, 'index.php', (h) => putHead(h, [C.SITE_LD]));
  // 2. Bài kiến thức: tác giả là Person, thêm dòng tác giả + trả lời nhanh
  const personRef = { '@id': C.PERSON['@id'] };
  for (const [f, ans] of Object.entries(C.ANSWERS)) {
    await edit(P + '/kien-thuc-bao-mat', f, (h) => {
      h = h.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (m, js) => {
        try {
          const j = JSON.parse(js);
          const fix = (o) => { if (o && o['@type'] === 'Article') { o.author = C.PERSON; o.publisher = { '@id': 'https://frogvu.com/#organization' }; } };
          (j['@graph'] || [j]).forEach(fix);
          return '<script type="application/ld+json">' + JSON.stringify(j) + '</script>';
        } catch (e) { return m; }
      });
      h = putHead(h, [C.SITE_LD]);
      h = h.replace(/<!-- frogvu-answer -->[\s\S]*?<!-- \/frogvu-answer -->\n?/, '');
      const box = '<!-- frogvu-answer --><p style="font-size:14px;opacity:.85;margin:6px 0">Tác giả: <a href="https://frogvu.com/gioi-thieu/" rel="author">Phùng Văn Vũ (Frogvu)</a>, Sông Công, Thái Nguyên · <a href="https://www.youtube.com/@Frogvu" rel="noopener" target="_blank">YouTube @Frogvu</a></p>' +
        '<p class="answer" style="border-left:4px solid #00b37e;padding:10px 14px;background:rgba(0,179,126,.10);border-radius:8px;margin:12px 0"><b>Trả lời nhanh:</b> ' + ans + '</p><!-- /frogvu-answer -->\n';
      const m = h.match(/<p class="meta">[\s\S]*?<\/p>\s*/);
      if (!m) throw new Error('no p.meta in ' + f);
      const i = h.indexOf(m[0]) + m[0].length;
      return h.slice(0, i) + box + h.slice(i);
    });
  }
  // 3. Mục lục kiến thức, công cụ hash, nhạc, quán net: thêm thực thể Organization/Person
  for (const [d, f] of [[P + '/kien-thuc-bao-mat', 'index.html'], [P + '/cong-cu-hash', 'index.html'], [P + '/nghe-nhac', 'index.html'], [P + '/quan-net', 'index.html']])
    await edit(d, f, (h) => putHead(h, [C.SITE_LD]));
  // 4. Trạm biểu đồ: WebApplication + meta description
  await edit(P + '/tram-bieu-do', 'index.html', (h) => {
    if (!/<meta name="description"/i.test(h)) h = h.replace(/<\/title>/i, '</title>\n<meta name="description" content="' + C.TRAM_DESC + '">');
    if (!/rel="canonical"/i.test(h)) h = h.replace(/<\/title>/i, '</title>\n<link rel="canonical" href="https://frogvu.com/tram-bieu-do/">');
    return putHead(h, [C.SITE_LD, C.TRAM_LD]);
  });
  // 5. Thái Nguyên về đêm: ItemList quán ăn đêm có thật (lấy từ mảng DATA của chính trang)
  await edit(P + '/thai-nguyen-ve-dem', 'index.html', (h) => {
    const s = h.indexOf('var DATA');
    const a = h.indexOf('[', s);
    let depth = 0, e = a;
    for (; e < h.length; e++) { const c = h[e]; if (c === '[') depth++; else if (c === ']') { depth--; if (!depth) break; } }
    const DATA = Function('return ' + h.slice(a, e + 1))();
    const AREA = { tt: 'TP Thái Nguyên', dh: 'TP Thái Nguyên', sc: 'Sông Công', yb: 'Phổ Yên', dt: 'Đại Từ' };
    const foods = DATA.filter((x) => x.cat === 'food');
    const list = {
      '@context': 'https://schema.org', '@type': 'ItemList', name: 'Quán ăn đêm ở Thái Nguyên, Sông Công, Yên Bình',
      url: 'https://frogvu.com/thai-nguyen-ve-dem/', numberOfItems: foods.length,
      itemListElement: foods.map((x, i) => ({
        '@type': 'ListItem', position: i + 1, item: Object.assign({
          '@type': 'Restaurant', name: x.name, description: x.desc,
          address: { '@type': 'PostalAddress', streetAddress: x.addr, addressLocality: AREA[x.area] || 'Thái Nguyên', addressRegion: 'Thái Nguyên', addressCountry: 'VN' },
          hasMap: 'https://www.google.com/maps/place/?q=place_id:' + x.pid
        }, x.open24 ? { openingHours: 'Mo-Su 00:00-23:59' } : {})
      }))
    };
    log.push('thai-nguyen-ve-dem: ' + foods.length + ' quán, areas=' + [...new Set(foods.map((x) => x.area))].join(','));
    return putHead(h, [C.SITE_LD, list]);
  });
  return log.join('\n');
};
