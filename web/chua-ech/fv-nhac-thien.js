/* Chùa Ếch - nhạc nền thiền tự tổng hợp bằng Web Audio (không dùng file nhạc, không bản quyền bên thứ ba).
   Gồm: nền ngân trầm, chuông xoay (singing bowl) theo thang ngũ cung, chuông gia trì nhỏ, đại hồng chung xa.
   Chỉ phát sau khi người chơi chạm vào trang (theo quy định tự phát của trình duyệt). */
(function () {
    'use strict';
    var KEY = 'fv_music';
    var want = true;
    try { want = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
    var ctx = null, master = null, wet = null, playing = false, timers = [], droneNodes = [];
    var PENTA = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];

    function $(id) { return document.getElementById(id); }
    function btnUI() {
        var b = $('fvMusicBtn');
        if (!b) return;
        b.textContent = want ? '🎵' : '🔕';
        b.style.opacity = want ? '1' : '0.6';
        b.title = want ? 'Tắt nhạc thiền' : 'Bật nhạc thiền';
    }
    function makeReverb() {
        var len = Math.floor(ctx.sampleRate * 3.2);
        var buf = ctx.createBuffer(2, len, ctx.sampleRate);
        for (var c = 0; c < 2; c++) {
            var d = buf.getChannelData(c);
            for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
        }
        var conv = ctx.createConvolver();
        conv.buffer = buf;
        return conv;
    }
    function init() {
        if (ctx) return true;
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        var rev = makeReverb();
        wet = ctx.createGain();
        wet.gain.value = 0.55;
        wet.connect(rev);
        rev.connect(master);
        return true;
    }
    function tone(freq, partials, gain, decay, when, pan) {
        var t = ctx.currentTime + (when || 0);
        var p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
        if (p) { p.pan.value = pan || 0; g.connect(p); p.connect(master); p.connect(wet); }
        else { g.connect(master); g.connect(wet); }
        partials.forEach(function (pt) {
            [0, 1.3].forEach(function (det) { // cặp lệch nhẹ tạo tiếng ngân "ừm ừm" của chuông xoay
                var o = ctx.createOscillator();
                var og = ctx.createGain();
                o.type = 'sine';
                o.frequency.value = freq * pt[0] + det;
                og.gain.setValueAtTime(pt[1] * 0.5, t);
                og.gain.exponentialRampToValueAtTime(0.0001, t + decay * pt[2]);
                o.connect(og); og.connect(g);
                o.start(t); o.stop(t + decay + 0.1);
            });
        });
    }
    function bowl() {
        var f = PENTA[Math.floor(Math.random() * PENTA.length)];
        tone(f, [[1, 1, 1], [2.71, 0.45, 0.6], [5.15, 0.18, 0.3]], 0.16, 7.5, 0, Math.random() * 1.2 - 0.6);
    }
    function smallBell() {
        tone(880 * (Math.random() < 0.5 ? 1 : 1.122), [[1, 1, 1], [2.4, 0.5, 0.5], [4.1, 0.25, 0.3]], 0.07, 3, 0, Math.random() * 1.4 - 0.7);
    }
    function bigBell() {
        tone(98, [[1, 1, 1], [2.0, 0.6, 0.8], [2.76, 0.5, 0.6], [5.4, 0.2, 0.35]], 0.22, 11, 0, 0);
    }
    function startDrone() {
        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 520;
        var dg = ctx.createGain(); dg.gain.value = 0.05;
        lp.connect(dg); dg.connect(master); dg.connect(wet);
        [[110, 'triangle', 0.5], [164.81, 'sine', 0.35], [220, 'sine', 0.18], [110.6, 'sine', 0.3]].forEach(function (d) {
            var o = ctx.createOscillator();
            var g = ctx.createGain();
            o.type = d[1]; o.frequency.value = d[0]; g.gain.value = d[2];
            var lfo = ctx.createOscillator(), lg = ctx.createGain();
            lfo.frequency.value = 0.05 + Math.random() * 0.08; lg.gain.value = d[2] * 0.45;
            lfo.connect(lg); lg.connect(g.gain);
            o.connect(g); g.connect(lp);
            o.start(); lfo.start();
            droneNodes.push(o, lfo);
        });
    }
    function loop(fn, minS, maxS) {
        function next() {
            var id = setTimeout(function () { if (playing && !document.hidden) fn(); next(); }, (minS + Math.random() * (maxS - minS)) * 1000);
            timers.push(id);
        }
        next();
    }
    function start() {
        if (playing || !init()) return;
        if (ctx.state === 'suspended') ctx.resume().catch(function () {});
        playing = true;
        startDrone();
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 4);
        setTimeout(function () { if (playing) bigBell(); }, 600);
        setTimeout(function () { if (playing) bowl(); }, 3500);
        loop(bowl, 6, 11);
        loop(smallBell, 14, 26);
        loop(bigBell, 50, 80);
    }
    function stop() {
        if (!playing) return;
        playing = false;
        timers.forEach(clearTimeout); timers = [];
        var t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.linearRampToValueAtTime(0, t + 1.2);
        var nodes = droneNodes; droneNodes = [];
        setTimeout(function () { nodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); }, 1400);
    }
    function firstTouch() {
        document.removeEventListener('pointerdown', firstTouch, true);
        document.removeEventListener('keydown', firstTouch, true);
        if (want) start();
    }
    function setup() {
        btnUI();
        var b = $('fvMusicBtn');
        if (b) b.addEventListener('click', function (e) {
            e.stopPropagation();
            want = !want;
            try { localStorage.setItem(KEY, want ? 'on' : 'off'); } catch (er) {}
            if (want) start(); else stop();
            btnUI();
        });
        document.addEventListener('pointerdown', firstTouch, true);
        document.addEventListener('keydown', firstTouch, true);
        document.addEventListener('visibilitychange', function () {
            if (!ctx) return;
            if (document.hidden) ctx.suspend().catch(function () {});
            else if (playing) ctx.resume().catch(function () {});
        });
        var cnt = $('fvTapCounter');
        if (cnt && window.__fvGame) cnt.textContent = (window.__fvGame.getState().tapCount || 0).toLocaleString('vi-VN');
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
