/* Semua gambar dilukis lewat kode ke tekstur (tanpa berkas gambar). Cahaya datang dari matahari di belakang:
   tepi atas hangat, sisi depan teduh keunguan. */
(function () {
  const DS = window.DS, U = DS.U, A = DS.art = {}, sh = U.shade;

  A.bake = function (w, h, draw, res = 1.5) {
    const c = document.createElement('canvas'); c.width = Math.ceil(w * res); c.height = Math.ceil(h * res);
    const g = c.getContext('2d'); g.scale(res, res); g.lineJoin = g.lineCap = 'round'; draw(g, w, h);
    return new PIXI.Texture({ source: new PIXI.CanvasSource({ resource: c, resolution: res, autoDensity: false }) });
  };
  A.spr = function (tex, x = 0, y = 0, ax = .5, ay = .5) { const s = new PIXI.Sprite(tex); s.anchor.set(ax, ay); s.position.set(x, y); return s; };
  const lin = A.lin = (g, x0, y0, x1, y1, ...st) => { const l = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => Array.isArray(c) ? l.addColorStop(c[0], c[1]) : l.addColorStop(i / (st.length - 1), c)); return l; };
  const rad = A.rad = (g, x, y, r, ...st) => { const l = g.createRadialGradient(x, y, 0, x, y, r); st.forEach((c, i) => Array.isArray(c) ? l.addColorStop(c[0], c[1]) : l.addColorStop(i / (st.length - 1), c)); return l; };
  const rr = A.rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const poly = A.poly = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); };
  const el = A.el = (g, x, y, rx, ry = rx, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); };
  const line = A.line = (g, col, w, ...p) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.stroke(); };

  function wood(g, x, y, w, h, base, r) {                     // papan dengan serat
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = base; g.fillRect(x, y, w, h);
    g.globalAlpha = .22; const hor = w > h, n = Math.max(2, Math.round((hor ? h : w) / 5));
    for (let i = 0; i < n; i++) {
      g.strokeStyle = i % 2 ? sh(base, -.45) : sh(base, .25); g.lineWidth = r(.6, 1.6); g.beginPath();
      if (hor) { const yy = y + r(h); g.moveTo(x, yy); g.bezierCurveTo(x + w * .3, yy + r(-3, 3), x + w * .6, yy + r(-3, 3), x + w, yy); }
      else { const xx = x + r(w); g.moveTo(xx, y); g.bezierCurveTo(xx + r(-2, 2), y + h * .3, xx + r(-2, 2), y + h * .7, xx, y + h); }
      g.stroke();
    }
    g.restore();
  }
  A.wood = wood;

  /* ---- langit ---- */
  A.build = function () {
    const T = A.T = {}, B = A.bake;
    T.glow = B(256, 256, (g) => { g.fillStyle = rad(g, 128, 128, 128, [0, 'rgba(255,255,255,1)'], [.18, 'rgba(255,255,255,.62)'], [.45, 'rgba(255,255,255,.2)'], [.75, 'rgba(255,255,255,.05)'], [1, 'rgba(255,255,255,0)']); g.fillRect(0, 0, 256, 256); }, 1);
    T.dot = B(32, 32, g => { g.fillStyle = rad(g, 16, 16, 15, [0, '#fff'], [.55, '#fff'], [1, 'rgba(255,255,255,0)']); g.fillRect(0, 0, 32, 32); }, 1);
    T.white = B(8, 8, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); }, 1);
    T.star = B(48, 48, g => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 9 : 22; g.lineTo(24 + Math.cos(a) * r, 24 + Math.sin(a) * r); } g.closePath(); g.fill(); });
    T.spark = B(64, 64, g => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 5 : 30; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.closePath(); g.fill(); });
    T.ring = B(128, 48, g => { g.strokeStyle = '#fff'; g.lineWidth = 4; el(g, 64, 24, 58, 19); g.stroke(); g.globalAlpha = .45; g.lineWidth = 2; el(g, 64, 24, 42, 13); g.stroke(); });
    T.drop = B(20, 30, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(10, 1); g.quadraticCurveTo(20, 18, 17, 23); g.arc(10, 21, 8, .2, Math.PI - .2); g.quadraticCurveTo(0, 18, 10, 1); g.fill(); });
    T.rain = B(8, 70, g => { g.fillStyle = lin(g, 0, 0, 0, 70, 'rgba(255,255,255,0)', 'rgba(255,255,255,.9)'); rr(g, 2.5, 0, 3, 70, 2); g.fill(); }, 1);
    T.shadow = B(100, 30, g => { g.fillStyle = 'rgba(30,8,40,.5)'; el(g, 50, 15, 46, 12); g.fill(); g.globalAlpha = .4; el(g, 50, 15, 49, 14.5); g.fill(); }, 1);
    T.heart = B(48, 44, g => { g.fillStyle = '#ff4d79'; g.beginPath(); g.moveTo(24, 42); g.bezierCurveTo(-14, 18, 6, -8, 24, 10); g.bezierCurveTo(42, -8, 62, 18, 24, 42); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; el(g, 14, 13, 5, 3.5, -.6); g.fill(); });

    /* kabut, berkas sinar, bingkai gelap, layar jauh, lampion air */
    T.kabut = B(420, 90, (g, w, h) => { const r = U.rng(41); for (let i = 0; i < 46; i++) { const x = r(50, w - 50), k = 1 - Math.abs(x / w - .5) * 1.5, y = h / 2 + r(-16, 16), q = r(24, 50) * Math.max(.25, k); g.save(); g.translate(x, y); g.scale(1.9, .55); g.fillStyle = rad(g, 0, 0, q, 'rgba(255,255,255,.13)', 'rgba(255,255,255,0)'); g.fillRect(-q, -q, q * 2, q * 2); g.restore(); } }, 1);
    T.berkas = B(1500, 1500, g => { const r = U.rng(23); g.translate(750, 750); for (let i = 0; i < 30; i++) { const a = r(6.283), w = r(.015, .07); g.fillStyle = rad(g, 0, 0, 740, [0, 'rgba(255,255,255,.34)'], [.35, 'rgba(255,255,255,.14)'], [1, 'rgba(255,255,255,0)']); for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 740, a - w * (1 - j * .22), a + w * (1 - j * .22)); g.globalAlpha = .3; g.fill(); } } }, .5);
    T.bingkai = B(270, 480, (g, w, h) => { g.save(); g.translate(w / 2, h * .46); g.scale(1, h / w); g.fillStyle = rad(g, 0, 0, w * .82, [0, 'rgba(18,6,40,0)'], [.55, 'rgba(18,6,40,0)'], [1, 'rgba(18,6,40,.62)']); g.fillRect(-w, -w, w * 2, w * 2); g.restore(); }, 1);
    T.layar = B(80, 90, g => { g.fillStyle = '#3a1f42'; g.beginPath(); g.moveTo(6, 74); g.quadraticCurveTo(40, 84, 76, 72); g.quadraticCurveTo(68, 88, 58, 88); g.lineTo(20, 88); g.fill(); g.fillStyle = lin(g, 0, 0, 80, 0, '#5e3050', '#c06a58'); g.beginPath(); g.moveTo(38, 6); g.quadraticCurveTo(66, 36, 70, 68); g.lineTo(40, 72); g.fill(); g.fillStyle = '#6d3a55'; g.beginPath(); g.moveTo(35, 14); g.quadraticCurveTo(14, 40, 10, 68); g.lineTo(35, 72); g.fill(); });
    T.lampion = B(70, 74, g => { g.fillStyle = '#5b2f3c'; el(g, 35, 60, 32, 8); g.fill(); g.fillStyle = '#8a4a46'; el(g, 35, 57, 31, 7); g.fill(); g.fillStyle = lin(g, 0, 10, 0, 58, '#ff9a4a', '#ffd98a', '#fff6cf'); poly(g, 14, 12, 56, 12, 52, 57, 18, 57); g.fill(); g.fillStyle = 'rgba(190,70,40,.35)'; g.fillRect(33.5, 12, 3, 45); g.strokeStyle = '#a5483a'; g.lineWidth = 3; g.beginPath(); g.moveTo(14, 12); g.lineTo(56, 12); g.stroke(); });

    /* ---- kampung jauh di kiri, rumah panggung ---- */
    T.village = B(430, 130, (g, w, h) => {
      const r = U.rng(17);
      const house = (x, y, s, c, roof) => {
        g.save(); g.translate(x, y); g.scale(s, s);
        for (let i = 0; i < 4; i++) line(g, '#3a1d42', 3, -24 + i * 16, 0, -24 + i * 16, 22);
        g.fillStyle = c; g.fillRect(-29, -30, 58, 31); g.fillStyle = 'rgba(60,20,70,.25)'; g.fillRect(-29, -30, 58, 8);
        g.fillStyle = '#ffd877'; g.fillRect(-20, -20, 12, 13); g.fillRect(7, -20, 12, 13); line(g, '#6a3a40', 1.6, -14, -20, -14, -7); line(g, '#6a3a40', 1.6, 13, -20, 13, -7);
        g.fillStyle = roof; poly(g, -39, -28, -20, -54, 20, -54, 39, -28); g.fill(); g.fillStyle = 'rgba(255,205,140,.45)'; poly(g, -20, -54, 20, -54, 22, -50, -22, -50); g.fill();
        g.fillStyle = '#5a3350'; g.fillRect(-34, 0, 68, 4); g.restore();
      };
      house(34, 98, .9, '#a86277', '#6b3257'); house(176, 104, .72, '#c07c74', '#7a3a4e'); house(104, 104, 1.02, '#8d6a92', '#54305f'); house(246, 108, .62, '#b16b80', '#673255'); house(304, 111, .5, '#a86277', '#5d3055');
      g.fillStyle = '#4b2a5c'; g.fillRect(0, 122, w, 8);
    });
    const palm = (seed, H) => B(230, H, (g, w, h) => {
      const r = U.rng(seed), x0 = 90, x1 = 122, top = 84;
      g.strokeStyle = lin(g, x0, h, x1, top, '#3b1f3e', '#7a4350'); for (let i = 0; i < 26; i++) { const t = i / 25, t2 = (i + 1) / 25; g.lineWidth = 17 - t * 7; g.beginPath(); g.moveTo(U.lerp(x0, x1, t * t), U.lerp(h, top, t)); g.lineTo(U.lerp(x0, x1, t2 * t2), U.lerp(h, top, t2)); g.stroke(); }
      for (let i = 0; i < 20; i++) { const t = i / 20; line(g, 'rgba(255,190,130,.25)', 2, U.lerp(x0, x1, t * t) - 5, U.lerp(h, top, t), U.lerp(x0, x1, t * t) + 6, U.lerp(h, top, t) - 3); }
      const leaf = (a, len, c) => { g.save(); g.translate(x1, top); const ex = Math.cos(a) * len, ey = Math.sin(a) * len * .55 + len * .32, mx = Math.cos(a) * len * .55, my = Math.sin(a) * len * .7 - 26; g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(mx, my - 12, ex, ey); const n = 9; for (let i = n; i >= 0; i--) { const t = i / n, q = 1 - t, px = 2 * q * t * mx + t * t * ex, py = 2 * q * t * my + t * t * ey; g.lineTo(px, py + 21 * Math.sin(Math.PI * Math.min(1, t + .1))); if (i) { const t3 = (i - .5) / n, q3 = 1 - t3; g.lineTo(2 * q3 * t3 * mx + t3 * t3 * ex, 2 * q3 * t3 * my + t3 * t3 * ey + 5); } } g.closePath(); g.fill(); g.restore(); };
      [-2.9, -2.3, -.9, -.25, .3, 2.9].forEach((a, i) => leaf(a, r(82, 104), i % 2 ? '#33344f' : '#3e3a58')); [-3.3, -2.6, -1.7, -.6, 0].forEach((a, i) => leaf(a, r(78, 100), i % 2 ? '#4c5a5c' : '#5d6b5b'));
      g.fillStyle = '#6d3b3c'; [[112, 92], [126, 97], [136, 88]].forEach(p => { el(g, p[0], p[1], 9, 10); g.fill(); });
    });
    T.palm = [palm(2, 330), palm(9, 270)];

    /* ---- mercusuar ---- */
    T.lighthouse = B(250, 400, (g, w, h) => {
      const cx = 125, r = U.rng(4);
      g.fillStyle = lin(g, 0, 330, 0, 400, '#7b4a77', '#3f2352'); g.beginPath(); g.moveTo(4, 400); [[18, 372], [44, 366], [62, 344], [96, 336], [150, 332], [186, 346], [206, 368], [236, 376], [248, 400]].forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,190,140,.4)'; poly(g, 62, 344, 96, 336, 150, 332, 146, 342, 98, 347); g.fill(); poly(g, 18, 372, 44, 366, 50, 374, 22, 380); g.fill();
      g.fillStyle = '#b76a6f'; g.fillRect(152, 312, 40, 28); g.fillStyle = '#5e2f56'; poly(g, 146, 314, 158, 296, 188, 296, 198, 314); g.fill(); g.fillStyle = '#ffd877'; g.fillRect(166, 319, 11, 12);
      const body = () => { poly(g, cx - 32, 340, cx - 21, 112, cx + 21, 112, cx + 32, 340); };
      body(); g.fillStyle = lin(g, cx - 32, 0, cx + 32, 0, '#e8b9b4', '#fff0dc', '#ffd9a6'); g.fill(); g.save(); body(); g.clip();
      g.fillStyle = '#d94452'; [[128, 44], [214, 46], [300, 44]].forEach(b => g.fillRect(cx - 40, b[0], 80, b[1])); g.fillStyle = 'rgba(80,20,90,.32)'; g.fillRect(cx - 40, 100, 24, 260); g.fillStyle = 'rgba(255,225,160,.55)'; g.fillRect(cx + 17, 100, 18, 260); g.restore();
      g.fillStyle = '#5a2b50'; [150, 238].forEach(y => { rr(g, cx - 5, y, 11, 17, 5); g.fill(); }); rr(g, cx - 8, 312, 16, 28, 7); g.fill();
      g.fillStyle = '#53294f'; rr(g, cx - 32, 103, 64, 10, 3); g.fill(); for (let i = -28; i <= 28; i += 8) line(g, '#53294f', 2, cx + i, 104, cx + i, 88); line(g, '#53294f', 3, cx - 30, 88, cx + 30, 88);
      g.fillStyle = lin(g, 0, 62, 0, 103, '#fffbe0', '#ffd15c'); g.fillRect(cx - 15, 60, 30, 43); line(g, '#53294f', 3, cx - 15, 60, cx - 15, 103); line(g, '#53294f', 3, cx + 15, 60, cx + 15, 103); line(g, '#53294f', 2, cx, 60, cx, 103);
      g.fillStyle = lin(g, cx - 24, 0, cx + 24, 0, '#a22f45', '#e95a5a', '#ff9a6b'); g.beginPath(); g.moveTo(cx - 25, 62); g.quadraticCurveTo(cx - 18, 34, cx, 30); g.quadraticCurveTo(cx + 18, 34, cx + 25, 62); g.fill(); el(g, cx, 27, 5); g.fill(); line(g, '#53294f', 2, cx, 24, cx, 10);
    });
    T.beam = B(620, 150, (g, w, h) => { g.fillStyle = lin(g, 0, 0, w, 0, 'rgba(255,240,180,.85)', 'rgba(255,240,180,.25)', 'rgba(255,240,180,0)'); poly(g, 0, h / 2 - 7, w, 0, w, h, 0, h / 2 + 7); g.fill(); }, 1);

    /* ---- warung ---- */
    T.warung = B(330, 330, (g, w, h) => {
      const r = U.rng(31);
      [30, 92, 238, 296].forEach(x => { wood(g, x - 7, 236, 14, 94, '#5b3440', r); g.fillStyle = 'rgba(30,8,45,.4)'; g.fillRect(x - 7, 236, 6, 94); });
      g.fillStyle = '#6b3b46'; g.fillRect(26, 92, 278, 150);                              // ruang dalam
      g.fillStyle = rad(g, 165, 118, 160, [0, '#ffce74'], [.55, '#d77d4a'], [1, '#6f3344']); g.fillRect(34, 92, 262, 100);
      wood(g, 40, 122, 250, 6, '#7d4a3c', r); const jar = (x, c, hh, ww = 15) => { g.fillStyle = c; rr(g, x, 122 - hh, ww, hh, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 3, 122 - hh + 3, 3, hh - 7); g.fillStyle = '#d94452'; g.fillRect(x + 1, 122 - hh - 4, ww - 2, 5); };
      jar(48, '#ffd76a', 20); jar(68, '#7ec7a4', 17); jar(88, '#f08a5a', 21); jar(236, '#9ad0e8', 20); jar(256, '#ffe6b0', 16); jar(272, '#e07a86', 20, 13);
      for (let i = 0; i < 6; i++) { g.fillStyle = ['#ffb04a', '#e65a55', '#7fb56a'][i % 3]; rr(g, 112 + i * 7, 96, 5, 15, 2); g.fill(); }
      for (let i = 0; i < 9; i++) wood(g, 22 + i * 32, 186, 31, 52, i % 2 ? '#a9654a' : '#b87252', r);  // meja depan
      g.fillStyle = lin(g, 0, 186, 0, 238, 'rgba(70,20,80,0)', 'rgba(70,20,80,.5)'); g.fillRect(22, 186, 288, 52);
      wood(g, 14, 176, 304, 13, '#d08a5a', r); g.fillStyle = 'rgba(255,226,160,.6)'; g.fillRect(14, 176, 304, 3);
      // kaleng kerupuk, teko, pisang
      g.fillStyle = '#5fb3b0'; rr(g, 244, 138, 34, 39, 5); g.fill(); g.fillStyle = '#ffe9c0'; el(g, 261, 158, 11); g.fill(); g.fillStyle = '#e9b36a'; el(g, 257, 156, 4); g.fill(); el(g, 265, 160, 4); g.fill(); g.fillStyle = '#d94452'; g.fillRect(242, 134, 38, 6);
      g.fillStyle = '#c9c3d2'; el(g, 72, 163, 17, 14); g.fill(); line(g, '#c9c3d2', 5, 87, 160, 97, 149); line(g, '#4a3a50', 3, 60, 152, 72, 140, 84, 152);
      // papan nama
      g.save(); g.translate(165, 214); wood(g, -84, -17, 168, 34, '#7b4336', r); g.strokeStyle = '#4a2434'; g.lineWidth = 3; g.strokeRect(-84, -17, 168, 34); g.fillStyle = '#ffe3a1'; g.font = '800 21px Grandstander, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Warung Senja', 0, 2); g.restore();
      wood(g, 26, 78, 12, 110, '#80493f', r); wood(g, 292, 78, 12, 110, '#80493f', r);
      // atap seng bergelombang lalu tenda belang
      g.save(); poly(g, 2, 70, 44, 8, 286, 8, 328, 70); g.clip(); for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? '#b5505a' : '#cf6a62'; poly(g, 44 + i * 10.1, 8, 54 + i * 10.1, 8, 2 + (i + 1) * 13.6, 70, 2 + i * 13.6, 70); g.fill(); } g.fillStyle = lin(g, 0, 8, 0, 70, 'rgba(255,220,150,.55)', 'rgba(255,200,140,0)', 'rgba(70,20,80,.35)'); g.fillRect(0, 0, w, 80); g.restore();
      for (let i = 0; i < 11; i++) { const x = 4 + i * 29.3; g.fillStyle = i % 2 ? '#fff0d2' : '#2f9c95'; g.beginPath(); g.moveTo(x, 66); g.lineTo(x + 29.3, 66); g.lineTo(x + 29.3, 92); g.arc(x + 14.6, 92, 14.6, 0, Math.PI); g.closePath(); g.fill(); }
      g.fillStyle = lin(g, 0, 66, 0, 108, 'rgba(255,220,160,.35)', 'rgba(60,15,80,.35)'); g.fillRect(4, 66, 322, 26);
    });

    /* ---- dermaga ---- */
    T.pier = DS.ROWS.map((R, k) => B(R.end + 20, 150, (g, w, h) => {
      const r = U.rng(50 + k), end = R.end, s = R.ps, top = 8, deck = 46 * s, fas = 24 * s;
      const tones = ['#c98554', '#bd7a50', '#d49460', '#b8734c', '#c67f58'];
      for (let x = 40; x < end; x += 128) { const pw = 17 * s; wood(g, x, top + deck, pw, h - top - deck, '#6b3d44', r); g.fillStyle = 'rgba(40,10,60,.42)'; g.fillRect(x, top + deck, pw * .45, h); g.fillStyle = 'rgba(255,190,130,.4)'; g.fillRect(x + pw - 3, top + deck + fas, 2, 60); }
      g.fillStyle = 'rgba(50,14,66,.8)'; g.fillRect(0, top + deck + fas, end - 4, 9);
      const vx = 540; for (let x = -30, i = 0; x < end; i++) { const pw = r(25, 34) * s, a = x, b = Math.min(end, x + pw), f = v => vx + (v - vx) * .965; g.fillStyle = tones[Math.floor(r(5))]; poly(g, f(a), top, f(b), top, b, top + deck, a, top + deck); g.fill(); g.save(); g.clip(); g.globalAlpha = .25; for (let j = 0; j < 3; j++) line(g, j ? '#7d4536' : '#f0b57e', 1.2, f(a) + r(pw), top, a + r(pw), top + deck); g.restore(); line(g, 'rgba(74,30,50,.75)', 2, f(b), top, b, top + deck); g.fillStyle = 'rgba(74,30,50,.7)'; el(g, U.lerp(f(a), f(b), .5), top + 7, 1.7); g.fill(); el(g, (a + b) / 2, top + deck - 7, 2); g.fill(); x += pw; }
      g.fillStyle = lin(g, 0, top, 0, top + deck, 'rgba(255,222,150,.5)', 'rgba(255,190,120,.05)', 'rgba(90,30,90,.22)'); g.fillRect(0, top, end, deck);
      g.fillStyle = 'rgba(255,238,190,.75)'; g.fillRect(0, top - 1, end - 2, 2.5);
      wood(g, 0, top + deck, end, fas, '#96573f', r); g.fillStyle = lin(g, 0, top + deck, 0, top + deck + fas, 'rgba(255,200,140,.3)', 'rgba(70,20,80,.45)'); g.fillRect(0, top + deck, end, fas); line(g, 'rgba(255,214,150,.7)', 2, 0, top + deck + 1, end, top + deck + 1);
      for (let x = 60; x < end; x += 128) { g.fillStyle = '#4a2438'; el(g, x, top + deck + fas / 2, 3); g.fill(); }
    }, 1.25));
    T.tangga = B(44, 74, g => { const r = U.rng(8); wood(g, 5, 0, 7, 74, '#a9654a', r); wood(g, 32, 0, 7, 74, '#a9654a', r); for (let y = 12; y < 70; y += 15) { wood(g, 6, y, 32, 6, '#c98554', r); g.fillStyle = 'rgba(50,14,66,.4)'; g.fillRect(8, y + 6, 28, 3); } });
    T.bollard = B(40, 60, g => { const r = U.rng(3); wood(g, 9, 10, 22, 50, '#8a5043', r); g.fillStyle = 'rgba(50,14,66,.35)'; g.fillRect(9, 10, 9, 50); g.fillStyle = '#d99a66'; el(g, 20, 11, 11, 5); g.fill(); g.strokeStyle = '#ead2a2'; g.lineWidth = 4; [26, 31, 36].forEach(y => { g.beginPath(); g.ellipse(20, y, 12, 4, 0, 0, Math.PI); g.stroke(); }); });
    T.lamp = B(60, 190, g => { const r = U.rng(6); wood(g, 11, 14, 9, 176, '#7c463f', r); g.fillStyle = 'rgba(255,205,140,.5)'; g.fillRect(18, 14, 2, 176); line(g, '#5f3440', 6, 15, 22, 44, 18); line(g, '#5f3440', 4, 16, 42, 34, 21); line(g, '#3b2130', 2, 42, 18, 42, 32); });
    T.lantern = B(44, 58, g => { g.fillStyle = '#4a2840'; poly(g, 8, 16, 22, 4, 36, 16); g.fill(); g.fillStyle = lin(g, 0, 16, 0, 48, '#ffdf7e', '#fff7cf', '#ffb84a'); rr(g, 9, 16, 26, 32, 5); g.fill(); line(g, '#4a2840', 2.5, 22, 16, 22, 48); line(g, '#4a2840', 2.5, 9, 32, 35, 32); g.strokeStyle = '#4a2840'; g.lineWidth = 3; rr(g, 9, 16, 26, 32, 5); g.stroke(); g.fillStyle = '#4a2840'; rr(g, 6, 47, 32, 6, 2); g.fill(); });
    T.crate = B(80, 66, g => { const r = U.rng(9); for (let i = 0; i < 4; i++) wood(g, 4, 8 + i * 14, 72, 12.5, i % 2 ? '#b0703f' : '#c28149', r); [4, 66].forEach(x => wood(g, x, 6, 10, 58, '#8f5636', r)); g.fillStyle = '#8fb8c9'; [[22, 8, .2], [40, 6, -.3], [56, 9, .4]].forEach(f => { el(g, f[0], f[1], 13, 6, f[2]); g.fill(); }); g.fillStyle = '#fff'; [[14, 6], [31, 8], [47, 5]].forEach(p => { el(g, p[0], p[1], 1.8); g.fill(); }); g.fillStyle = 'rgba(255,215,150,.35)'; g.fillRect(4, 8, 72, 4); });
    T.barrel = B(56, 70, g => { g.fillStyle = lin(g, 4, 0, 52, 0, '#6b3a40', '#b36c48', '#e0a066'); g.beginPath(); g.moveTo(9, 10); g.quadraticCurveTo(-1, 36, 9, 64); g.lineTo(47, 64); g.quadraticCurveTo(57, 36, 47, 10); g.fill(); [20, 50].forEach(y => { g.strokeStyle = '#54324a'; g.lineWidth = 5; g.beginPath(); g.moveTo(5, y); g.quadraticCurveTo(28, y + 6, 51, y); g.stroke(); }); g.fillStyle = '#57c3c2'; el(g, 28, 11, 19, 6); g.fill(); g.strokeStyle = '#d99a66'; g.lineWidth = 3; el(g, 28, 11, 20, 7); g.stroke(); });
    T.ringbuoy = B(54, 54, g => { g.lineWidth = 14; g.strokeStyle = '#fff3dd'; el(g, 27, 27, 18); g.stroke(); g.strokeStyle = '#e4524f'; for (let i = 0; i < 4; i++) { g.beginPath(); g.lineCap = 'butt'; g.arc(27, 27, 18, i * 1.571 + .35, i * 1.571 + 1.2); g.stroke(); } });

    /* ---- perahu ---- */
    const sampan = (c1, c2) => B(230, 84, g => {
      const hull = () => { g.beginPath(); g.moveTo(4, 14); g.quadraticCurveTo(40, 34, 115, 34); g.quadraticCurveTo(190, 34, 226, 10); g.quadraticCurveTo(212, 68, 168, 78); g.lineTo(62, 78); g.quadraticCurveTo(20, 66, 4, 14); g.closePath(); };
      g.fillStyle = '#5c3140'; g.beginPath(); g.moveTo(4, 14); g.quadraticCurveTo(115, 20, 226, 10); g.quadraticCurveTo(190, 38, 115, 38); g.quadraticCurveTo(40, 38, 4, 14); g.fill();
      hull(); g.fillStyle = lin(g, 0, 20, 0, 80, c1, sh(c1, -.35)); g.fill(); g.save(); hull(); g.clip(); g.fillStyle = c2; g.beginPath(); g.moveTo(0, 26); g.quadraticCurveTo(115, 62, 230, 22); g.lineTo(230, 36); g.quadraticCurveTo(115, 76, 0, 40); g.fill(); g.fillStyle = 'rgba(60,16,80,.3)'; g.fillRect(0, 64, 230, 20); g.restore();
      g.strokeStyle = 'rgba(255,226,160,.9)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(4, 14); g.quadraticCurveTo(40, 35, 115, 35); g.quadraticCurveTo(190, 35, 226, 10); g.stroke();
      g.fillStyle = '#fff'; el(g, 198, 38, 7); g.fill(); g.fillStyle = '#2b1838'; el(g, 200, 38, 3.6); g.fill();
    });
    T.sampan = [sampan('#e5584f', '#ffd36b'), sampan('#2f9c95', '#fff0d2'), sampan('#4a6fc4', '#ffb04a'), sampan('#f0a03c', '#c8404f'), sampan('#8a55b0', '#ffe08a')];
    T.bigboat = B(330, 330, g => {
      line(g, '#5c3140', 9, 168, 40, 168, 220); line(g, '#5c3140', 6, 168, 70, 300, 150); line(g, 'rgba(70,30,60,.8)', 2, 168, 42, 30, 212); line(g, 'rgba(70,30,60,.8)', 2, 168, 42, 306, 206);
      ['#e5584f', '#ffd36b', '#2f9c95', '#fff0d2', '#e5584f', '#ffd36b'].forEach((c, i) => { const t = (i + .5) / 6, x = U.lerp(168, 30, t), y = U.lerp(42, 212, t); g.fillStyle = c; poly(g, x - 9, y + 11, x + 9, y - 11, x + 8, y + 16); g.fill(); });
      g.fillStyle = '#f3dcb8'; rr(g, 86, 148, 100, 70, 6); g.fill(); g.fillStyle = '#d0504f'; rr(g, 76, 138, 120, 15, 6); g.fill(); g.fillStyle = '#ffd877'; rr(g, 98, 164, 28, 24, 4); g.fill(); rr(g, 142, 164, 28, 24, 4); g.fill(); g.fillStyle = 'rgba(80,20,90,.28)'; g.fillRect(86, 153, 26, 65);
      const hull = () => { g.beginPath(); g.moveTo(14, 196); g.quadraticCurveTo(60, 218, 165, 216); g.quadraticCurveTo(270, 214, 322, 176); g.quadraticCurveTo(306, 270, 262, 300); g.lineTo(70, 300); g.quadraticCurveTo(28, 268, 14, 196); g.closePath(); };
      hull(); g.fillStyle = lin(g, 0, 190, 0, 300, '#2f8f9c', '#1d5470'); g.fill(); g.save(); hull(); g.clip(); g.fillStyle = '#fff0d2'; g.beginPath(); g.moveTo(0, 214); g.quadraticCurveTo(170, 246, 330, 196); g.lineTo(330, 212); g.quadraticCurveTo(170, 262, 0, 230); g.fill(); g.fillStyle = '#d0504f'; g.fillRect(0, 280, 330, 30); g.restore();
      g.strokeStyle = 'rgba(255,226,160,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(14, 196); g.quadraticCurveTo(60, 218, 165, 216); g.quadraticCurveTo(270, 214, 322, 176); g.stroke(); g.fillStyle = '#ffe3a1'; g.font = '800 19px Grandstander, sans-serif'; g.save(); g.translate(214, 256); g.rotate(-.06); g.fillText('Senja', 0, 0); g.restore();
    });

    /* ---- burung camar ---- */
    T.gullBody = B(60, 26, g => { g.fillStyle = '#fff6ee'; g.beginPath(); g.moveTo(2, 14); g.quadraticCurveTo(24, 2, 44, 7); g.arc(47, 11, 6.5, -1.4, 1.6); g.quadraticCurveTo(28, 25, 2, 14); g.fill(); g.fillStyle = '#ff9f3c'; poly(g, 52, 9, 60, 12, 52, 14); g.fill(); g.fillStyle = '#2b1838'; el(g, 49, 9.5, 1.4); g.fill(); g.fillStyle = 'rgba(120,70,140,.35)'; el(g, 26, 17, 17, 4); g.fill(); });
    T.gullWing = B(30, 62, g => { g.fillStyle = lin(g, 0, 60, 0, 0, '#fff6ee', '#d9c4d8', '#56415f'); g.beginPath(); g.moveTo(4, 60); g.quadraticCurveTo(-2, 26, 10, 2); g.quadraticCurveTo(26, 30, 26, 60); g.fill(); });

    /* ---- kucing dermaga ---- */
    T.cat = B(70, 66, g => { g.strokeStyle = '#e79243'; g.lineWidth = 8; g.beginPath(); g.moveTo(16, 56); g.quadraticCurveTo(-2, 40, 10, 26); g.stroke(); g.fillStyle = '#f2a552'; g.beginPath(); g.moveTo(16, 62); g.quadraticCurveTo(16, 30, 36, 30); g.quadraticCurveTo(58, 32, 56, 62); g.fill(); el(g, 42, 24, 17, 15); g.fill(); poly(g, 27, 18, 29, 1, 39, 11); g.fill(); poly(g, 45, 11, 56, 2, 58, 19); g.fill(); g.fillStyle = '#fff0dc'; el(g, 42, 50, 9, 11); g.fill(); el(g, 44, 30, 8, 6); g.fill(); line(g, '#c46a2c', 3, 40, 10, 40, 16); line(g, '#c46a2c', 3, 46, 10, 45, 15); g.fillStyle = '#2b1838'; el(g, 36, 23, 2.4, 3.4); g.fill(); el(g, 50, 23, 2.4, 3.4); g.fill(); g.fillStyle = '#e4526a'; poly(g, 41, 27, 47, 27, 44, 30.5); g.fill(); });

    /* ---- ikan ---- */
    T.fishShadow = B(120, 44, g => { g.fillStyle = '#1c1240'; g.beginPath(); g.moveTo(112, 22); g.quadraticCurveTo(78, 0, 36, 18); g.lineTo(6, 4); g.quadraticCurveTo(16, 22, 6, 40); g.lineTo(36, 26); g.quadraticCurveTo(78, 44, 112, 22); g.fill(); }, 1);
    T.fish = {}; DS.FISH.forEach(f => T.fish[f.id] = B(150, 96, g => drawFish(g, f), 2));
    T.bobber = B(24, 30, g => { line(g, '#4a2840', 2, 12, 2, 12, 10); g.fillStyle = '#fff6e6'; el(g, 12, 18, 9); g.fill(); g.save(); el(g, 12, 18, 9); g.clip(); g.fillStyle = '#ea4a4f'; g.fillRect(0, 6, 24, 12); g.fillStyle = 'rgba(255,255,255,.6)'; el(g, 8.5, 13.5, 2.6, 2); g.fill(); g.restore(); });
    T.bobberGold = B(24, 30, g => { line(g, '#8a5a1c', 2, 12, 2, 12, 10); g.fillStyle = lin(g, 0, 8, 0, 27, '#fff3a8', '#ffc62e', '#d98a16'); el(g, 12, 18, 9.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; el(g, 8.5, 13.5, 2.6, 2); g.fill(); });
    T.net = B(300, 200, g => { g.strokeStyle = 'rgba(255,240,200,.95)'; g.lineWidth = 2.5; for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; g.beginPath(); g.moveTo(150, 14); g.quadraticCurveTo(150 + Math.cos(a) * 90, 60, 150 - Math.cos(a) * -146, 168 + Math.sin(a) * 14); g.stroke(); } for (let j = 1; j < 7; j++) { const t = j / 7; g.beginPath(); for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, q = 1 - t, x = q * q * 150 + 2 * q * t * (150 + Math.cos(a) * 90) + t * t * (150 + Math.cos(a) * 146), y = q * q * 14 + 2 * q * t * 60 + t * t * (168 + Math.sin(a) * 14); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.fillStyle = '#ff9f3c'; for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; el(g, 150 + Math.cos(a) * 146, 168 + Math.sin(a) * 14, 6); g.fill(); } });
  };

  /* ---------- daftar ikan ---------- */
  DS.TIERS = { biasa: { n: 'Biasa', c: '#dfeaf5', w: 64 }, langka: { n: 'Langka', c: '#5fd3ff', w: 25 }, epik: { n: 'Epik', c: '#d58bff', w: 9 }, legendaris: { n: 'Legendaris', c: '#ffd447', w: 2 } };
  DS.FISH = [
    { id: 'sandal', n: 'Sandal Jepit', t: 'biasa', p: 1, shape: 'sandal', w: .5 },
    { id: 'teri', n: 'Teri', t: 'biasa', p: 10, a: '#c9d6e8', b: '#7e93b8', l: 44, h: 11 },
    { id: 'kembung', n: 'Kembung', t: 'biasa', p: 15, a: '#7fc4c9', b: '#fff1d6', l: 48, h: 17, pat: 'garis' },
    { id: 'selar', n: 'Selar', t: 'biasa', p: 18, a: '#ffd36b', b: '#fff6df', l: 46, h: 18 },
    { id: 'bandeng', n: 'Bandeng', t: 'biasa', p: 20, a: '#a9b7d6', b: '#eef3fb', l: 54, h: 16 },
    { id: 'kakap', n: 'Kakap Merah', t: 'langka', p: 45, a: '#f0585a', b: '#ffc2a8', l: 50, h: 25 },
    { id: 'kerapu', n: 'Kerapu', t: 'langka', p: 55, a: '#c0713f', b: '#f4cf9a', l: 52, h: 25, pat: 'bintik' },
    { id: 'cumi', n: 'Cumi Lampu', t: 'langka', p: 60, shape: 'cumi', a: '#ff9fb4', b: '#fff' },
    { id: 'tuna', n: 'Tuna Sirip Kuning', t: 'epik', p: 130, a: '#3b5bb0', b: '#dfe9ff', l: 60, h: 23, fin: '#ffcf3a' },
    { id: 'pari', n: 'Pari Manta', t: 'epik', p: 150, shape: 'pari', a: '#5a4fae', b: '#c9b8ff' },
    { id: 'marlin', n: 'Marlin Biru', t: 'epik', p: 160, a: '#2b6fd0', b: '#d9f0ff', l: 58, h: 18, bill: 1, fin: '#1f3f96' },
    { id: 'rajalaut', n: 'Ikan Raja Laut', t: 'legendaris', p: 450, a: '#3b49a8', b: '#8fa0ff', l: 58, h: 27, pat: 'bintik', fin: '#ffd447', dot: '#fff3b0' },
    { id: 'koi', n: 'Koi Emas Senja', t: 'legendaris', p: 500, a: '#ffb62e', b: '#fff3c4', l: 56, h: 24, pat: 'koi', fin: '#ff7a3c' }
  ];
  function drawFish(g, f) {
    const cx = 78, cy = 48;
    if (f.shape === 'sandal') { g.save(); g.translate(75, 50); g.rotate(-.25); g.fillStyle = '#2f7fc4'; rr(g, -50, -18, 100, 38, 19); g.fill(); g.fillStyle = '#fff4dd'; rr(g, -50, -23, 100, 38, 19); g.fill(); line(g, '#2f7fc4', 8, 34, -4, 6, -20); line(g, '#2f7fc4', 8, 34, -4, 6, 13); el(g, 34, -4, 5); g.fillStyle = '#2f7fc4'; g.fill(); g.restore(); return; }
    if (f.shape === 'cumi') { for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? '#ff86a2' : '#ff9fb4'; g.lineWidth = 7; g.beginPath(); g.moveTo(52, 38 + i * 4); g.bezierCurveTo(34, 24 + i * 9, 24, 40 + i * 4, 8, 22 + i * 10); g.stroke(); } g.fillStyle = lin(g, 0, 20, 0, 76, '#ffb7c6', '#ff7f9f'); g.beginPath(); g.moveTo(46, 34); g.quadraticCurveTo(100, 16, 142, 48); g.quadraticCurveTo(100, 80, 46, 62); g.fill(); poly(g, 112, 26, 140, 14, 142, 48, 140, 82, 112, 70); g.fill(); g.fillStyle = '#fff'; el(g, 62, 44, 9); g.fill(); g.fillStyle = '#2b1838'; el(g, 60, 44, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; [[88, 40], [104, 52], [92, 58]].forEach(p => { el(g, p[0], p[1], 4); g.fill(); }); return; }
    if (f.shape === 'pari') { line(g, f.a, 5, 40, 50, 4, 62); g.fillStyle = lin(g, 0, 8, 0, 90, '#8a7ee0', f.a); g.beginPath(); g.moveTo(132, 40); g.quadraticCurveTo(104, 34, 74, 4); g.quadraticCurveTo(66, 34, 36, 50); g.quadraticCurveTo(66, 62, 76, 92); g.quadraticCurveTo(104, 64, 132, 58); g.quadraticCurveTo(126, 49, 132, 40); g.fill(); g.fillStyle = f.b; el(g, 92, 49, 20, 8); g.fill(); g.fillStyle = '#fff'; el(g, 114, 39, 5); g.fill(); g.fillStyle = '#2b1838'; el(g, 115, 39, 3); g.fill(); return; }
    const L = f.l, H = f.h, fin = f.fin || sh(f.a, -.22);
    if (f.bill) line(g, sh(f.a, -.2), 4, cx + L - 6, cy + 1, 148, cy - 4);
    g.fillStyle = fin; g.beginPath(); g.moveTo(cx - L * .72, cy); g.quadraticCurveTo(cx - L - 4, cy - H * .5, cx - L - 14, cy - H * 1.15 - 4); g.quadraticCurveTo(cx - L + 2, cy, cx - L - 14, cy + H * 1.15 + 4); g.quadraticCurveTo(cx - L - 4, cy + H * .5, cx - L * .72, cy); g.fill();
    g.beginPath(); g.moveTo(cx - L * .4, cy - H * .75); g.quadraticCurveTo(cx - 4, cy - H * (f.bill ? 2.6 : 1.9), cx + L * .35, cy - H * .8); g.fill(); g.beginPath(); g.moveTo(cx - L * .25, cy + H * .8); g.quadraticCurveTo(cx - L * .2, cy + H * 1.6, cx + L * .1, cy + H * .85); g.fill();
    const body = () => { g.beginPath(); g.moveTo(cx + L, cy + 1); g.bezierCurveTo(cx + L * .6, cy - H * 1.35, cx - L * .3, cy - H * 1.2, cx - L * .86, cy); g.bezierCurveTo(cx - L * .3, cy + H * 1.2, cx + L * .6, cy + H * 1.35, cx + L, cy + 1); g.closePath(); };
    body(); g.fillStyle = lin(g, 0, cy - H, 0, cy + H, sh(f.a, .18), [.5, f.a], [.62, f.b], f.b); g.fill(); g.save(); body(); g.clip();
    if (f.pat === 'garis') for (let i = 0; i < 6; i++) line(g, 'rgba(40,60,110,.45)', 4, cx - 34 + i * 13, cy - H, cx - 38 + i * 13, cy - 2);
    if (f.pat === 'bintik') { const r = U.rng(f.p); g.fillStyle = f.dot || 'rgba(90,40,30,.55)'; for (let i = 0; i < 20; i++) { el(g, cx - L * .7 + r(L * 1.35), cy - H + r(H * 1.7), r(2, 4.4)); g.fill(); } }
    if (f.pat === 'koi') { g.fillStyle = '#ff5a36'; el(g, cx - 18, cy - 12, 17, 12, .3); g.fill(); el(g, cx + 16, cy - 15, 13, 9, -.2); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(cx - 34 + i * 13, cy - 8 + j * 10, 6, -1, 1); g.strokeStyle = 'rgba(200,100,10,.35)'; g.lineWidth = 1.5; g.stroke(); } }
    g.fillStyle = 'rgba(255,255,255,.35)'; el(g, cx + 6, cy - H * .62, L * .5, H * .16, -.05); g.fill(); g.restore();
    g.strokeStyle = 'rgba(60,20,70,.3)'; g.lineWidth = 2; g.beginPath(); g.arc(cx + L * .28, cy, H * .7, -.9, .9); g.stroke();
    g.fillStyle = sh(fin, -.05); g.beginPath(); g.moveTo(cx + L * .12, cy + 3); g.quadraticCurveTo(cx - L * .2, cy + H * .5, cx - L * .12, cy + H * .85); g.quadraticCurveTo(cx + L * .15, cy + H * .6, cx + L * .22, cy + 4); g.fill();
    g.fillStyle = '#fff'; el(g, cx + L * .62, cy - H * .22, 6.5); g.fill(); g.fillStyle = '#2b1838'; el(g, cx + L * .65, cy - H * .2, 3.8); g.fill(); g.fillStyle = '#fff'; el(g, cx + L * .67, cy - H * .3, 1.4); g.fill();
  }
})();
