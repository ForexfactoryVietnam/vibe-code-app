/*!
 * Vua Lướt Sóng Vàng 2.0 — game quán net của frogvu.com
 * Mã nguồn mở (MIT). Chạy trên web và trong Telegram Mini App.
 * https://github.com/ForexfactoryVietnam/vibe-code-app/tree/claude/zen-tesla-6degn0/web/quan-net
 */
(function () {
  "use strict";

  // ======================= CẤU HÌNH =======================
  const CONFIG = {
    // Link mở game trong Telegram, dạng https://t.me/<TenBot>/<tenapp>. Điền sau khi tạo Mini App với @BotFather.
    TG_APP_LINK: "",
    WEB_LINK: "https://frogvu.com/quan-net/",
    START_BALANCE: 1000,
    MILESTONE_CAFE: 25000,
    MILESTONE_FINAL: 100000,
    REVIVE_BALANCE: 2000,
    BLITZ_SECONDS: 60,
    TICK_MS: 200,
    TICKS_PER_CANDLE: 5,
    CANDLES: 46,
    SAVE_KEY: "fv_qn2_state"
  };

  const RISKS = [
    { id: "0.5", rate: 0.005, lev: 8, label: "0.5%", hint: "Siêu an toàn, tích lũy từng bước" },
    { id: "1", rate: 0.01, lev: 10, label: "1%", hint: "Cày chậm, giữ chuỗi thắng" },
    { id: "2", rate: 0.02, lev: 12, label: "2%", hint: "Cân bằng — dân chuyên hay dùng" },
    { id: "5", rate: 0.05, lev: 15, label: "5%", hint: "Thăm dò nhịp sóng" },
    { id: "20", rate: 0.2, lev: 18, label: "20%", hint: "Lướt nhanh, lời lỗ đều mạnh" },
    { id: "all", rate: 1, lev: 26, label: "ALL-IN", hint: "Dốc hết vốn một nhịp, rất dễ cháy" }
  ];
  const TPS = [{ v: 0, label: "Tắt" }, { v: 0.3, label: "+30%" }, { v: 0.6, label: "+60%" }, { v: 1, label: "+100%" }];
  const SLS = [{ v: 0, label: "Tắt" }, { v: 0.25, label: "-25%" }, { v: 0.5, label: "-50%" }];

  const POWERS = {
    shield: { ico: "🛡️", name: "Khiên", desc: "Lệnh tới nếu thua sẽ được hoàn lại toàn bộ tiền lỗ.", price: 40 },
    oracle: { ico: "🔮", name: "Tiên tri", desc: "Lộ trước hướng của tin nóng kế tiếp (tự dùng khi có tin).", price: 30 },
    double: { ico: "⚡", name: "x2 Lời", desc: "Lệnh tới nếu thắng sẽ nhân đôi tiền lời.", price: 60 }
  };

  const RANKS = [
    { lv: 1, name: "Tập Sự" }, { lv: 3, name: "Tay Chơi Lướt Sóng" }, { lv: 5, name: "Cao Thủ Quán Net" },
    { lv: 8, name: "Cá Mập Vàng" }, { lv: 12, name: "Trùm Phố Wall" }, { lv: 16, name: "Vua Lướt Sóng" }
  ];

  const MISSION_POOL = [
    { id: "wins5", type: "win", target: 5, ico: "✅", text: "Thắng 5 lệnh", reward: { coins: 30 } },
    { id: "streak3", type: "streak", target: 3, ico: "🔥", text: "Đạt chuỗi thắng 3 lệnh", reward: { coins: 30, oracle: 1 } },
    { id: "small4", type: "smallWin", target: 4, ico: "🐢", text: "Thắng 4 lệnh với mức vốn ≤ 2%", reward: { coins: 35 } },
    { id: "trades10", type: "trade", target: 10, ico: "📈", text: "Vào 10 lệnh", reward: { coins: 20 } },
    { id: "blitz1", type: "blitzPlayed", target: 1, ico: "⏱️", text: "Chơi xong 1 ván Blitz 60 giây", reward: { coins: 25 } },
    { id: "blitz2k", type: "blitzScore", target: 2000, ico: "🚀", text: "Blitz kết thúc với từ $2,000", reward: { coins: 40, shield: 1 } },
    { id: "news1", type: "newsWin", target: 1, ico: "📰", text: "Thắng 1 lệnh khi tin nóng vừa ra", reward: { coins: 40, double: 1 } },
    { id: "power1", type: "usePower", target: 1, ico: "🧪", text: "Dùng 1 vật phẩm", reward: { coins: 20 } },
    { id: "tp2", type: "tpHit", target: 2, ico: "🎯", text: "Chạm tự chốt lời 2 lần", reward: { coins: 30 } },
    { id: "bal5k", type: "balance", target: 5000, ico: "🏔️", text: "Leo Mốc đạt $5,000", reward: { coins: 50 } },
    { id: "tap300", type: "tap", target: 300, ico: "⛏️", text: "Chạm đào vàng 300 lần", reward: { coins: 25 } },
    { id: "card1", type: "card", target: 1, ico: "🏭", text: "Nâng cấp 1 thẻ thợ mỏ", reward: { coins: 20, shield: 1 } }
  ];

  const ACHIEVEMENTS = [
    { id: "first", ico: "🥇", name: "Lệnh thắng đầu tiên", test: (s) => s.stats.wins >= 1 },
    { id: "streak5", ico: "🔥", name: "Chuỗi thắng 5", test: (s) => s.stats.bestStreak >= 5 },
    { id: "streak10", ico: "🌋", name: "Chuỗi thắng 10", test: (s) => s.stats.bestStreak >= 10 },
    { id: "cafe", ico: "🥤", name: "Chạm $25,000", test: (s) => s.career.best >= CONFIG.MILESTONE_CAFE },
    { id: "final", ico: "👑", name: "Phá đảo $100,000", test: (s) => s.career.best >= CONFIG.MILESTONE_FINAL },
    { id: "blitz3k", ico: "⚡", name: "Blitz từ $3,000", test: (s) => (s.blitz.top[0] || 0) >= 3000 },
    { id: "missions10", ico: "🎯", name: "Hoàn thành 10 nhiệm vụ", test: (s) => s.stats.missionsDone >= 10 },
    { id: "trader100", ico: "💼", name: "100 lệnh", test: (s) => s.stats.trades >= 100 },
    { id: "allpower", ico: "🧙", name: "Dùng đủ 3 loại vật phẩm", test: (s) => s.stats.powersUsed.length >= 3 },
    { id: "level10", ico: "🦈", name: "Lên cấp 10", test: (s) => levelFromXp(s.xp).level >= 10 },
    { id: "goldleague", ico: "🥇", name: "Lên Giải Vàng ở mỏ", test: (s) => s.mine.total >= 50000 },
    { id: "tycoon", ico: "🏭", name: "Mỏ đào 5,000 gram/giờ", test: (s) => mineIncome(s) >= 5000 }
  ];

  const NEWS_BULL = [
    ["TIN FED", "Fed phát tín hiệu giảm lãi suất — vàng bật tăng!"],
    ["ĐỊA CHÍNH TRỊ", "Căng thẳng leo thang, dòng tiền chạy vào vàng trú ẩn!"],
    ["NFP", "Việc làm Mỹ yếu hơn dự báo — USD giảm, vàng tăng!"],
    ["NGÂN HÀNG TW", "Ngân hàng trung ương gom thêm vàng dự trữ!"]
  ];
  const NEWS_BEAR = [
    ["CÁ MẬP XẢ", "Quỹ lớn xả hàng chục tấn vàng — giá rơi nhanh!"],
    ["CPI MỸ", "Lạm phát giảm mạnh, USD vọt lên — vàng bị bán!"],
    ["TIN FED", "Fed giữ lãi suất cao lâu hơn — vàng lao dốc!"],
    ["CHỐT LỜI", "Nhà đầu tư đồng loạt chốt lời ở vùng đỉnh!"]
  ];
  const NEWS_WARN = ["Sắp công bố CPI Mỹ", "Chủ tịch Fed sắp phát biểu", "Sắp ra bảng lương NFP", "Tin nóng sắp nổ"];

  // ======================= TIỆN ÍCH =======================
  const $ = (id) => document.getElementById(id);
  const fmt$ = (v, d = 2) => "$" + v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = Math.random;
  function gauss() {
    let u = 0, v = 0;
    while (u === 0) u = rand();
    while (v === 0) v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function todayKey() {
    // Ngày theo giờ Việt Nam để nhiệm vụ đổi lúc 0h VN
    const d = new Date(Date.now() + 7 * 3600 * 1000);
    return d.toISOString().slice(0, 10);
  }
  function seededPick(seedStr, arr, n) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
      const j = h % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, n);
  }
  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // ======================= TELEGRAM =======================
  const tg = window.Telegram && window.Telegram.WebApp;
  const inTelegram = !!(tg && tg.initData);
  const tgAtLeast = (v) => !!(tg && tg.isVersionAtLeast && tg.isVersionAtLeast(v));
  const haptic = {
    tap() { if (inTelegram && tg.HapticFeedback) tg.HapticFeedback.impactOccurred("light"); },
    hit() { if (inTelegram && tg.HapticFeedback) tg.HapticFeedback.impactOccurred("medium"); },
    ok() { if (inTelegram && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred("success"); },
    bad() { if (inTelegram && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred("error"); }
  };
  if (inTelegram) {
    try {
      tg.ready();
      tg.expand();
      if (tgAtLeast("6.1")) { tg.setHeaderColor("#050811"); tg.setBackgroundColor("#050811"); }
      if (tgAtLeast("7.7") && tg.disableVerticalSwipes) tg.disableVerticalSwipes();
      if (tgAtLeast("6.2")) tg.enableClosingConfirmation();
    } catch (e) { /* bản Telegram cũ */ }
  }
  const tgUser = inTelegram && tg.initDataUnsafe ? tg.initDataUnsafe.user : null;
  const cloudOK = inTelegram && tgAtLeast("6.9") && tg.CloudStorage;

  // ======================= LƯU TIẾN ĐỘ =======================
  function freshState() {
    return {
      v: 2,
      savedAt: 0,
      coins: 30,
      xp: 0,
      career: { balance: CONFIG.START_BALANCE, best: CONFIG.START_BALANCE, revives: 1, cafeClaimed: false, finalClaimed: false },
      blitz: { top: [] },
      powers: { shield: 1, oracle: 1, double: 0 },
      settings: { risk: "2", tp: 0.6, sl: 0.5, sound: true, realFeed: false },
      stats: { trades: 0, wins: 0, bestStreak: 0, missionsDone: 0, powersUsed: [] },
      daily: { day: "", progress: {}, claimed: [], shared: false, freeRevive: false },
      login: { last: "", streak: 0 },
      mine: { gram: 0, total: 0, energy: 500, tapLvl: 0, capLvl: 0, regenLvl: 0, cards: {}, lastAt: 0, full: 3, turbo: 1, ex: 0, taps: 0 },
      ach: [],
      ref: ""
    };
  }
  function mergeState(base, saved) {
    if (!saved || typeof saved !== "object") return base;
    for (const k of Object.keys(base)) {
      if (!(k in saved)) continue;
      const b = base[k], s = saved[k];
      if (b && typeof b === "object" && !Array.isArray(b) && s && typeof s === "object" && !Array.isArray(s)) {
        // Object rỗng trong mẫu (cards, progress) là từ điển: lấy nguyên bản đã lưu
        base[k] = Object.keys(b).length ? mergeState(b, s) : Object.assign({}, s);
      } else if (typeof s === typeof b || (Array.isArray(b) && Array.isArray(s))) {
        base[k] = s;
      }
    }
    return base;
  }
  function loadLocal() {
    try { return mergeState(freshState(), JSON.parse(localStorage.getItem(CONFIG.SAVE_KEY) || "null")); }
    catch (e) { return freshState(); }
  }
  let S = loadLocal();
  let saveTimer = null;
  function save(now) {
    S.savedAt = Date.now();
    const doSave = () => {
      const json = JSON.stringify(S);
      try { localStorage.setItem(CONFIG.SAVE_KEY, json); } catch (e) {}
      if (cloudOK && json.length < 4000) { try { tg.CloudStorage.setItem(CONFIG.SAVE_KEY, json); } catch (e) {} }
    };
    clearTimeout(saveTimer);
    if (now) doSave(); else saveTimer = setTimeout(doSave, 1200);
  }
  if (cloudOK) {
    // Đồng bộ tiến độ giữa điện thoại và máy tính qua Telegram CloudStorage
    try {
      tg.CloudStorage.getItem(CONFIG.SAVE_KEY, (err, val) => {
        if (err || !val) return;
        try {
          const cloud = JSON.parse(val);
          if (cloud && cloud.savedAt > S.savedAt && !G.order && !G.blitz) {
            S = mergeState(freshState(), cloud);
            G.balance = S.career.balance;
            ensureDaily();
            mineCatchUp(false);
            renderAll();
            toast("Đã đồng bộ tiến độ từ Telegram", "☁️");
          }
        } catch (e) {}
      });
    } catch (e) {}
  }

  // ======================= ÂM THANH =======================
  let audioCtx = null;
  function tone(freq, type = "sine", dur = 0.1, vol = 0.1, delay = 0) {
    if (!S.settings.sound) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const t0 = audioCtx.currentTime + delay;
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      o.connect(g); g.connect(audioCtx.destination); o.start(t0); o.stop(t0 + dur);
    } catch (e) {}
  }
  const sfx = {
    tap: () => tone(480, "sine", 0.05, 0.06),
    open: () => tone(580, "triangle", 0.09, 0.12),
    win: () => { tone(660, "triangle", 0.1, 0.12); tone(880, "triangle", 0.14, 0.12, 0.08); },
    big: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, "triangle", 0.16, 0.12, i * 0.09)); },
    lose: () => tone(170, "sawtooth", 0.22, 0.12),
    warn: () => { tone(740, "square", 0.06, 0.05); tone(740, "square", 0.06, 0.05, 0.15); },
    coin: () => tone(1200, "sine", 0.08, 0.07)
  };

  // ======================= TOAST / MODAL / HIỆU ỨNG =======================
  let toastTimer = null;
  function toast(msg, ico = "⚡") {
    $("toast-txt").textContent = msg;
    $("toast-ico").textContent = ico;
    $("toast").classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.add("hidden"), 2600);
  }
  function modal({ emoji, title, desc, extra = "", actions }) {
    $("modal-emoji").textContent = emoji;
    $("modal-title").textContent = title;
    $("modal-desc").textContent = desc;
    $("modal-extra").innerHTML = extra;
    const box = $("modal-actions");
    box.innerHTML = "";
    actions.forEach((a) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn wide " + (a.cls || "");
      b.textContent = a.label;
      b.disabled = !!a.disabled;
      b.addEventListener("click", () => { closeModal(); if (a.fn) a.fn(); });
      box.appendChild(b);
    });
    $("modal").classList.remove("hidden");
  }
  function closeModal() { $("modal").classList.add("hidden"); }

  const fx = $("fx-canvas"), fxc = fx.getContext("2d");
  let confetti = [];
  function resizeFx() { fx.width = innerWidth; fx.height = innerHeight; }
  addEventListener("resize", resizeFx); resizeFx();
  function burst(n = 80, colors = ["#f59e0b", "#10b981", "#38bdf8", "#a78bfa", "#fbbf24"]) {
    for (let i = 0; i < n; i++) {
      confetti.push({
        x: innerWidth / 2 + (rand() - 0.5) * 120, y: innerHeight * 0.35,
        vx: (rand() - 0.5) * 9, vy: -rand() * 9 - 3, r: 3 + rand() * 4, rot: rand() * 6,
        c: colors[(rand() * colors.length) | 0], life: 90 + rand() * 40
      });
    }
  }
  function fxLoop() {
    fxc.clearRect(0, 0, fx.width, fx.height);
    confetti = confetti.filter((p) => p.life > 0);
    for (const p of confetti) {
      p.vy += 0.25; p.x += p.vx; p.y += p.vy; p.rot += 0.2; p.life--;
      fxc.save(); fxc.translate(p.x, p.y); fxc.rotate(p.rot);
      fxc.globalAlpha = Math.min(1, p.life / 30); fxc.fillStyle = p.c;
      fxc.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); fxc.restore();
    }
    requestAnimationFrame(fxLoop);
  }
  requestAnimationFrame(fxLoop);

  // ======================= CẤP ĐỘ =======================
  function xpNeed(level) { return 60 + (level - 1) * 40; }
  function levelFromXp(xp) {
    let level = 1, left = xp;
    while (left >= xpNeed(level)) { left -= xpNeed(level); level++; }
    return { level, into: left, need: xpNeed(level) };
  }
  function rankName(level) {
    let r = RANKS[0].name;
    for (const k of RANKS) if (level >= k.lv) r = k.name;
    return r;
  }
  function addXp(n) {
    const before = levelFromXp(S.xp).level;
    S.xp += n;
    const after = levelFromXp(S.xp).level;
    if (after > before) {
      const bonus = 20 * (after - before);
      S.coins += bonus;
      burst(60);
      sfx.big();
      toast(`Lên cấp ${after}: ${rankName(after)}! +${bonus} xu`, "⬆️");
    }
  }

  // ======================= NHIỆM VỤ HẰNG NGÀY =======================
  function todaysMissions() { return seededPick(todayKey(), MISSION_POOL, 3); }
  function ensureDaily() {
    const day = todayKey();
    if (S.daily.day !== day) {
      S.daily = { day, progress: {}, claimed: [], shared: false, freeRevive: false };
      // Mỗi ngày mới tặng 1 lượt hồi sinh nếu đang hết
      if (S.career.revives < 1) S.career.revives = 1;
      S.mine.full = 3; S.mine.turbo = 1; S.mine.ex = 0;
      save();
    }
  }
  function track(type, value = 1) {
    ensureDaily();
    let changed = false;
    for (const m of todaysMissions()) {
      if (m.type !== type || S.daily.claimed.includes(m.id)) continue;
      const cur = S.daily.progress[m.id] || 0;
      const isMax = type === "streak" || type === "blitzScore" || type === "balance";
      const next = isMax ? Math.max(cur, value) : cur + value;
      if (next !== cur) {
        S.daily.progress[m.id] = Math.min(next, m.target);
        changed = true;
        if (cur < m.target && next >= m.target) toast(`Xong nhiệm vụ: ${m.text}! Vào tab Nhiệm vụ nhận thưởng`, "🎯");
      }
    }
    if (changed) { renderMissionDot(); save(); }
  }
  function claimMission(m) {
    if ((S.daily.progress[m.id] || 0) < m.target || S.daily.claimed.includes(m.id)) return;
    S.daily.claimed.push(m.id);
    S.stats.missionsDone++;
    const r = m.reward;
    S.coins += r.coins || 0;
    for (const p of Object.keys(POWERS)) if (r[p]) S.powers[p] += r[p];
    sfx.big(); haptic.ok(); burst(50);
    toast(`Nhận ${rewardText(r)}`, "🎁");
    checkAchievements();
    save(); renderAll();
  }
  function rewardText(r) {
    const parts = [];
    if (r.coins) parts.push(`+${r.coins} xu`);
    for (const p of Object.keys(POWERS)) if (r[p]) parts.push(`+${r[p]} ${POWERS[p].ico} ${POWERS[p].name}`);
    return parts.join(" • ");
  }
  function checkin() {
    const day = todayKey();
    if (S.login.last === day) return;
    const y = new Date(Date.now() + 7 * 3600 * 1000 - 86400000).toISOString().slice(0, 10);
    S.login.streak = S.login.last === y ? S.login.streak + 1 : 1;
    S.login.last = day;
    const d = Math.min(7, S.login.streak);
    const coins = 10 * d;
    S.coins += coins;
    let extra = "";
    if (d === 7) { S.powers.double++; extra = " + ⚡ x2 Lời"; }
    else if (d % 3 === 0) { S.powers.shield++; extra = " + 🛡️ Khiên"; }
    sfx.coin(); haptic.ok(); burst(40);
    toast(`Điểm danh ngày ${S.login.streak}: +${coins} xu${extra}`, "📅");
    save(); renderAll();
  }

  // ======================= THÀNH TÍCH =======================
  function checkAchievements() {
    for (const a of ACHIEVEMENTS) {
      if (!S.ach.includes(a.id) && a.test(S)) {
        S.ach.push(a.id);
        S.coins += 25;
        setTimeout(() => toast(`Thành tích mới: ${a.ico} ${a.name} (+25 xu)`, "🏅"), 700);
      }
    }
  }

  // ======================= THỊ TRƯỜNG =======================
  // Thị trường công bằng: không "bẫy" người chơi theo hướng lệnh.
  // Giá = xu hướng (đổi sau 5–15 giây) + nhiễu ngẫu nhiên + tin nóng (báo trước 3 giây).
  const M = {
    price: 2650, drift: 0, driftTicks: 0, newsBias: 0, newsTicks: 0,
    nextNewsIn: 70, pending: null, lastNewsAt: -999, tick: 0,
    candles: [], cur: null, real: false, realConnected: false, ws: null, realLast: null
  };
  function difficulty() {
    const b = G.blitz ? G.balance : S.career.balance;
    return b >= 25000 ? 1.45 : b >= 4000 ? 1.2 : 1.0;
  }
  function pushTick(p) {
    if (!M.cur) M.cur = { o: p, h: p, l: p, c: p, n: 0 };
    M.cur.h = Math.max(M.cur.h, p); M.cur.l = Math.min(M.cur.l, p); M.cur.c = p; M.cur.n++;
    if (M.cur.n >= (M.real ? 300 : CONFIG.TICKS_PER_CANDLE)) {
      M.candles.push(M.cur);
      if (M.candles.length > CONFIG.CANDLES) M.candles.shift();
      M.cur = { o: p, h: p, l: p, c: p, n: 0 };
    }
  }
  function seedCandles() {
    M.candles = []; M.cur = null;
    for (let i = 0; i < CONFIG.CANDLES * CONFIG.TICKS_PER_CANDLE; i++) synthStep(true);
  }
  function synthStep(silent) {
    const d = difficulty();
    if (M.driftTicks <= 0) {
      M.drift = (rand() - 0.5) * 0.26 * d;
      M.driftTicks = 25 + ((rand() * 50) | 0);
    }
    M.driftTicks--;
    let move = M.drift + gauss() * 0.5 * d;
    if (M.newsTicks > 0) { move += M.newsBias; M.newsBias *= 0.9; M.newsTicks--; }
    M.price = Math.max(1500, M.price + move);
    if (!silent) M.tick++;
    pushTick(M.price);
  }
  function newsStep() {
    if (M.real) return;
    if (M.pending) {
      M.pending.left--;
      const secs = Math.ceil((M.pending.left * CONFIG.TICK_MS) / 1000);
      const reveal = M.pending.revealed ? (M.pending.dir > 0 ? " — 🔮 Tiên tri: vàng sẽ TĂNG" : " — 🔮 Tiên tri: vàng sẽ GIẢM") : "";
      setNews("warn", `${secs}s`, `${M.pending.warn}${reveal}`);
      if (M.pending.left <= 0) {
        const p = M.pending;
        M.pending = null;
        M.newsBias = p.dir * (0.9 + rand() * 0.7) * difficulty();
        M.newsTicks = 14;
        M.drift = p.dir * Math.abs(M.drift); // tin đẩy luôn xu hướng
        M.lastNewsAt = M.tick;
        const pool = p.dir > 0 ? NEWS_BULL : NEWS_BEAR;
        const n = pool[(rand() * pool.length) | 0];
        setNews(p.dir > 0 ? "bull" : "bear", n[0], n[1], true);
        sfx.warn(); haptic.hit();
      }
      return;
    }
    M.nextNewsIn--;
    if (M.nextNewsIn <= 0) {
      M.nextNewsIn = 60 + ((rand() * 70) | 0);
      const dir = rand() < 0.5 ? 1 : -1;
      const revealed = S.powers.oracle > 0 && G.armed.oracle;
      if (revealed) { S.powers.oracle--; G.armed.oracle = false; usedPower("oracle"); renderPowers(); }
      M.pending = { dir, left: 15, warn: NEWS_WARN[(rand() * NEWS_WARN.length) | 0], revealed };
      sfx.warn();
    } else if (M.tick - M.lastNewsAt === 40) {
      setNews("", "THỊ TRƯỜNG", "Thị trường đã bình ổn — chờ nhịp sóng tiếp theo.");
    }
  }
  function setNews(kind, tag, txt, shake) {
    const el = $("news");
    el.className = "news" + (kind ? " " + kind : "");
    $("news-tag").textContent = tag;
    $("news-txt").textContent = txt;
    if (shake) { el.classList.add("shake"); setTimeout(() => el.classList.remove("shake"), 750); }
  }

  // Giá vàng thật: PAXG/USDT của Binance (1 PAXG = 1 ounce vàng)
  async function connectReal() {
    try {
      const r = await fetch("https://api.binance.com/api/v3/klines?symbol=PAXGUSDT&interval=1m&limit=" + CONFIG.CANDLES);
      if (r.ok) {
        const k = await r.json();
        if (Array.isArray(k) && k.length > 5) {
          // Nến 1 phút; nến cuối đang chạy sẽ được cập nhật bằng từng giao dịch trực tiếp
          M.candles = k.map((x) => ({ o: +x[1], h: +x[2], l: +x[3], c: +x[4], n: 300 }));
          M.cur = M.candles.pop();
          M.cur.n = 0;
          M.price = M.cur.c;
        }
      }
    } catch (e) {}
    try {
      if (M.ws) M.ws.close();
      M.ws = new WebSocket("wss://stream.binance.com:9443/ws/paxgusdt@trade");
      M.ws.onopen = () => { M.realConnected = true; renderFeedBadge(); };
      M.ws.onmessage = (e) => { const p = parseFloat(JSON.parse(e.data).p); if (!Number.isNaN(p)) M.realLast = p; };
      M.ws.onerror = M.ws.onclose = () => { M.realConnected = false; if (M.real) { M.real = false; S.settings.realFeed = false; renderFeedBadge(); toast("Không kết nối được giá thật, chuyển về sóng giả lập", "⚠️"); } };
    } catch (e) { M.realConnected = false; }
  }
  function setRealFeed(on) {
    if (G.order) { toast("Chốt lệnh đang mở trước khi đổi nguồn giá", "⚠️"); return; }
    if (G.blitz && on) { toast("Blitz chỉ dùng sóng giả lập để công bằng", "⚠️"); return; }
    M.real = on; S.settings.realFeed = on; M.pending = null;
    if (on) { connectReal(); setNews("", "GIÁ THẬT", "Đang dùng giá vàng thật (PAXG). Sóng chậm hơn, không có tin giả lập."); }
    else { if (M.ws) { M.ws.onclose = null; M.ws.close(); M.ws = null; } M.realConnected = false; seedCandles(); setNews("", "THỊ TRƯỜNG", "Sóng giả lập nhanh — tin nóng báo trước 3 giây."); }
    renderFeedBadge(); save();
  }
  function renderFeedBadge() {
    const b = $("feed-badge");
    if (M.real) { b.textContent = M.realConnected ? "GIÁ THẬT LIVE" : "ĐANG KẾT NỐI..."; b.className = "feed-badge real"; }
    else { b.textContent = "SÓNG GIẢ LẬP"; b.className = "feed-badge"; }
    $("feed-toggle").textContent = M.real ? "Về sóng giả lập" : "Dùng giá vàng thật";
  }

  // ======================= TRẠNG THÁI VÁN CHƠI =======================
  const G = {
    balance: S.career.balance,
    order: null,
    streak: 0,
    armed: { shield: false, oracle: false, double: false },
    blitz: null, // { endAt, startBalance }
    floaters: []
  };
  const risk = () => RISKS.find((r) => r.id === S.settings.risk) || RISKS[2];
  const comboMult = () => 1 + 0.25 * Math.min(G.streak, 8);

  function pnlOf(o, p) {
    const raw = (p - o.entry) * o.dir * o.stake * (o.lev / 100);
    return Math.max(-o.stake, raw);
  }
  function openOrder(dir) {
    if (G.order) return;
    if (G.balance < 10) { if (G.blitz) endBlitz(); else bust(); return; }
    const r = risk();
    const stake = Math.min(G.balance, Math.max(5, G.balance * r.rate));
    const used = [];
    for (const k of ["shield", "double"]) {
      if (G.armed[k] && S.powers[k] > 0) { S.powers[k]--; used.push(k); usedPower(k); }
      G.armed[k] = false;
    }
    G.order = {
      dir, entry: M.price, stake, lev: r.lev, riskId: r.id, label: r.label,
      tp: S.settings.tp, sl: S.settings.sl, shield: used.includes("shield"), double: used.includes("double"),
      openedTick: M.tick
    };
    S.stats.trades++;
    track("trade");
    sfx.open(); haptic.hit();
    renderOrder(); renderPowers(); save();
  }
  function closeOrder(reason) {
    const o = G.order;
    if (!o) return;
    G.order = null;
    let pnl = pnlOf(o, M.price);
    let note = "";
    if (pnl < 0 && o.shield) { note = " 🛡️ Khiên chặn lỗ!"; pnl = 0; }
    if (pnl > 0 && o.double) { pnl *= 2; note = " ⚡ x2 Lời!"; }
    const before = G.balance;
    G.balance = Math.max(0, G.balance + pnl);
    floatText((pnl >= 0 ? "+" : "-") + fmt$(Math.abs(pnl)), pnl >= 0 ? "#10b981" : "#ef4444");
    flashBalance(pnl >= 0);

    if (pnl > 0) {
      G.streak++;
      S.stats.wins++;
      S.stats.bestStreak = Math.max(S.stats.bestStreak, G.streak);
      const gainPct = (pnl / Math.max(1, before)) * 100;
      const base = gainPct >= 10 ? 10 : gainPct >= 3 ? 5 : gainPct >= 0.5 ? 3 : 1;
      let coins = Math.round(base * comboMult());
      if (G.streak % 3 === 0) coins += 5;
      S.coins += coins;
      addXp(8 + Math.min(G.streak, 10) * 2);
      track("win");
      track("streak", G.streak);
      if (o.lev <= 12) track("smallWin");
      if (reason === "tp") track("tpHit");
      if (M.tick - M.lastNewsAt < 40 && o.openedTick <= M.tick) track("newsWin");
      sfx.win(); haptic.ok();
      toast(`${reason === "tp" ? "Tự chốt lời" : "Chốt lời"} +${fmt$(pnl)} (+${gainPct.toFixed(1)}%) • +${coins} xu${note}${G.streak >= 2 ? " • Chuỗi " + G.streak : ""}`, "💰");
      if (G.streak >= 5 && G.streak % 5 === 0) burst(40);
    } else {
      if (pnl < 0) { G.streak = 0; sfx.lose(); haptic.bad(); }
      addXp(3);
      const why = reason === "sl" ? "Tự cắt lỗ" : reason === "liq" ? "Cháy lệnh" : "Chốt";
      toast(`${why} ${pnl < 0 ? "-" + fmt$(-pnl) : "hoà vốn"}${note}`, pnl < 0 ? "📉" : "🛡️");
    }

    if (G.blitz) {
      // Blitz không đụng vào số dư Leo Mốc
    } else {
      S.career.balance = G.balance;
      if (G.balance > S.career.best) S.career.best = G.balance;
      track("balance", G.balance);
    }
    checkAchievements();
    save();
    renderAll();
    if (!G.blitz) checkMilestones();
    if (G.balance < 10) { if (G.blitz) { if (!G.blitz.ending) endBlitz(); } else bust(); }
  }
  function usedPower(k) {
    track("usePower");
    if (!S.stats.powersUsed.includes(k)) S.stats.powersUsed.push(k);
  }

  function checkMilestones() {
    if (G.balance >= CONFIG.MILESTONE_FINAL && !S.career.finalClaimed) {
      S.career.finalClaimed = true;
      S.coins += 300; S.powers.double += 2;
      burst(160); sfx.big(); haptic.ok(); save();
      modal({
        emoji: "👑", title: "PHÁ ĐẢO $100,000!",
        desc: "Bạn là Vua Lướt Sóng thực thụ! +300 xu và 2 vật phẩm x2 Lời. Bắt đầu mùa mới để leo lại từ đầu mà vẫn giữ kỷ lục, cấp và xu.",
        extra: inTelegram ? "" : ticketHtml("Phiếu Phá Đảo Quán Net", fmt$(G.balance)),
        actions: [
          { label: "Khoe thành tích với bạn bè", cls: "green", fn: () => share(`Mình vừa phá đảo $100,000 trong Vua Lướt Sóng Vàng!`, false) },
          { label: "Bắt đầu mùa mới ($1,000)", fn: newSeason },
          { label: "Tiếp tục chơi", cls: "ghost" }
        ]
      });
    } else if (G.balance >= CONFIG.MILESTONE_CAFE && !S.career.cafeClaimed) {
      S.career.cafeClaimed = true;
      S.coins += 100; S.powers.shield += 1;
      burst(110); sfx.big(); haptic.ok(); save();
      modal({
        emoji: "🥤", title: "CHẠM MỐC $25,000!",
        desc: inTelegram
          ? "Xuất sắc! +100 xu và 1 Khiên. Mốc tiếp theo: $100,000 để phá đảo."
          : "Xuất sắc! +100 xu và 1 Khiên. Giơ phiếu này cho thu ngân để nhận 1 lon nước hoặc +1 giờ chơi (tuỳ quán).",
        extra: inTelegram ? "" : ticketHtml("Phiếu Xác Nhận Quán Net", fmt$(G.balance)),
        actions: [{ label: "Leo tiếp lên $100,000 →" }]
      });
    }
  }
  function ticketHtml(head, value) {
    const code = "#FV-" + (1000 + ((rand() * 9000) | 0));
    return `<div class="ticket"><div class="row between"><b>${escHtml(head)}</b><span>${code}</span></div>
      <div style="margin-top:6px">${escHtml(value)}</div>
      <div class="small" style="margin-top:4px">Xác thực lúc: <b id="ticket-clock">${new Date().toLocaleString("vi-VN")}</b></div>
      <div class="small" style="margin-top:6px">👉 Đồng hồ chạy theo giây để thu ngân đối chiếu.</div></div>`;
  }
  setInterval(() => { const c = document.getElementById("ticket-clock"); if (c) c.textContent = new Date().toLocaleString("vi-VN"); }, 1000);

  function bust() {
    ensureDaily();
    const canRevive = S.career.revives > 0;
    modal({
      emoji: "💥", title: "HẾT VỐN RỒI!",
      desc: "Sóng quét ngược lệnh của bạn. Mẹo: dùng mức 1–2% và bật tự cắt lỗ để sống lâu hơn.",
      actions: [
        { label: canRevive ? `Hồi sinh với ${fmt$(CONFIG.REVIVE_BALANCE, 0)} (còn ${S.career.revives} lượt)` : "Hết lượt hồi sinh hôm nay", disabled: !canRevive, cls: "green", fn: () => revive(false) },
        { label: `Hồi sinh bằng 50 xu (đang có ${S.coins})`, disabled: S.coins < 50, fn: () => revive(true) },
        { label: S.daily.shared ? "Đã nhận thưởng chia sẻ hôm nay" : "Rủ bạn chơi: +1 hồi sinh", disabled: S.daily.shared, fn: () => { share(); setTimeout(bust, 400); } },
        { label: "Chơi lại từ $1,000", cls: "ghost", fn: () => { G.balance = S.career.balance = CONFIG.START_BALANCE; G.streak = 0; save(); renderAll(); } }
      ]
    });
  }
  function revive(paid) {
    if (paid) { if (S.coins < 50) return; S.coins -= 50; }
    else { if (S.career.revives <= 0) return; S.career.revives--; }
    G.balance = S.career.balance = CONFIG.REVIVE_BALANCE;
    G.streak = 0;
    sfx.big(); burst(40);
    toast(`Hồi sinh với ${fmt$(CONFIG.REVIVE_BALANCE, 0)}!`, "🔥");
    save(); renderAll();
  }
  function newSeason() {
    S.career.balance = G.balance = CONFIG.START_BALANCE;
    S.career.cafeClaimed = false; S.career.finalClaimed = false;
    G.streak = 0; save(); renderAll();
    toast("Mùa mới bắt đầu! Kỷ lục cũ vẫn được giữ", "🌱");
  }

  // ======================= BLITZ 60 GIÂY =======================
  function setMode(blitz) {
    if (G.order) { toast("Chốt lệnh đang mở trước khi đổi chế độ", "⚠️"); return; }
    if (blitz) {
      if (M.real) setRealFeed(false);
      modal({
        emoji: "⏱️", title: "BLITZ 60 GIÂY",
        desc: "Bắt đầu với $1,000, có 60 giây để lên cao nhất có thể. Không hồi sinh, không ảnh hưởng số dư Leo Mốc. Kết quả lưu vào Bảng vàng.",
        actions: [{ label: "Bắt đầu!", cls: "green", fn: startBlitz }, { label: "Để sau", cls: "ghost" }]
      });
    } else {
      G.blitz = null;
      G.balance = S.career.balance;
      renderAll();
    }
  }
  function startBlitz() {
    G.blitz = { endAt: Date.now() + CONFIG.BLITZ_SECONDS * 1000 };
    G.balance = CONFIG.START_BALANCE;
    G.streak = 0;
    M.nextNewsIn = 25; // có tin sớm cho kịch tính
    sfx.big(); haptic.hit();
    renderAll();
  }
  function endBlitz() {
    if (!G.blitz || G.blitz.ending) return;
    G.blitz.ending = true;
    if (G.order) closeOrder("time");
    const score = Math.round(G.balance);
    G.blitz = null;
    S.blitz.top.push(score);
    S.blitz.top.sort((a, b) => b - a);
    S.blitz.top = S.blitz.top.slice(0, 10);
    const rank = S.blitz.top.indexOf(score) + 1;
    const bonus = Math.max(0, Math.round((score - CONFIG.START_BALANCE) / 100));
    S.coins += bonus;
    track("blitzPlayed"); track("blitzScore", score);
    checkAchievements();
    save();
    if (rank === 1 && score > CONFIG.START_BALANCE) { burst(120); sfx.big(); }
    modal({
      emoji: score > CONFIG.START_BALANCE ? "🚀" : "⌛", title: `HẾT GIỜ: ${fmt$(score, 0)}`,
      desc: `${rank === 1 ? "Kỷ lục Blitz mới của bạn!" : `Xếp hạng #${rank} trong bảng vàng của bạn.`} +${bonus} xu.`,
      actions: [
        { label: "Chơi ván nữa", cls: "green", fn: startBlitz },
        { label: "Thách bạn bè vượt điểm này", fn: () => share(`Mình đạt ${fmt$(score, 0)} sau 60 giây Blitz Vua Lướt Sóng Vàng. Bạn vượt được không?`, false) },
        { label: "Về Leo Mốc", cls: "ghost", fn: () => setMode(false) }
      ]
    });
    G.balance = S.career.balance;
    renderAll();
  }

  // ======================= CHIA SẺ =======================
  function shareLink() {
    const ref = tgUser ? "tg" + tgUser.id : "quannet";
    if (CONFIG.TG_APP_LINK) return `${CONFIG.TG_APP_LINK}?startapp=${encodeURIComponent(ref)}`;
    return `${CONFIG.WEB_LINK}?ref=${encodeURIComponent(ref)}`;
  }
  function share(text, rewarded = true) {
    const msg = text || "Thách đấu Vua Lướt Sóng Vàng: từ $1,000 lên $100,000, bạn làm được không?";
    const url = shareLink();
    if (inTelegram) {
      tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(msg)}`);
    } else if (navigator.share) {
      navigator.share({ title: "Vua Lướt Sóng Vàng", text: msg, url }).catch(() => {});
    } else {
      copyText(`${msg} ${url}`);
    }
    if (rewarded) {
      ensureDaily();
      if (!S.daily.shared) {
        S.daily.shared = true;
        S.career.revives++;
        S.coins += 25;
        toast("Cảm ơn bạn đã rủ bạn bè! +1 hồi sinh, +25 xu", "🤝");
        save(); renderAll();
      }
    }
  }
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(t).then(() => toast("Đã copy link thách đấu", "✅")).catch(() => {});
    } else {
      const ta = document.createElement("textarea");
      ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast("Đã copy link thách đấu", "✅"); } catch (e) {}
      ta.remove();
    }
  }

  // ======================= VÒNG LẶP =======================
  function gameTick() {
    if (M.real) {
      if (M.realLast != null) { M.price = M.realLast; }
      M.tick++;
      pushTick(M.price);
    } else {
      synthStep(false);
      newsStep();
    }
    if (G.order) {
      const o = G.order;
      const pnl = pnlOf(o, M.price);
      if (pnl <= -o.stake * 0.95) closeOrder("liq");
      else if (o.tp > 0 && pnl >= o.stake * o.tp) closeOrder("tp");
      else if (o.sl > 0 && pnl <= -o.stake * o.sl) closeOrder("sl");
      else renderOrderPnl(pnl);
    }
    if (G.blitz) {
      const left = Math.max(0, (G.blitz.endAt - Date.now()) / 1000);
      const t = $("blitz-timer");
      t.textContent = left.toFixed(1);
      t.classList.toggle("low", left <= 10);
      if (left <= 0) endBlitz();
    }
    const px = $("px");
    const prev = M.candles.length ? M.candles[M.candles.length - 1].c : M.price;
    px.textContent = fmt$(M.price);
    px.style.color = M.price >= prev ? "#10b981" : "#ef4444";
  }
  setInterval(gameTick, CONFIG.TICK_MS);

  // ======================= BIỂU ĐỒ =======================
  const cv = $("chart"), cx = cv.getContext("2d");
  let cw = 0, ch = 0;
  function resizeChart() {
    const r = $("chart-wrap").getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = r.width; ch = r.height;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener("resize", resizeChart);
  function floatText(text, color) { G.floaters.push({ text, color, life: 60 }); }
  function drawChart() {
    if (!cw) resizeChart();
    cx.clearRect(0, 0, cw, ch);
    const all = M.cur && M.cur.n > 0 ? M.candles.concat([M.cur]) : M.candles.slice();
    if (all.length < 2) { requestAnimationFrame(drawChart); return; }
    const axisW = 58;
    const plotW = cw - axisW;
    let lo = Infinity, hi = -Infinity;
    for (const c of all) { lo = Math.min(lo, c.l); hi = Math.max(hi, c.h); }
    const o = G.order;
    if (o) {
      lo = Math.min(lo, o.entry); hi = Math.max(hi, o.entry);
    }
    const pad = Math.max(0.6, (hi - lo) * 0.12);
    lo -= pad; hi += pad;
    const top = 44, bottom = ch - 14;
    const y = (v) => bottom - ((v - lo) / (hi - lo)) * (bottom - top);
    // lưới
    cx.strokeStyle = "rgba(51,65,85,.35)"; cx.lineWidth = 1;
    cx.fillStyle = "#64748b"; cx.font = "10px Inter, sans-serif"; cx.textAlign = "left";
    for (let i = 0; i <= 4; i++) {
      const v = lo + ((hi - lo) * i) / 4;
      const yy = Math.round(y(v)) + 0.5;
      cx.beginPath(); cx.moveTo(0, yy); cx.lineTo(plotW, yy); cx.stroke();
      cx.fillText(v.toFixed(2), plotW + 6, yy + 3);
    }
    // nến
    const n = CONFIG.CANDLES + 1;
    const step = plotW / n;
    const bw = Math.max(2, step * 0.62);
    all.forEach((c, i) => {
      const xc = (i + (n - all.length)) * step + step / 2;
      const up = c.c >= c.o;
      cx.strokeStyle = cx.fillStyle = up ? "#10b981" : "#ef4444";
      cx.beginPath(); cx.moveTo(xc, y(c.h)); cx.lineTo(xc, y(c.l)); cx.stroke();
      const y1 = y(Math.max(c.o, c.c)), y2 = y(Math.min(c.o, c.c));
      cx.fillRect(xc - bw / 2, y1, bw, Math.max(1.5, y2 - y1));
    });
    // đường giá hiện tại
    const py = y(M.price);
    cx.setLineDash([3, 4]); cx.strokeStyle = "rgba(251,191,36,.7)";
    cx.beginPath(); cx.moveTo(0, py); cx.lineTo(plotW, py); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle = "#f59e0b"; cx.fillRect(plotW, py - 9, axisW, 18);
    cx.fillStyle = "#050811"; cx.font = "bold 10.5px Inter, sans-serif"; cx.fillText(M.price.toFixed(2), plotW + 5, py + 4);
    // lệnh đang mở + mức tự chốt/cắt
    if (o) {
      const line = (v, color, label) => {
        const yy = y(v);
        cx.setLineDash([6, 5]); cx.strokeStyle = color; cx.lineWidth = 1.5;
        cx.beginPath(); cx.moveTo(0, yy); cx.lineTo(plotW, yy); cx.stroke(); cx.setLineDash([]); cx.lineWidth = 1;
        cx.fillStyle = color; cx.font = "bold 10px Inter, sans-serif"; cx.fillText(label, 6, yy - 4);
      };
      const perUnit = o.stake * (o.lev / 100);
      line(o.entry, o.dir > 0 ? "#10b981" : "#ef4444", o.dir > 0 ? "VÀO MUA" : "VÀO BÁN");
      if (o.tp > 0) {
        const tpPrice = o.entry + o.dir * (o.stake * o.tp) / perUnit;
        if (tpPrice > lo && tpPrice < hi) line(tpPrice, "#38bdf8", "CHỐT LỜI");
      }
      if (o.sl > 0) {
        const slPrice = o.entry - o.dir * (o.stake * o.sl) / perUnit;
        if (slPrice > lo && slPrice < hi) line(slPrice, "#f97316", "CẮT LỖ");
      }
    }
    // chữ bay
    G.floaters = G.floaters.filter((f) => f.life > 0);
    for (const f of G.floaters) {
      f.life--;
      cx.globalAlpha = Math.min(1, f.life / 25);
      cx.fillStyle = f.color; cx.font = "900 22px Inter, sans-serif"; cx.textAlign = "center";
      cx.fillText(f.text, plotW / 2, ch / 2 - (60 - f.life) * 1.2);
      cx.textAlign = "left"; cx.globalAlpha = 1;
    }
    requestAnimationFrame(drawChart);
  }


  // ======================= ĐÀO VÀNG (lối chơi kiểu game Telegram) =======================
  // Chạm để đào, năng lượng hồi dần, thẻ thợ mỏ đào tự động cả khi vắng (tối đa 3 giờ),
  // tăng tốc mỗi ngày, giải đấu theo tổng gram. Gram là vật phẩm ảo trong game, không quy ra tiền.
  const MINE_CARDS = [
    { id: "dai", ico: "🥘", name: "Máy đãi vàng", cost: 100, inc: 30 },
    { id: "xe", ico: "🚜", name: "Xe xúc mini", cost: 600, inc: 120 },
    { id: "lo", ico: "🔥", name: "Lò luyện kim", cost: 2500, inc: 400 },
    { id: "tiem", ico: "💍", name: "Tiệm vàng phố cổ", cost: 9000, inc: 1200 },
    { id: "ket", ico: "🏦", name: "Két sắt ngân hàng", cost: 30000, inc: 3500 },
    { id: "quy", ico: "🌍", name: "Quỹ vàng toàn cầu", cost: 100000, inc: 10000 }
  ];
  const MINE_UPS = [
    { id: "tapLvl", ico: "⛏️", name: "Cuốc vàng", desc: (l) => `+${l + 1} → +${l + 2} gram mỗi chạm`, cost: (l) => Math.round(200 * Math.pow(2, l)) },
    { id: "capLvl", ico: "🔋", name: "Bình năng lượng", desc: (l) => `${mineMax(l)} → ${mineMax(l + 1)} năng lượng`, cost: (l) => Math.round(150 * Math.pow(1.9, l)) },
    { id: "regenLvl", ico: "♻️", name: "Hồi sức", desc: (l) => `${2 + l} → ${3 + l} năng lượng mỗi giây`, cost: (l) => Math.round(300 * Math.pow(2.1, l)) }
  ];
  const LEAGUES = [
    { min: 0, name: "🥉 Giải Đồng" }, { min: 5000, name: "🥈 Giải Bạc" }, { min: 50000, name: "🥇 Giải Vàng" },
    { min: 250000, name: "💠 Giải Bạch Kim" }, { min: 1000000, name: "💎 Giải Kim Cương" }, { min: 5000000, name: "👑 Huyền Thoại" }
  ];
  const MINE_MAX_LVL = 15, OFFLINE_CAP_H = 3, EX_GRAM = 500, EX_COINS = 10, EX_PER_DAY = 10;
  function mineMax(l) { return 500 + 250 * l; }
  function mineIncome(st) {
    let inc = 0;
    for (const c of MINE_CARDS) inc += c.inc * ((st.mine.cards || {})[c.id] || 0);
    return inc;
  }
  const cardCost = (c, l) => Math.round(c.cost * Math.pow(1.55, l));
  const fmtN = (v) => Math.floor(v).toLocaleString("en-US");
  let turboUntil = 0, tapTimes = [];

  function mineCatchUp(showOffline) {
    const now = Date.now();
    const m = S.mine;
    if (!m.lastAt) { m.lastAt = now; return; }
    const secs = Math.max(0, (now - m.lastAt) / 1000);
    m.lastAt = now;
    m.energy = Math.min(mineMax(m.capLvl), m.energy + secs * (2 + m.regenLvl));
    const earned = (mineIncome(S) * Math.min(secs, OFFLINE_CAP_H * 3600)) / 3600;
    if (earned > 0) { m.gram += earned; m.total += earned; }
    if (showOffline && earned >= 1 && secs > 60) {
      modal({
        emoji: "⛏️", title: `+${fmtN(earned)} gram vàng`,
        desc: `Thợ mỏ đã đào giúp bạn trong lúc vắng${secs > OFFLINE_CAP_H * 3600 ? " (tối đa 3 giờ, quay lại thường xuyên để không phí)" : ""}.`,
        actions: [{ label: "Nhận", cls: "green", fn: () => { sfx.coin(); burst(30); } }]
      });
    }
  }
  function league(total) {
    let i = 0;
    LEAGUES.forEach((l, k) => { if (total >= l.min) i = k; });
    return i;
  }
  function tapNugget(e) {
    const now = performance.now();
    tapTimes = tapTimes.filter((t) => now - t < 1000);
    if (tapTimes.length >= 20) return; // chặn auto-click
    tapTimes.push(now);
    const m = S.mine;
    const per = 1 + m.tapLvl;
    const turbo = Date.now() < turboUntil;
    if (!turbo) {
      if (m.energy < per) { $("nugget").classList.add("tired"); toast("Hết năng lượng! Chờ hồi hoặc dùng 🔋", "😮‍💨"); return; }
      m.energy -= per;
    }
    const gain = per * (turbo ? 5 : 1);
    m.gram += gain; m.total += gain; m.taps++;
    track("tap");
    const n = $("nugget");
    n.classList.add("hit"); setTimeout(() => n.classList.remove("hit"), 70);
    const zone = n.parentElement.getBoundingClientRect();
    const x = (e && e.clientX ? e.clientX : zone.left + zone.width / 2) - zone.left;
    const y = (e && e.clientY ? e.clientY : zone.top + zone.height / 2) - zone.top;
    const f = document.createElement("div");
    f.className = "tap-float"; f.textContent = "+" + gain;
    f.style.left = (x - 12) + "px"; f.style.top = (y - 20) + "px";
    $("tap-floats").appendChild(f);
    setTimeout(() => f.remove(), 800);
    if (m.taps % 4 === 0) tone(900 + (rand() * 200), "sine", 0.04, 0.04);
    haptic.tap();
    const before = league(m.total - gain), after = league(m.total);
    if (after > before) { burst(90); sfx.big(); toast(`Lên ${LEAGUES[after].name}!`, "🏆"); checkAchievements(); renderMine(); }
    renderMineLive();
    save();
  }
  function buyUpgrade(id) {
    const u = MINE_UPS.find((x) => x.id === id);
    const l = S.mine[id];
    if (!u || l >= MINE_MAX_LVL) return;
    const cost = u.cost(l);
    if (S.mine.gram < cost) { toast(`Cần thêm ${fmtN(cost - S.mine.gram)} gram`, "⚠️"); return; }
    S.mine.gram -= cost; S.mine[id]++;
    sfx.coin(); haptic.ok();
    toast(`${u.ico} ${u.name} lên cấp ${S.mine[id]}`, "🛠️");
    save(); renderMine();
  }
  function buyCard(id) {
    const i = MINE_CARDS.findIndex((x) => x.id === id);
    const c = MINE_CARDS[i];
    const l = S.mine.cards[id] || 0;
    if (i > 0 && !(S.mine.cards[MINE_CARDS[i - 1].id] > 0)) return;
    const cost = cardCost(c, l);
    if (S.mine.gram < cost) { toast(`Cần thêm ${fmtN(cost - S.mine.gram)} gram`, "⚠️"); return; }
    S.mine.gram -= cost; S.mine.cards[id] = l + 1;
    track("card");
    sfx.coin(); haptic.ok();
    toast(`${c.ico} ${c.name} cấp ${l + 1}: +${fmtN(c.inc)} gram/giờ`, "🏭");
    checkAchievements(); save(); renderMine();
  }
  function useBoost(kind) {
    ensureDaily();
    const m = S.mine;
    if (kind === "full") {
      if (m.full <= 0) return;
      m.full--; m.energy = mineMax(m.capLvl);
      toast("Năng lượng đầy bình!", "🔋");
    } else {
      if (m.turbo <= 0) return;
      m.turbo--; turboUntil = Date.now() + 15000;
      toast("TURBO 15 giây: x5 gram, không tốn năng lượng!", "🚀");
      setTimeout(renderMineLive, 15100);
    }
    sfx.big(); haptic.hit(); save(); renderMine();
  }
  function exchangeGram() {
    ensureDaily();
    const m = S.mine;
    if (m.ex >= EX_PER_DAY) { toast(`Hôm nay đã đổi đủ ${EX_PER_DAY} lần`, "⚠️"); return; }
    if (m.gram < EX_GRAM) { toast(`Cần ${EX_GRAM} gram để đổi`, "⚠️"); return; }
    m.gram -= EX_GRAM; m.ex++; S.coins += EX_COINS;
    sfx.coin(); toast(`Đổi ${EX_GRAM} gram → +${EX_COINS} xu (${m.ex}/${EX_PER_DAY} hôm nay)`, "🔁");
    save(); renderAll();
  }
  function renderMineLive() {
    const m = S.mine;
    const max = mineMax(m.capLvl);
    $("gram").textContent = fmtN(m.gram);
    $("energy").textContent = Math.floor(m.energy);
    $("energy-max").textContent = max;
    $("energy-fill").style.width = ((m.energy / max) * 100).toFixed(1) + "%";
    const turbo = Date.now() < turboUntil;
    $("per-tap").textContent = (1 + m.tapLvl) * (turbo ? 5 : 1);
    $("turbo-badge").classList.toggle("hidden", !turbo);
    $("nugget").classList.toggle("tired", !turbo && m.energy < 1 + m.tapLvl);
    const li = league(m.total);
    $("league").textContent = LEAGUES[li].name;
    const next = LEAGUES[li + 1];
    $("league-next").textContent = next ? `còn ${fmtN(next.min - m.total)} gram lên ${next.name.split(" ").slice(1).join(" ")}` : "Đỉnh cao rồi!";
    $("league-fill").style.width = next ? (((m.total - LEAGUES[li].min) / (next.min - LEAGUES[li].min)) * 100).toFixed(1) + "%" : "100%";
    document.querySelectorAll("[data-up],[data-card]").forEach((b) => {
      const cost = parseInt(b.dataset.cost, 10);
      if (!b.dataset.locked) b.disabled = !(cost > 0) || m.gram < cost;
    });
  }
  function renderMine() {
    const m = S.mine;
    $("gram-hour").textContent = "+" + fmtN(mineIncome(S));
    $("boost-full-left").textContent = `${m.full}/3 hôm nay`;
    $("boost-turbo-left").textContent = `${m.turbo}/1 hôm nay`;
    $("boost-full").disabled = m.full <= 0;
    $("boost-turbo").disabled = m.turbo <= 0;
    $("exchange-btn").disabled = m.ex >= EX_PER_DAY;
    $("upgrade-list").innerHTML = MINE_UPS.map((u) => {
      const l = m[u.id], maxed = l >= MINE_MAX_LVL, cost = maxed ? 0 : u.cost(l);
      return `<div class="list-item"><div class="ico">${u.ico}</div>
        <div class="body"><div class="title">${u.name} <span class="small">cấp ${l}</span></div><div class="sub">${maxed ? "Đã tối đa" : u.desc(l)}</div></div>
        <button type="button" class="btn" data-up="${u.id}" data-cost="${cost}">${maxed ? "MAX" : "🟡 " + fmtN(cost)}</button></div>`;
    }).join("");
    $("card-list").innerHTML = MINE_CARDS.map((c, i) => {
      const l = m.cards[c.id] || 0;
      const locked = i > 0 && !(m.cards[MINE_CARDS[i - 1].id] > 0);
      const cost = cardCost(c, l);
      return `<div class="list-item${locked ? " locked" : ""}"><div class="ico">${c.ico}</div>
        <div class="body"><div class="title">${c.name} <span class="small">cấp ${l}</span></div>
        <div class="sub">${locked ? `Mở khoá khi có ${MINE_CARDS[i - 1].name}` : `+${fmtN(c.inc)} gram/giờ mỗi cấp • đang đào ${fmtN(c.inc * l)}/giờ`}</div></div>
        <button type="button" class="btn green" data-card="${c.id}" data-cost="${cost}" ${locked ? 'data-locked="1" disabled' : ""}>🟡 ${fmtN(cost)}</button></div>`;
    }).join("");
    renderMineLive();
  }
  let mineSaveCount = 0;
  setInterval(() => {
    mineCatchUp(false);
    if (!$("view-mine").classList.contains("hidden")) renderMineLive();
    if (++mineSaveCount % 15 === 0) save(true);
  }, 1000);

  // ======================= GIAO DIỆN =======================
  function flashBalance(up) {
    const el = $("balance");
    el.classList.remove("flash-up", "flash-down");
    void el.offsetWidth;
    el.classList.add(up ? "flash-up" : "flash-down");
  }
  function renderHeader() {
    const lv = levelFromXp(S.xp);
    $("who-level").textContent = "Cấp " + lv.level;
    $("who-rank").textContent = rankName(lv.level);
    $("xp-fill").style.width = ((lv.into / lv.need) * 100).toFixed(1) + "%";
    $("coins").textContent = S.coins;
    $("sound-btn").textContent = S.settings.sound ? "🔊" : "🔇";
  }
  function renderBalance() {
    $("balance").textContent = fmt$(G.balance);
    const blitz = !!G.blitz;
    $("mode-career").classList.toggle("on", !blitz);
    $("mode-blitz").classList.toggle("on", blitz);
    $("career-side").classList.toggle("hidden", blitz);
    $("blitz-side").classList.toggle("hidden", !blitz);
    $("bal-label").textContent = blitz ? "Số dư ván Blitz" : "Số dư Leo Mốc";
    $("best").textContent = fmt$(S.career.best, 0);
    $("revives").textContent = S.career.revives;
    const goal = blitz ? 5000 : G.balance >= CONFIG.MILESTONE_CAFE ? CONFIG.MILESTONE_FINAL : CONFIG.MILESTONE_CAFE;
    const pct = clamp((G.balance / (blitz ? 5000 : CONFIG.MILESTONE_FINAL)) * 100, 0, 100);
    $("progress-fill").style.width = Math.max(1, pct) + "%";
    $("progress-pct").textContent = pct.toFixed(1) + "%";
    document.querySelector("#progress-bar .tick").style.display = blitz ? "none" : "";
    $("milestone-label").textContent = blitz
      ? `Mục tiêu Blitz: ${fmt$(goal, 0)} • Kỷ lục: ${fmt$(S.blitz.top[0] || 0, 0)}`
      : G.balance >= CONFIG.MILESTONE_CAFE ? "Mốc 2: $100,000 phá đảo" : "Mốc 1: $25,000 nhận thưởng";
    const combo = $("combo");
    combo.classList.toggle("hidden", G.streak < 2);
    combo.classList.toggle("big", G.streak >= 5);
    combo.textContent = `🔥 Chuỗi ${G.streak} • xu x${comboMult().toFixed(2).replace(/\.?0+$/, "")}`;
  }
  function renderChips() {
    const rc = $("risk-chips");
    rc.innerHTML = RISKS.map((r) => `<button type="button" class="chip${r.id === "all" ? " danger" : ""}${r.id === S.settings.risk ? " on" : ""}" data-risk="${r.id}">${r.label}</button>`).join("");
    const r = risk();
    const stake = Math.min(G.balance, Math.max(5, G.balance * r.rate));
    $("risk-hint").textContent = `${r.hint} • Cược ${fmt$(stake, 0)} mỗi lệnh`;
    $("tp-chips").innerHTML = TPS.map((t) => `<button type="button" class="chip${t.v === S.settings.tp ? " on" : ""}" data-tp="${t.v}">${t.label}</button>`).join("");
    $("sl-chips").innerHTML = SLS.map((t) => `<button type="button" class="chip${t.v === S.settings.sl ? " on" : ""}" data-sl="${t.v}">${t.label}</button>`).join("");
  }
  function renderPowers() {
    $("powers").innerHTML = Object.entries(POWERS).map(([k, p]) =>
      `<button type="button" class="power${G.armed[k] ? " armed" : ""}" data-power="${k}" ${S.powers[k] <= 0 ? "disabled" : ""}>
        <span class="cnt">${S.powers[k]}</span><span class="ico">${p.ico}</span>${p.name}${G.armed[k] ? " ✓" : ""}</button>`).join("");
  }
  function renderOrder() {
    const o = G.order;
    $("order-card").classList.toggle("hidden", !o);
    $("btn-buy").classList.toggle("hidden", !!o);
    $("btn-sell").classList.toggle("hidden", !!o);
    $("btn-close").classList.toggle("hidden", !o);
    if (!o) return;
    const card = $("order-card");
    card.style.borderColor = o.dir > 0 ? "#10b981" : "#ef4444";
    $("order-side").textContent = `${o.dir > 0 ? "▲ MUA" : "▼ BÁN"} • ${o.label}${o.shield ? " 🛡️" : ""}${o.double ? " ⚡" : ""}`;
    $("order-side").style.color = o.dir > 0 ? "#10b981" : "#ef4444";
    $("order-meta").textContent = `Vào ${o.entry.toFixed(2)} • Cược ${fmt$(o.stake, 0)}`;
    renderOrderPnl(0);
  }
  function renderOrderPnl(pnl) {
    const el = $("order-pnl");
    el.textContent = (pnl >= 0 ? "+" : "-") + fmt$(Math.abs(pnl));
    el.style.color = pnl >= 0 ? "#10b981" : "#ef4444";
    $("close-sub").textContent = `Hiện tại ${pnl >= 0 ? "+" : "-"}${fmt$(Math.abs(pnl))}`;
  }
  function renderMissions() {
    ensureDaily();
    $("login-streak").textContent = S.login.streak;
    const cb = $("checkin-btn");
    const done = S.login.last === todayKey();
    cb.disabled = done; cb.textContent = done ? "Đã nhận" : `+${10 * Math.min(7, S.login.streak + 1)} xu`;
    $("mission-list").innerHTML = todaysMissions().map((m) => {
      const prog = S.daily.progress[m.id] || 0;
      const claimed = S.daily.claimed.includes(m.id);
      const ready = prog >= m.target && !claimed;
      const shown = m.target >= 1000 ? `${fmt$(prog, 0)} / ${fmt$(m.target, 0)}` : `${prog} / ${m.target}`;
      return `<div class="list-item${claimed ? " done" : ""}">
        <div class="ico">${m.ico}</div>
        <div class="body"><div class="title">${escHtml(m.text)}</div>
          <div class="sub">${shown} • Thưởng: ${rewardText(m.reward)}</div>
          <div class="mini-bar"><div style="width:${((prog / m.target) * 100).toFixed(0)}%"></div></div></div>
        <button type="button" class="btn${ready ? " green" : " ghost"}" data-claim="${m.id}" ${ready ? "" : "disabled"}>${claimed ? "Đã nhận" : ready ? "Nhận" : "Chưa xong"}</button>
      </div>`;
    }).join("");
    $("mission-reset").textContent = "(đổi lúc 0h)";
    renderMissionDot();
  }
  function renderMissionDot() {
    const ready = todaysMissions().some((m) => (S.daily.progress[m.id] || 0) >= m.target && !S.daily.claimed.includes(m.id));
    $("mission-dot").classList.toggle("hidden", !(ready || S.login.last !== todayKey()));
  }
  function renderShop() {
    $("shop-list").innerHTML = Object.entries(POWERS).map(([k, p]) => `<div class="list-item">
      <div class="ico">${p.ico}</div>
      <div class="body"><div class="title">${p.name} <span class="small">(đang có ${S.powers[k]})</span></div><div class="sub">${p.desc}</div></div>
      <button type="button" class="btn" data-buy="${k}" ${S.coins < p.price ? "disabled" : ""}>🪙 ${p.price}</button></div>`).join("");
    const cafe = [
      { id: "drink", ico: "🥤", name: "1 lon nước / +30 phút chơi", cost: 150 },
      { id: "hour", ico: "🕐", name: "+1 giờ chơi miễn phí", cost: 300 }
    ];
    $("cafe-shop-title").classList.toggle("hidden", inTelegram);
    $("cafe-shop-list").classList.toggle("hidden", inTelegram);
    $("cafe-shop-list").innerHTML = cafe.map((c) => `<div class="list-item">
      <div class="ico">${c.ico}</div>
      <div class="body"><div class="title">${c.name}</div><div class="sub">Áp dụng tại quán có dán mã QR frogvu.com, tuỳ chủ quán.</div></div>
      <button type="button" class="btn green" data-cafe="${c.id}" data-cost="${c.cost}" data-name="${escHtml(c.name)}" ${S.coins < c.cost ? "disabled" : ""}>🪙 ${c.cost}</button></div>`).join("");
  }
  function renderStats() {
    $("st-trades").textContent = S.stats.trades;
    $("st-winrate").textContent = S.stats.trades ? Math.round((S.stats.wins / S.stats.trades) * 100) + "%" : "0%";
    $("st-beststreak").textContent = S.stats.bestStreak;
    $("lb-list").innerHTML = S.blitz.top.length
      ? S.blitz.top.slice(0, 5).map((v, i) => `<div class="lb-row"><span class="r">#${i + 1}</span><span style="flex:1">${["🥇", "🥈", "🥉", "🎖️", "🎖️"][i]} Ván Blitz</span><span class="num">${fmt$(v, 0)}</span></div>`).join("")
      : `<div class="small">Chưa có ván Blitz nào. Thử ngay ở tab Chơi!</div>`;
    $("ach-list").innerHTML = ACHIEVEMENTS.map((a) => {
      const got = S.ach.includes(a.id);
      return `<div class="list-item${got ? " done" : " locked"}"><div class="ico">${a.ico}</div><div class="body"><div class="title">${a.name}</div><div class="sub">${got ? "Đã mở khoá" : "Chưa mở khoá • +25 xu khi đạt"}</div></div></div>`;
    }).join("");
  }
  function renderAll() {
    renderHeader(); renderBalance(); renderChips(); renderPowers(); renderOrder();
    renderMissions(); renderShop(); renderStats(); renderFeedBadge(); renderMine();
    $("cafe-card").classList.toggle("hidden", inTelegram);
  }

  function switchTab(tab) {
    if (!$("view-" + tab)) tab = "play";
    ["play", "mine", "missions", "shop", "stats"].forEach((t) => $("view-" + t).classList.toggle("hidden", t !== tab));
    document.querySelectorAll(".tabbar button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    if (tab === "play") requestAnimationFrame(resizeChart);
    scrollTo(0, 0);
    if (inTelegram && tgAtLeast("6.1")) {
      if (tab === "play") tg.BackButton.hide(); else tg.BackButton.show();
    }
  }

  // ======================= SỰ KIỆN =======================
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.risk) { S.settings.risk = t.dataset.risk; sfx.tap(); haptic.tap(); renderChips(); save(); }
    else if (t.dataset.tp != null) { S.settings.tp = parseFloat(t.dataset.tp); sfx.tap(); haptic.tap(); renderChips(); save(); }
    else if (t.dataset.sl != null) { S.settings.sl = parseFloat(t.dataset.sl); sfx.tap(); haptic.tap(); renderChips(); save(); }
    else if (t.dataset.power) {
      const k = t.dataset.power;
      if (S.powers[k] <= 0) return;
      G.armed[k] = !G.armed[k];
      sfx.tap(); haptic.tap();
      toast(G.armed[k] ? `${POWERS[k].ico} ${POWERS[k].name}: ${k === "oracle" ? "sẽ dùng cho tin nóng kế tiếp" : "sẽ dùng cho lệnh tới"}` : `Đã tắt ${POWERS[k].name}`, POWERS[k].ico);
      renderPowers();
    }
    else if (t.dataset.tab) { switchTab(t.dataset.tab); sfx.tap(); haptic.tap(); }
    else if (t.dataset.goto) { switchTab(t.dataset.goto); }
    else if (t.dataset.up) buyUpgrade(t.dataset.up);
    else if (t.dataset.card) buyCard(t.dataset.card);
    else if (t.dataset.claim) { const m = MISSION_POOL.find((x) => x.id === t.dataset.claim); if (m) claimMission(m); }
    else if (t.dataset.buy) {
      const p = POWERS[t.dataset.buy];
      if (S.coins < p.price) return;
      S.coins -= p.price; S.powers[t.dataset.buy]++;
      sfx.coin(); haptic.ok(); toast(`Đã mua ${p.ico} ${p.name}`, "🛒"); save(); renderAll();
    }
    else if (t.dataset.cafe) {
      const cost = parseInt(t.dataset.cost, 10);
      if (S.coins < cost) return;
      modal({
        emoji: "🥤", title: "Đổi quà tại quầy?",
        desc: `Dùng ${cost} xu đổi "${t.dataset.name}". Chỉ bấm khi bạn đang ở quầy để thu ngân xem phiếu.`,
        actions: [
          { label: "Đổi ngay", cls: "green", fn: () => {
            S.coins -= cost; save(); renderAll(); sfx.big();
            modal({ emoji: "🎟️", title: "PHIẾU ĐỔI QUÀ", desc: "Đưa màn hình này cho thu ngân.", extra: ticketHtml("Phiếu Đổi Xu Quán Net", t.dataset.name), actions: [{ label: "Đóng phiếu", cls: "ghost" }] });
          } },
          { label: "Huỷ", cls: "ghost" }
        ]
      });
    }
  });
  $("nugget").addEventListener("pointerdown", (e) => { e.preventDefault(); tapNugget(e); });
  $("boost-full").addEventListener("click", () => useBoost("full"));
  $("boost-turbo").addEventListener("click", () => useBoost("turbo"));
  $("exchange-btn").addEventListener("click", exchangeGram);
  $("btn-buy").addEventListener("click", () => openOrder(1));
  $("btn-sell").addEventListener("click", () => openOrder(-1));
  $("btn-close").addEventListener("click", () => closeOrder("manual"));
  $("mode-career").addEventListener("click", () => { if (G.blitz) { modal({ emoji: "⏱️", title: "Bỏ ván Blitz?", desc: "Ván đang chơi sẽ không được tính.", actions: [{ label: "Bỏ ván", fn: () => { if (G.order) G.order = null; G.blitz = null; setMode(false); } }, { label: "Chơi tiếp", cls: "ghost" }] }); } });
  $("mode-blitz").addEventListener("click", () => { if (!G.blitz) setMode(true); });
  $("feed-toggle").addEventListener("click", () => setRealFeed(!M.real));
  $("sound-btn").addEventListener("click", () => { S.settings.sound = !S.settings.sound; renderHeader(); save(); });
  $("share-btn").addEventListener("click", () => share());
  $("cafe-btn").addEventListener("click", () => switchTab("shop"));
  $("checkin-btn").addEventListener("click", checkin);
  $("reset-btn").addEventListener("click", () => modal({
    emoji: "⚠️", title: "Xoá toàn bộ tiến độ?", desc: "Mất số dư, xu, cấp, vật phẩm và thành tích. Không hoàn tác được.",
    actions: [{ label: "Xoá và chơi lại", fn: () => { S = freshState(); G.balance = S.career.balance; G.order = null; G.blitz = null; G.streak = 0; save(true); renderAll(); } }, { label: "Huỷ", cls: "ghost" }]
  }));
  document.addEventListener("keydown", (e) => {
    if (!$("modal").classList.contains("hidden") || e.target.tagName === "INPUT" || $("view-play").classList.contains("hidden")) return;
    const k = e.key.toLowerCase();
    if (k === "b" && !G.order) openOrder(1);
    else if (k === "s" && !G.order) openOrder(-1);
    else if (k === " " && G.order) { e.preventDefault(); closeOrder("manual"); }
  });
  // Rời trang khi đang có lệnh: tự chốt để không bị "treo" lệnh
  document.addEventListener("visibilitychange", () => { if (document.hidden) { if (G.order) closeOrder("manual"); save(true); } });
  if (inTelegram && tgAtLeast("6.1")) tg.BackButton.onClick(() => switchTab("play"));

  // ======================= KHỞI ĐỘNG =======================
  if (tgUser) {
    const name = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ");
    $("who-name").textContent = name || "Người chơi";
    $("avatar").textContent = (tgUser.first_name || "F").slice(0, 1).toUpperCase();
  } else {
    $("who-name").textContent = "Game thủ quán net";
  }
  const params = new URLSearchParams(location.search);
  const ref = (inTelegram && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || params.get("ref");
  if (ref && !S.ref) { S.ref = String(ref).slice(0, 40); save(); }

  ensureDaily();
  mineCatchUp(S.stats.trades > 0 || S.mine.total > 0);
  seedCandles();
  if (S.settings.realFeed) setRealFeed(true);
  renderAll();
  resizeChart();
  requestAnimationFrame(drawChart);
  if (params.get("mode") === "blitz") setMode(true);
  if (S.stats.trades === 0 && S.mine.total === 0) {
    modal({
      emoji: "🪙", title: "VUA LƯỚT SÓNG VÀNG 2.0",
      desc: "Bấm MUA nếu đoán giá vàng sẽ lên, BÁN nếu đoán xuống, rồi chốt lệnh khi có lời. Tin nóng được báo trước 3 giây, hãy để ý! Leo từ $1,000 lên $100,000 hoặc thử Blitz 60 giây.",
      actions: [{ label: "Chơi ngay", cls: "green" }]
    });
  }

  // Cho phép kiểm thử tự động đọc trạng thái
  if (params.get("tab")) switchTab(params.get("tab"));
  window.__fvGame = { S: () => S, G, M, openOrder, closeOrder, startBlitz, endBlitz, tapNugget, buyCard, buyUpgrade };
})();
