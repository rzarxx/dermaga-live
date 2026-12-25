/* Gift 6 tingkat dengan antrean efek.
   Jalur kecil (tingkat 1-2) boleh tiga efek bersamaan; jalur besar (3-6) satu per satu sesuai urutan datang. */
(function () {
  const DS = window.DS, U = DS.U, A = DS.art, AR = DS.AREA;
  DS.GIFT = [null, { n: 'Kail Emas', i: 'kail' }, { n: 'Ikan Emas Melompat', i: 'ikan' }, { n: 'Jaring Raksasa', i: 'jaring' }, { n: 'Kapal Megah', i: 'kapal' }, { n: 'Paus Bintang', i: 'paus' }, { n: 'Naga Laut', i: 'naga' }];

  A.buildGift = function () {
    const T = A.T, B = A.bake, { el, poly, lin, rad, line } = A;
    T.kailEmas = B(70, 130, g => { g.strokeStyle = '#8a4a12'; g.lineWidth = 15; const p = () => { g.beginPath(); g.moveTo(44, 26); g.lineTo(44, 84); g.arc(27, 84, 17, 0, Math.PI); g.lineTo(10, 72); }; p(); g.stroke(); g.strokeStyle = lin(g, 0, 20, 70, 100, '#fff6b8', '#ffc62e', '#d98a16'); g.lineWidth = 9; p(); g.stroke(); g.fillStyle = '#ffc62e'; poly(g, 2, 78, 10, 58, 20, 76); g.fill(); g.strokeStyle = '#ffc62e'; g.lineWidth = 6; el(g, 44, 17, 9); g.stroke(); });
    T.koin = B(34, 34, g => { g.fillStyle = '#b8741a'; el(g, 17, 18, 15); g.fill(); g.fillStyle = lin(g, 0, 2, 0, 32, '#fff3a8', '#ffc62e', '#e0951e'); el(g, 17, 16, 15); g.fill(); g.strokeStyle = '#c98518'; g.lineWidth = 2.5; el(g, 17, 16, 10); g.stroke(); });
    T.aurora = B(270, 240, g => { [['120,255,214', 70], ['255,214,120', 120], ['180,140,255', 165]].forEach(([c, y], k) => { for (let x = 0; x < 270; x += 2) { const yy = y + Math.sin(x * .03 + k * 2) * 24 + Math.sin(x * .071 + k) * 10, h = 60 + 26 * Math.sin(x * .05 + k * 3); g.fillStyle = lin(g, 0, yy - h, 0, yy + 14, `rgba(${c},0)`, `rgba(${c},.34)`, `rgba(${c},0)`); g.fillRect(x, yy - h, 2, h + 14); } }); }, 1);
    T.paus = B(940, 440, g => {
      const r = U.rng(66), body = () => { g.beginPath(); g.moveTo(36, 236); g.bezierCurveTo(60, 96, 260, 40, 440, 60); g.bezierCurveTo(620, 76, 740, 160, 812, 190); g.quadraticCurveTo(836, 150, 906, 96); g.quadraticCurveTo(900, 176, 866, 212); g.quadraticCurveTo(912, 236, 934, 300); g.quadraticCurveTo(866, 282, 812, 236); g.bezierCurveTo(720, 300, 560, 372, 380, 376); g.bezierCurveTo(200, 380, 60, 350, 36, 236); g.closePath(); };
      body(); g.fillStyle = lin(g, 0, 40, 0, 380, '#5f86e0', [.35, '#33489f'], '#1b2464'); g.fill(); g.save(); body(); g.clip();
      g.fillStyle = lin(g, 0, 240, 0, 380, '#e6eeff', '#a9b9ec'); g.beginPath(); g.moveTo(30, 246); g.bezierCurveTo(200, 282, 380, 280, 560, 330); g.lineTo(380, 420); g.lineTo(20, 420); g.fill(); g.strokeStyle = 'rgba(70,90,170,.5)'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(44 + i * 6, 266 + i * 12); g.quadraticCurveTo(240, 296 + i * 11, 470 - i * 14, 320 + i * 7); g.stroke(); }
      for (let i = 0; i < 80; i++) { const x = r(120, 800), y = r(60, 230), k = r(1.2, 4.4); g.fillStyle = r() < .3 ? '#ffe28a' : 'rgba(225,238,255,.9)'; el(g, x, y, k); g.fill(); } g.strokeStyle = 'rgba(255,240,180,.55)'; g.lineWidth = 2.5; g.beginPath(); [[260, 120], [330, 96], [392, 134], [470, 112], [520, 160], [600, 150]].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.fillStyle = 'rgba(255,214,150,.35)'; g.beginPath(); g.moveTo(60, 170); g.bezierCurveTo(160, 74, 330, 52, 480, 66); g.bezierCurveTo(330, 70, 170, 100, 74, 190); g.fill(); g.restore();
      g.fillStyle = lin(g, 0, 260, 0, 430, '#4a66c0', '#1b2464'); g.beginPath(); g.moveTo(300, 286); g.quadraticCurveTo(330, 380, 440, 432); g.quadraticCurveTo(446, 350, 392, 280); g.fill();
      g.fillStyle = '#fff'; el(g, 152, 232, 15, 14); g.fill(); g.fillStyle = '#141a44'; el(g, 149, 233, 9, 10); g.fill(); g.fillStyle = '#fff'; el(g, 146, 229, 3.4); g.fill(); line(g, '#141a44', 6, 44, 262, 96, 276, 150, 272);
    }, 1);
    T.peti = B(200, 170, g => { const r = U.rng(13); g.fillStyle = rad(g, 100, 70, 95, [0, 'rgba(255,240,150,.9)'], [1, 'rgba(255,220,120,0)']); g.fillRect(0, 0, 200, 170); A.wood(g, 32, 82, 136, 70, '#a9603a', r); g.fillStyle = '#7b4030'; g.beginPath(); g.moveTo(26, 58); g.quadraticCurveTo(100, -10, 174, 58); g.lineTo(166, 72); g.quadraticCurveTo(100, 20, 34, 72); g.fill(); for (let i = 0; i < 15; i++) { g.fillStyle = i % 4 ? '#ffc62e' : '#fff0a0'; el(g, 42 + i * 8.3, 80 - Math.sin(i / 14 * 3.14) * 20 + r(6), 11); g.fill(); g.strokeStyle = '#c98518'; g.lineWidth = 2; g.stroke(); } [[74, '#ff5a6e'], [120, '#6be4ff']].forEach(q => { g.fillStyle = q[1]; poly(g, q[0], 66, q[0] + 10, 54, q[0] + 20, 66, q[0] + 10, 78); g.fill(); }); g.fillStyle = '#ffc62e'; [32, 92, 156].forEach(x => g.fillRect(x, 82, 13, 70)); g.fillRect(32, 82, 136, 9); el(g, 98, 112, 13); g.fill(); g.fillStyle = '#5a2b20'; el(g, 98, 110, 4.4); g.fill(); g.fillRect(96, 110, 4, 11); });
  };

  function pita(g, P, w0, w1, col, off = 0, k = 1) { const L = [], R = [], n = P.length; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, q = i / (n - 1), w = U.lerp(w0, w1, q * q) / 2, nx = -dy / m, ny = dx / m; L.push(P[i][0] + nx * w * (off + k), P[i][1] + ny * w * (off + k)); R.unshift(P[i][0] + nx * w * (off - k), P[i][1] + ny * w * (off - k)); } g.poly(L.concat(R)).fill(col); }

  class Gifts {
    constructor(game) { this.g = game; this.kecil = []; this.besar = []; this.jalanK = []; this.jalanB = null; this.log = []; }
    get antre() { return this.kecil.length + this.besar.length; }
    add(p, e) { const it = { p, e, lv: e.level, dur: DS.cfg.durasiGift[e.level - 1], t: 0 }; (e.level < 3 ? this.kecil : this.besar).push(it); }
    update(dt, real) {
      this.jalanK = this.jalanK.filter(i => { i.t += real; if (i.upd) i.upd(i.t, dt); if (i.t >= i.dur) { i.end && i.end(); return false; } return true; }); while (this.kecil.length && this.jalanK.length < 3) this.mulai(this.kecil.shift(), 1);
      const b = this.jalanB; if (b) { b.t += real; if (b.upd) b.upd(b.t, dt); if (b.t >= b.dur) { b.end && b.end(); this.jalanB = null; document.body.classList.remove('tayang'); } } else if (this.besar.length) this.mulai(this.besar.shift(), 0);
    }
    mulai(it, kecil) { if (kecil) this.jalanK.push(it); else { this.jalanB = it; document.body.classList.toggle('tayang', it.lv >= 4); } const { p, e } = it; it.nm = this.g.hud.esc(e.gift) + (e.count > 1 ? ` x${e.count}` : ''); DS.audio.play('gift' + it.lv); this.log.push({ lv: it.lv, at: this.g.now }); if (this.log.length > 200) this.log.shift(); this['L' + it.lv](it, p, e); }

    /* 1-9 koin: kail emas turun ke pemancing */
    L1(it, p, e) {
      const G = this.g, F = G.w.fx, c = p.ch; G.gold(p, 60 + e.total * 4); G.hud.toast('kail', p, `kirim <b>${it.nm}</b>, kail emas aktif!`, 'gift'); if (G.boss) G.damage(p, 20 + e.total * 2, 1);
      const s = A.spr(A.T.kailEmas, 0, 0, .6, .5), g = A.spr(A.T.glow, 0, 0); g.blendMode = 'add'; g.tint = 0xffd447; g.scale.set(.7); G.w.L.top.addChild(g, s);
      it.upd = t => { const x = p.ch ? p.ch.x : 490, y = p.ch ? p.ch.y - 60 * p.ch.scale : 640, k = U.back(U.clamp(t / .6)), o = U.clamp((it.dur - t) * 3); s.position.set(x, U.lerp(y - 260, y - 40, k) + Math.sin(t * 6) * 5); s.scale.set(.75 * (1 + .1 * Math.sin(t * 9))); s.alpha = g.alpha = o; g.position.set(s.x, s.y); if (!it.hit && t > .55) { it.hit = 1; F.burst(x, y, 0xffd447, 20, 260, A.T.star); if (p.ch && !G.boss) G.cast(p.ch); } if (Math.random() < .3) F.add({ add: true, tex: A.T.spark, tint: 0xffe27a, x: s.x + U.rand(-30, 30), y: s.y + U.rand(-40, 40), vy: 40, life: .7, s0: .4, s1: .02 }); }; it.end = () => { s.destroy(); g.destroy(); };
    }
    /* 10-99 koin: kawanan ikan emas melompat mengelilingi pengirim */
    L2(it, p, e) {
      const G = this.g, F = G.w.fx; G.gold(p, 150); G.hud.toast('ikan', p, `kirim <b>${it.nm}</b>, ikan emas berlompatan!`, 'gift'); if (G.boss) G.damage(p, 70 + e.total, 1); it.n = 0;
      it.upd = t => { const c = p.ch, x = c ? U.clamp(c.x, 210, 770) : 490, y = c ? c.y + 46 : DS.ROWS[1].y + 46; while (it.n < Math.min(18, t / (it.dur - 1) * 18)) { it.n++; const d = it.n % 2 ? 1 : -1, x0 = x - d * U.rand(110, 170), s = A.spr(A.T.fish.koi, x0, y); s.scale.set(.42 * d, .42); G.w.L.fx.addChild(s); G.thrown.push({ s, x0, y0: y, x1: x + d * U.rand(110, 170), y1: y, t: 0, dur: 1, h: U.rand(130, 210), lompat: d, end: q => { F.splash(q.x1, y, .8); DS.audio.play('cebur'); } }); F.splash(x0, y, .9); if (it.n % 6 === 0 && p.pts !== undefined) { const v = G.award(p, 30); if (v && c) G.float('+' + v, '#ffd447', c.x, c.y - 150 * c.scale, 34, 1.4); } } if (Math.random() < .5) F.add({ tex: A.T.koin, x: x + U.rand(-140, 140), y: y - U.rand(120, 220), vy: 60, g: 400, life: 1.1, s0: .6, s1: .5, vr: 5, floor: y, hold: 1 }); };
    }
    /* 100-499 koin: jaring untuk semua */
    L3(it, p, e) {
      const G = this.g, F = G.w.fx; G.gold(p, 180); G.award(p, 80); G.hud.banner({ kind: 'jaring', title: 'JARING RAKSASA!', name: p.name, pl: p, sub: `${it.nm} untuk semua pemancing`, dur: it.dur - .4 });
      if (G.boss && G.boss.state === 'lawan') { G.boss.stun = it.dur; G.damage(p, G.boss.max * .14 + e.total * .2, 1); return; }
      const lempar = () => DS.ROWS.forEach((R, r) => [230, 490, 750].forEach((x, i) => { const y = R.y + 62, d = r * .12 + i * .1; F.add({ tex: A.T.net, x, y: y - 40, life: 1.6, delay: d, s0: .12, s1: .85, flat: .5, hold: 1, layer: G.w.L.fx }); G.after(.5 + d, () => F.splash(x, y, 1.7)); })), panen = luck => G.chars.forEach((c, i) => G.after(1 + i * .05, () => { if (!c.dead && !G.boss && c.state !== 'walk' && !c.hop && G.phase !== 'juara') { G.dropBob(c); G.caught(c, G.roll(luck), true); } }));
      lempar(); panen(1.8); G.after(it.dur * .5, () => { DS.audio.play('jaring'); lempar(); panen(1.5); });
    }
    /* 500-999 koin: kapal megah, kembang api, bos */
    kapal(it, p) { const G = this.g; if (G.ship && !G.ship.gone) { const s = G.ship; s.pl = p; s.img = null; s.paint(); DS.photo(p.avatar, im => { if (G.ship === s) { s.img = im; s.paint(); } }); s.life = it.dur + 6; s.gx = 520; } else { G.ship = new DS.Ship(G, p); G.ship.life = it.dur + 6; } }
    api(n, dur) { const G = this.g; for (let i = 0; i < n; i++) G.after(i / n * dur, () => G.w.fx.firework(U.rand(120, 960), U.rand(130, 470))); }
    panggil(p, d, frac) { const G = this.g; if (G.boss && G.boss.state !== 'mati') { if (G.boss.state === 'lawan' || G.boss.state === 'naik') G.damage(p, G.boss.max * frac, 1); } else if (G.phase === 'juara' || G.boss) G.nextRoundBoss = true; else G.pendingBoss = d; }
    L4(it, p, e) { const G = this.g; G.gold(p, 240); G.award(p, 300); G.hud.banner({ kind: 'kapal', title: 'KAPAL MEGAH', name: p.name, pl: p, sub: `${it.nm} memanggil bos laut!`, dur: it.dur - .4, big: 1 }); this.kapal(it, p); this.api(14, it.dur - 1); this.panggil(p, it.dur - 1.5, .22); }
    /* 1.000-9.999 koin: paus bintang melompati dermaga, aurora, semua x2 */
    L5(it, p, e) {
      const G = this.g, W = G.w, F = W.fx; G.gold(p, 360); G.award(p, 700); G.hud.banner({ kind: 'paus', title: 'PAUS BINTANG', name: p.name, pl: p, sub: `${it.nm}! Semua poin x2 selama 30 detik`, dur: it.dur - .4, big: 1 }); this.kapal(it, p); this.api(16, it.dur - 2); G.after(2, () => { G.chars.forEach(c => { c.pl.x2Until = Math.max(c.pl.x2Until, G.now + 30); }); });
      const au = A.spr(A.T.aurora, 0, 0, 0, 0); au.width = DS.W; au.height = 760; au.blendMode = 'add'; au.alpha = 0; W.L.hebat.addChild(au); const s = A.spr(A.T.paus, -700, 1500, .45, .55); W.L.hebat.addChild(s); it.jump = -1; let last = -1;
      it.upd = (t, dt) => { au.alpha = .85 * U.clamp(t) * U.clamp((it.dur - t) * .8); au.x = Math.sin(t * .4) * 20; const T0 = (it.dur - 1) / 2, j = Math.min(1, Math.floor(t / T0)), q = U.clamp((t - j * T0) / (T0 * .86)), d = j ? -1 : 1, x = U.lerp(d > 0 ? -420 : 1500, d > 0 ? 1500 : -420, q), y = 1560 - Math.sin(q * Math.PI) * 860, vx = d * 1920, vy = -Math.cos(q * Math.PI) * Math.PI * 860; s.visible = q > 0 && q < 1; s.position.set(x, y); s.scale.set(-d * 1.02, 1.02); s.rotation = Math.atan2(vy, Math.abs(vx)) * d; if (q > .13 && last !== j * 2) { last = j * 2; W.shake = 16; DS.audio.play('ombak'); for (let i = 0; i < 9; i++) F.splash(x + U.rand(-160, 160), 1310 + U.rand(-30, 60), U.rand(2, 3.4)); } if (q > .84 && last === j * 2) { last = j * 2 + 1; W.shake = 20; DS.audio.play('ombak'); for (let i = 0; i < 12; i++) F.splash(x + U.rand(-260, 260), 1330 + U.rand(-40, 60), U.rand(2.2, 3.8)); G.brace(); } if (q > .1 && q < .9) for (let i = 0; i < 2; i++) F.add({ add: true, tex: A.T.star, tint: U.pick([0xffe28a, 0xbfe0ff, 0xffffff]), x: x + U.rand(-300, 300), y: y + U.rand(-120, 160), vx: -vx * .05, vy: U.rand(-40, 80), g: 160, life: U.rand(.9, 1.7), s0: U.rand(.4, .9), s1: .05, vr: 3 }); };
      it.end = () => { au.destroy(); s.destroy(); }; this.panggil(p, it.dur, .4);
    }
    /* 10.000+ koin: naga laut mengelilingi layar penuh, semua dapat ikan legendaris */
    L6(it, p, e) {
      const G = this.g, W = G.w, F = W.fx, L = W.L.hebat; G.gold(p, 600); G.award(p, 2000); G.hud.banner({ kind: 'naga', title: 'NAGA LAUT BANGKIT', name: p.name, pl: p, sub: `${it.nm}! Semua dapat ikan legendaris`, dur: it.dur - .4, big: 1 }); this.api(26, it.dur - 2);
      const dk = A.spr(A.T.white, 0, 0, 0, 0); dk.width = DS.W; dk.height = DS.H + DS.CAM; dk.tint = 0x0b0630; dk.alpha = 0; const au = A.spr(A.T.aurora, 0, 0, 0, 0); au.width = DS.W; au.height = 1000; au.blendMode = 'add'; au.alpha = 0; const N = 72, badan = new DS.Pita('badan', N), rp = new DS.Rupa('lurus', 215), hd = rp.c, gl = A.spr(A.T.glow, 0, 0), mt = A.spr(A.T.glow, .038 * 215, -.165 * 215); gl.blendMode = mt.blendMode = 'add'; gl.tint = 0xffa030; gl.scale.set(3); mt.tint = 0xffa024; hd.addChild(mt); L.addChild(dk, au, gl, badan.m, hd);
      // lintasan kepala: naik dari kiri bawah, meliuk memenuhi layar, lalu menyelam
      const D = it.dur, K = [[150, 2700], [90, 2050], [70, 1450], [130, 780], [430, 330], [820, 330], [1000, 780], [950, 1330], [640, 1640], [260, 1450], [170, 960], [420, 600], [760, 700], [860, 1080], [680, 1420], [360, 1330], [310, 980], [560, 800], [780, 1050], [760, 1600], [640, 2200], [600, 2900], [600, 3500]], at = q => { q = U.clamp(q) * (K.length - 1.001); const i = Math.floor(q), f = q - i, P = j => K[U.clamp(j, 0, K.length - 1)], a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), h = m => .5 * (2 * b[m] + (c[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * f * f + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * f * f * f); return [h(0), h(1)]; };
      it.upd = (t, dt) => {
        const o = U.clamp(t) * U.clamp((D - t) * .9); dk.alpha = .55 * o; au.alpha = o; const q = t / D, P = []; for (let i = 0; i < N; i++) P.push(at(q - i * .0036)); const a = P[0], b = P[2], ang = Math.atan2(a[1] - b[1], a[0] - b[0]), raung = Math.sin(t * 2.62) > .2 ? 1 : .3;
        it.bk = U.to(it.bk || 0, raung, 11, dt); rp.set(it.bk); rp.warna(0xffffff, U.clamp(W.flash * .5)); badan.set(P, 126, 14, -1, 0, 1.6);
        // lintasan selalu berputar searah, jadi duri punggung tetap di sisi luar lengkungan
        const kk = 1 + .03 * Math.sin(t * 6); hd.rotation = ang - Math.PI; hd.scale.set(kk, -kk); hd.position.set(a[0] + Math.cos(ang) * 95, a[1] + Math.sin(ang) * 95); gl.position.set(a[0], a[1]); gl.alpha = .32 * o; mt.scale.set(.42 + .12 * Math.sin(t * 9)); mt.alpha = .5;
        if (Math.random() < .8) F.add({ add: true, tex: A.T.glow, tint: U.pick([0xffd447, 0x6fffd0, 0xff9a3c]), x: a[0] + U.rand(-70, 70), y: a[1] + U.rand(-70, 70), life: 1, s0: U.rand(.3, .7), s1: .05 }); if (Math.random() < .5) F.add({ tex: A.T.koin, x: U.rand(DS.W), y: -30, vy: U.rand(260, 480), g: 260, life: 4.5, s0: U.rand(.7, 1.3), vr: 6, hold: 1 });
        const kp = Math.floor(t / 2.4); if (kp !== it.kp) { it.kp = kp; W.flash = .5; W.shake = 12; DS.audio.play(kp % 2 ? 'guntur' : 'raung'); } };
      G.after(D * .55, () => G.chars.forEach((c, i) => G.after(i * .06, () => { if (!c.dead && c.state !== 'walk' && !c.hop && G.phase !== 'juara' && !(G.boss && G.boss.state === 'lawan')) { G.dropBob(c); G.caught(c, U.pick(DS.FISH.filter(f => f.t === 'legendaris')), true, true); } })));
      it.end = () => { [dk, au, gl, badan.m].forEach(x => x.destroy()); badan.geo.destroy(true); hd.destroy({ children: true }); }; this.panggil(p, D + .3, .65);
    }
  }
  DS.Gifts = Gifts;
})();
