/* Bos laut (gurita, hiu, naga), kapal megah, dan panggung podium */
(function () {
  const DS = window.DS, U = DS.U, A = DS.art, sh = U.shade;
  const WL = DS.AREA.bawah + 112 + DS.CAM, WS = DS.ROWS[0].y - 48;  // garis air bos (di depan dermaga) dan garis air kapal (di belakang)
  DS.BOSS = { gurita: { n: 'Gurita Raksasa' }, hiu: { n: 'Hiu Badai' }, naga: { n: 'Naga Laut' } };

  A.buildBoss = function () {
    const T = A.T, B = A.bake, { el, rr, poly, line, lin, rad, wood } = A;
    /* ombak besar saat bos menang */
    T.ombak = B(1100, 620, g => { g.fillStyle = lin(g, 0, 60, 0, 620, '#a9dcee', [.2, '#4a9fc0'], [.6, '#1f5f86'], '#12344f'); g.beginPath(); g.moveTo(0, 620); g.bezierCurveTo(160, 560, 300, 430, 470, 250); g.bezierCurveTo(600, 110, 790, 40, 950, 120); g.bezierCurveTo(1060, 180, 1080, 300, 1000, 350); g.bezierCurveTo(1010, 260, 940, 210, 860, 250); g.bezierCurveTo(780, 300, 820, 470, 1000, 620); g.closePath(); g.fill(); const r = U.rng(5); g.lineWidth = 9; for (let i = 0; i < 11; i++) { g.strokeStyle = `rgba(214,242,250,${.18 + i % 3 * .1})`; g.beginPath(); g.moveTo(90 + i * 62, 610); g.bezierCurveTo(260 + i * 50, 520, 420 + i * 36, 330 + i * 10, 640 + i * 20, 190 + i * 14); g.stroke(); } g.fillStyle = '#f4fcff'; for (let i = 0; i < 90; i++) { const q = i / 90, a = 3.6 + q * 3.7, x = 850 + Math.cos(a) * 190 + r(-26, 26), y = 230 + Math.sin(a) * 140 + r(-20, 20); el(g, x, y, r(8, 30)); g.fill(); } g.globalAlpha = .7; for (let i = 0; i < 40; i++) { el(g, r(560, 1080), r(20, 330), r(3, 11)); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = lin(g, 0, 430, 0, 612, 'rgba(0,0,0,0)', 'rgba(0,0,0,1)'); g.fillRect(0, 430, 1100, 200); });
    T.buih = B(760, 70, g => { const r = U.rng(19); for (let i = 0; i < 150; i++) { const x = r(20, 740), k = Math.sin(x / 760 * 3.14); g.fillStyle = `rgba(${r() < .4 ? '196,226,240' : '244,251,255'},${r(.3, .9)})`; el(g, x, 34 + r(-12, 14) * k, r(4, 17) * (.35 + k * .75), r(3, 8) * (.4 + k * .7)); g.fill(); } });
    /* bayangan raksasa di bawah air dan mata yang mengintai */
    T.raksasa = B(700, 220, g => { g.translate(350, 110); g.scale(1, .31); g.fillStyle = rad(g, 0, 0, 345, [0, 'rgba(255,255,255,.96)'], [.55, 'rgba(255,255,255,.86)'], [.8, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']); g.fillRect(-350, -350, 700, 700); }, 1);
    T.intip = B(150, 80, g => { g.translate(75, 40); g.scale(1, .5); g.fillStyle = rad(g, 0, 0, 74, [0, 'rgba(255,255,255,1)'], [.34, 'rgba(255,255,255,.95)'], [.5, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']); g.fillRect(-75, -80, 150, 160); }, 1);
    /* kapal pinisi */
    T.kapal = B(700, 640, g => {
      const r = U.rng(12), mast = (x, y0, y1) => { g.fillStyle = lin(g, x - 6, 0, x + 7, 0, '#5b3440', '#b97a4e'); g.fillRect(x - 6, y0, 13, y1 - y0); }; line(g, 'rgba(70,30,60,.8)', 2.5, 250, 34, 20, 420); line(g, 'rgba(70,30,60,.8)', 2.5, 466, 84, 690, 430); line(g, 'rgba(70,30,60,.8)', 2.5, 250, 34, 466, 84); mast(250, 30, 470); mast(466, 80, 470);
      line(g, '#6b3d44', 11, 40, 452, -6, 404);
      const sail = (p, c, c2) => { g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.quadraticCurveTo(p[6], p[7], p[8], p[9]); if (p[10] !== undefined) { g.lineTo(p[10], p[11]); } g.closePath(); g.fillStyle = c; g.fill(); g.save(); g.clip(); g.fillStyle = c2; g.fillRect(0, 392, 700, 26); g.fillStyle = 'rgba(80,20,90,.2)'; g.beginPath(); g.moveTo(p[0] - 200, 0); g.lineTo(p[0] + 26, 0); g.lineTo(p[0] + 8, 640); g.lineTo(p[0] - 200, 640); g.fill(); g.restore(); };
      const cream = lin(g, 0, 60, 0, 440, '#fffdf2', '#ffe7b8', '#ffc98a');
      sail([236, 70, 150, 250, 34, 424, 150, 404, 236, 412], cream, '#e5584f'); sail([200, 150, 110, 300, -2, 420, 60, 412, 120, 418], '#ffd9a0', '#e5584f');
      sail([262, 74, 400, 80, 452, 168, 470, 300, 446, 424, 262, 424], cream, '#e5584f'); sail([478, 116, 590, 150, 652, 240, 668, 330, 640, 424, 478, 424], cream, '#e5584f');
      [[250, 30, '#e5584f'], [466, 80, '#ffd447']].forEach(p => { g.fillStyle = p[2]; g.beginPath(); g.moveTo(p[0], p[1] - 26); g.quadraticCurveTo(p[0] + 36, p[1] - 38, p[0] + 74, p[1] - 20); g.quadraticCurveTo(p[0] + 40, p[1] - 10, p[0], p[1] - 2); g.fill(); g.fillStyle = '#5b3440'; g.fillRect(p[0] - 2, p[1] - 30, 4, 34); });
      wood(g, 470, 420, 160, 60, '#c9834f', r); g.fillStyle = '#d0504f'; rr(g, 458, 408, 188, 18, 6); g.fill(); g.fillStyle = '#ffe28a'; [488, 530, 572].forEach(x => { rr(g, x, 436, 26, 26, 5); g.fill(); });
      const hull = () => { g.beginPath(); g.moveTo(22, 440); g.quadraticCurveTo(120, 484, 330, 484); g.quadraticCurveTo(560, 484, 684, 446); g.quadraticCurveTo(674, 560, 610, 620); g.lineTo(150, 620); g.quadraticCurveTo(60, 560, 22, 440); g.closePath(); };
      hull(); g.fillStyle = lin(g, 0, 440, 0, 620, '#a85c3f', '#5c2f3f'); g.fill(); g.save(); hull(); g.clip(); for (let y = 500; y < 620; y += 20) { g.strokeStyle = 'rgba(50,16,50,.35)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, y - 28); g.quadraticCurveTo(340, y + 18, 700, y - 24); g.stroke(); } g.strokeStyle = '#fff0d2'; g.lineWidth = 17; g.beginPath(); g.moveTo(10, 468); g.quadraticCurveTo(340, 526, 694, 472); g.stroke(); g.restore();
      g.strokeStyle = '#ffd447'; g.lineWidth = 9; g.beginPath(); g.moveTo(22, 440); g.quadraticCurveTo(120, 484, 330, 484); g.quadraticCurveTo(560, 484, 684, 446); g.stroke();
      for (let i = 0; i < 7; i++) { const x = 146 + i * 66, y = 548 - Math.abs(i - 3) * 3; g.fillStyle = '#3a1a34'; el(g, x, y, 15); g.fill(); g.fillStyle = '#ffd447'; g.strokeStyle = '#ffd447'; g.lineWidth = 4; el(g, x, y, 15); g.stroke(); g.fillStyle = '#ffdf7e'; el(g, x, y, 8); g.fill(); }
      g.fillStyle = '#ffd447'; g.beginPath(); g.moveTo(4, 418); g.quadraticCurveTo(-4, 452, 40, 470); g.quadraticCurveTo(24, 440, 34, 424); g.fill();
    }, 1.25);
    T.meriam = B(30, 30, g => { g.fillStyle = rad(g, 11, 10, 20, '#8a8fb0', '#2b1838'); el(g, 15, 15, 13); g.fill(); });

    /* panggung podium terapung */
    T.podium = B(960, 420, g => {
      const r = U.rng(77), blk = (x, y, w, c, n, nc) => { wood(g, x, y + 22, w, 330 - y, c, r); g.fillStyle = lin(g, 0, y + 22, 0, 352, 'rgba(255,220,160,.15)', 'rgba(60,15,80,.45)'); g.fillRect(x, y + 22, w, 330 - y); g.fillStyle = sh(c, .28); poly(g, x + 14, y, x + w - 14, y, x + w, y + 24, x, y + 24); g.fill(); g.fillStyle = 'rgba(255,240,190,.6)'; g.fillRect(x, y + 23, w, 4); g.fillStyle = nc; el(g, x + w / 2, y + 72, 32); g.fill(); g.strokeStyle = '#fff6d8'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#4a2010'; g.font = '900 44px Grandstander, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x + w / 2, y + 76); };
      blk(40, 122, 208, '#a9654a', '2', '#d5dcea'); blk(456, 156, 208, '#a9654a', '3', '#e2a06a'); blk(248, 62, 208, '#c27a48', '1', '#ffd447'); blk(700, 176, 220, '#4a6f9c', '', '#ffe9a8');
      g.save(); g.translate(810, 248); g.strokeStyle = '#7a3f2c'; g.lineWidth = 6; el(g, 0, 0, 23); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * .785; line(g, '#7a3f2c', 5, Math.cos(a) * 6, Math.sin(a) * 6, Math.cos(a) * 32, Math.sin(a) * 32); } el(g, 0, 0, 7); g.fillStyle = '#7a3f2c'; g.fill(); g.restore();
      for (let i = 0; i < 24; i++) { wood(g, i * 40, 350, 39, 30, i % 2 ? '#c98554' : '#bd7a50', r); } wood(g, 0, 380, 960, 26, '#8a4f3c', r); g.fillStyle = 'rgba(255,230,170,.65)'; g.fillRect(0, 350, 960, 3);
      for (let i = 0; i < 6; i++) { g.fillStyle = lin(g, 0, 396, 0, 420, '#3f8fa0', '#1d5470'); rr(g, 20 + i * 160, 398, 120, 22, 10); g.fill(); }
    }, 1.25);
    T.sinar = B(500, 500, g => { g.translate(250, 250); for (let i = 0; i < 14; i++) { g.fillStyle = rad(g, 0, 0, 250, 'rgba(255,226,140,.75)', 'rgba(255,226,140,0)'); g.beginPath(); g.moveTo(0, 0); const a = i / 14 * 6.283; g.arc(0, 0, 250, a, a + .22); g.fill(); } }, 1);
  };

  /* ---- gambar pahatan 3D: bingkai rahang tertutup sampai menganga ---- */
  const UKUR = { gurita: { z: 1.32 }, hiu: { z: 1.42 }, naga: { z: 1.22 }, lurus: { z: 1.22 } };
  DS.muatBos = async function (app) {
    const T = A.T, muat = u => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = u; });
    for (const k in DS.GAMBAR_BOS) {
      const G = DS.GAMBAR_BOS[k], im = await Promise.all(G.bingkai.map(muat)), ulang = k === 'tentakel' || k === 'badan';
      T['b_' + k] = im.map(i => { const s = new PIXI.ImageSource({ resource: i, autoGenerateMipmaps: true, scaleMode: 'linear', mipmapFilter: 'linear', addressModeU: ulang ? 'repeat' : 'clamp-to-edge', alphaMode: 'premultiply-alpha-on-upload' }); if (app) app.renderer.texture.initSource(s); return new PIXI.Texture({ source: s }); });
    }
    DS.GAMBAR_BOS = Object.fromEntries(Object.entries(DS.GAMBAR_BOS).map(([k, G]) => [k, { asal: G.asal, potong: G.potong }]));   // data mentah dilepas dari memori
  };

  /* satu kepala bos: bingkai rahang terdekat, plus lapisan kilat. Titik (0,0) = pusat gambar asli */
  class Rupa {
    constructor(nama, U) {
      this.T = A.T['b_' + nama]; const G = DS.GAMBAR_BOS[nama], p = G.potong, w = p[2] - p[0], h = p[3] - p[1]; this.c = new PIXI.Container(); this.k = U * UKUR[nama].z * 2 / G.asal[1];
      const s = () => { const q = new PIXI.Sprite(this.T[0]); q.anchor.set((G.asal[0] / 2 - p[0]) / w, (G.asal[1] / 2 - p[1]) / h); q.scale.set(this.k); this.c.addChild(q); return q; };
      this.a = s(); this.f = s(); this.f.blendMode = 'add'; this.f.alpha = 0; this.set(0);
    }
    set(q) { this.a.texture = this.f.texture = this.T[Math.round(U.clamp(q) * (this.T.length - 1))]; }
    warna(t, kilat) { this.a.tint = t; this.f.alpha = kilat; }
  }
  DS.Rupa = Rupa;

  /* pita bertekstur yang mengikuti lengkungan: tentakel dan badan naga. sisi = 1 atau -1 menentukan arah bagian atas tekstur */
  class Pita {
    constructor(nama, n) {
      this.n = n; const g = DS.GAMBAR_BOS[nama].asal; this.rasio = g[0] / g[1]; this.pus = nama === 'badan' ? .583 : .5; this.tebal = nama === 'badan' ? 1.2 / .72 : 1.2 / .94;
      this.P = new Float32Array(n * 4); this.V = new Float32Array(n * 4); const I = new Uint32Array((n - 1) * 6); for (let i = 0; i < n - 1; i++) { const a = i * 2; I.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], i * 6); }
      this.geo = new PIXI.MeshGeometry({ positions: this.P, uvs: this.V, indices: I }); this.m = new PIXI.Mesh({ geometry: this.geo, texture: A.T['b_' + nama][0] });
    }
    set(p, w0, w1, sisi, geser = 0, pow = 1) {
      const n = this.n, P = this.P, V = this.V; let u = geser; for (let i = 0; i < n; i++) {
        const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = dy / m * sisi, ny = -dx / m * sisi, w = U.lerp(w0, w1, Math.pow(i / (n - 1), pow)) * this.tebal;
        if (i) u += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / (w * this.rasio); const o = i * 4;
        P[o] = p[i][0] + nx * w * this.pus; P[o + 1] = p[i][1] + ny * w * this.pus; P[o + 2] = p[i][0] - nx * w * (1 - this.pus); P[o + 3] = p[i][1] - ny * w * (1 - this.pus); V[o] = V[o + 2] = u; V[o + 1] = .004; V[o + 3] = .996;
      }
      this.geo.getBuffer('aPosition').update(); this.geo.getBuffer('aUV').update();
    }
  }
  DS.Pita = Pita;

  class Boss {
    constructor(game, kind, hp, x) {
      this.game = game; this.w = game.w; this.kind = kind; this.name = DS.BOSS[kind].n; this.hp = this.max = hp; this.x = x; this.gx = x; this.t = 0; this.rise = 0; this.intai = 1.3; this.state = 'naik'; this.hurt = 0; this.stun = 0; this.atk = 5; this.roar = 0; this.n = game.chars.length; this.marah = false; this.buka = 0; this.maju = 0;
      const c = this.c = new PIXI.Container(), T = A.T, L = this.w.L.boss, C = () => new PIXI.Container();
      /* sebelum muncul: bayangan raksasa dan sepasang mata menyala di bawah air */
      this.bayang = A.spr(T.raksasa, x, WL + 30); this.bayang.tint = 0x02060c; this.bayang.alpha = 0; L.addChild(this.bayang);
      L.addChild(c); this.back = C(); this.tengah = C(); this.front = C(); c.addChild(this.back, this.tengah, this.front); this.tali = [];
      const U0 = this.U = { gurita: 166, hiu: 218, naga: 196 }[kind]; this.rp = new Rupa(kind, U0); this.head = this.rp.c; this.tengah.addChild(this.head);
      const tl = (nama, n, wadah) => { const p = new Pita(nama, n); wadah.addChild(p.m); this.tali.push(p); return p; };
      if (kind === 'gurita') { this.lengan = [[-250, -1, 330, 78, 0, 0], [250, 1, 330, 78, 2, 0], [-170, -1, 250, 60, 1, 0], [176, 1, 250, 60, 3, 0], [-300, -1, 270, 74, 1.2, 1], [304, 1, 270, 74, 3.1, 1], [-120, -1, 128, 56, 2.4, 1], [128, 1, 132, 56, .4, 1]].map(q => ({ q, p: tl('tentakel', 20, q[5] ? this.front : this.back) })); this.cakar = [[22, 1], [964, -1]].map(q => ({ q, p: tl('tentakel', 26, this.front) })); }
      if (kind === 'naga') { this.lk = [[110, 330, 190, 92, 0], [-360, -190, 118, 70, 2]].map(q => ({ q, p: tl('badan', 22, this.back) })); this.leher = tl('badan', 26, this.back); }
      if (kind === 'hiu') this.fins = [0, 1].map(() => { const s = A.spr(T.b_sirip[0], 0, 0, .5, .93); this.back.addChild(s); return s; });
      /* mata menyala: [x, y] dalam satuan pahatan dari pusat gambar */
      this.mata = { gurita: [[-.347, -.263, .46], [.347, -.263, .46]], hiu: [[-.045, .845, .34]], naga: [[.140, .168, .40]] }[kind].map(q => { const g = A.spr(T.glow, q[0] * U0, -q[1] * U0); g.blendMode = 'add'; g.k = q[2]; this.head.addChild(g); return g; });
      this.dalam = [0, 1].map(() => { const g = A.spr(T.intip, x, WL + 46); g.blendMode = 'add'; g.alpha = 0; L.addChild(g); return g; });
      // badan dipotong mengikuti garis air bergelombang; makin ke bawah makin tenggelam dalam gelap
      this.gelap = A.spr(T.glow, x, WL + 66); this.gelap.tint = 0x04101a; this.gelap.scale.set(6.2, 1.05); c.addChild(this.gelap);
      this.mask = new PIXI.Graphics(); L.addChild(this.mask); c.mask = this.mask;
      this.buih = [0, 1].map(i => { const q = A.spr(T.buih, x, WL + 22 + i * 14); q.ph = i * 3; L.addChild(q); return q; });
      this.netS = A.spr(T.net, 0, 0, .5, 0); this.netS.visible = false; c.addChild(this.netS);
      this.foam = []; for (let i = 0; i < 9; i++) { const s = A.spr(T.ring); s.ph = i * .7; L.addChild(s); this.foam.push(s); }
      this.w.shake = 8;
    }
    /* titik yang ditarik kail: di dalam mulut */
    get mouth() { const h = this.head, q = { gurita: [0, -.86], hiu: [-.51, .38], naga: [-.42, -.10] }[this.kind]; return { x: h.x + q[0] * this.U * h.scale.x, y: Math.min(WL - 60, h.y - q[1] * this.U * h.scale.y) }; }
    hit(d) { this.hp = Math.max(0, this.hp - d); this.hurt = 1; if (this.hp <= 0 && this.state !== 'mati') { this.state = 'mati'; this.dt = 0; this.roar = 1.4; return true; } }
    /* waktu habis: bos meraung, ombak besar menyapu dermaga, lalu menyelam */
    leave() { if (this.state !== 'mati' && this.state !== 'kabur' && this.state !== 'pergi') { this.state = 'kabur'; this.dt = 0; this.stun = 0; this.roar = 2; this.w.shake = 18; DS.audio.play('kalah'); } }
    /* semburan dari mulut saat meraung: air liur, uap, atau bara */
    /* bos emas dari target share: seluruh badan disepuh dan dikelilingi sinar */
    jadiEmas() { this.emas = true; this.name += ' Emas'; this.c.tint = 0xffd27a; const g = this.sinarEmas = A.spr(A.T.sinar, 0, 0); g.blendMode = 'add'; g.tint = 0xffc93c; g.alpha = 0; this.w.L.boss.addChildAt(g, 0); this.rp.f.tint = 0xffa21f; }
    sembur() { const F = this.w.fx, m = this.mouth, T = A.T, L = this.w.L.boss, naga = this.kind === 'naga'; for (let i = 0; i < 2; i++) { const a = naga || this.kind === 'hiu' ? U.rand(2.5, 3.5) : U.rand(0, 6.28), v = U.rand(120, 420); if (naga && Math.random() < .55) F.add({ add: true, tex: T.glow, tint: U.pick([0xff8a2c, 0xffb84a, 0xff5a1c]), x: m.x + 30, y: m.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: -60, drag: 1.4, life: U.rand(.5, 1), s0: U.rand(.12, .3), s1: .03 }); else F.add({ tex: T.drop, tint: 0xd6e8f2, x: m.x + U.rand(-50, 50), y: m.y + U.rand(-30, 30), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 - 90, g: 760, life: .9, s0: U.rand(.25, .6), s1: .2, rot: U.rand(6), layer: L }); if (Math.random() < .5) F.add({ tex: T.glow, tint: naga ? 0xb8a898 : 0xc6d6de, x: m.x, y: m.y, vx: Math.cos(a) * v * .6, vy: Math.sin(a) * v * .4 - 30, drag: 1.1, life: 1.1, s0: .15, s1: .7, a: .22, layer: L }); } }
    update(dt) {
      const t = this.t += dt, L = this.w; this.hurt = Math.max(0, this.hurt - dt * 4); this.stun = Math.max(0, this.stun - dt); this.roar = Math.max(0, this.roar - dt); this.x = U.to(this.x, this.gx, 2, dt);
      if (this.state === 'naik') {
        if (this.intai > 0) { this.intai -= dt; if (Math.random() < dt * 16) L.fx.splash(this.x + U.rand(-190, 190), WL + U.rand(-10, 40), U.rand(.4, .9), L.L.boss); if (this.intai <= 0) { L.shake = 16; L.flash = .5; DS.audio.play('ombak'); } }
        else { this.rise = Math.min(1, this.rise + dt / 1.15); if (Math.random() < dt * 34) L.fx.splash(this.x + U.rand(-260, 260), WL, U.rand(1.2, 2.6), L.L.boss); if (this.rise >= 1) { this.state = 'lawan'; this.roar = 1.7; L.shake = 18; DS.audio.play('raung'); } }
      }
      if (this.state === 'mati') { this.dt += dt; if (Math.random() < dt * 14) { L.fx.burst(this.x + U.rand(-180, 180), WL - U.rand(80, 380), U.pick([0xffd447, 0xff8a4c, 0xffffff]), 10, 260); L.shake = 8; } if (this.dt > 1.2) this.rise = Math.max(0, this.rise - dt / 1.6); if (this.rise <= 0) this.gone = true; }
      if (this.state === 'lawan' && !this.marah && this.hp < this.max * .35) { this.marah = true; this.atk = .1; this.stun = 0; this.w.flash = .45; DS.audio.play('marah'); this.game.kejadian({ j: 'marah' }); this.game.hud.boss(this); this.game.hud.toastText('bos', `<b class="nm">${this.name}</b> mengamuk! Tarik lebih cepat!`); }
      if (this.state === 'kabur') { this.dt += dt; const z = this.dt - .9; if (z > 0 && !this.wave) { this.wave = A.spr(A.T.ombak, -700, WL, .5, 1); this.wave.scale.set(1.42, 1.38); L.L.boss.addChild(this.wave); DS.audio.play('ombak'); L.shake = 22; } if (this.wave) { const q = z / 1.7; this.wave.x = U.lerp(-700, 1780, q); this.wave.y = WL + 60 + Math.sin(q * 9) * 14; this.wave.alpha = U.clamp(q * 8) * U.clamp((1.05 - q) * 8); this.game.sapu(this.wave.x + 150); for (let i = 0; i < 2; i++) L.fx.splash(this.wave.x + U.rand(-300, 350), U.rand(DS.ROWS[0].y, DS.ROWS[2].y + 90), U.rand(1.2, 2.4)); if (q >= 1.05) { this.wave.destroy(); this.wave = null; this.state = 'pergi'; } } }
      if (this.state === 'pergi') { this.rise = Math.max(0, this.rise - dt / 1.6); if (Math.random() < dt * 18) L.fx.splash(this.x + U.rand(-220, 220), WL, 1.4, L.L.boss); if (this.rise <= 0) this.gone = true; }
      if (this.state === 'lawan' && !this.stun) { this.atk -= dt; if (this.atk < 0) { this.atk = this.marah ? U.rand(2.6, 4) : U.rand(5, 8); this.roar = 1.6; L.shake = 13; DS.audio.play('raung'); for (let i = 0; i < 9; i++) L.fx.splash(U.rand(60, 900), U.pick([WL, WL - 60, DS.ROWS[1].y + 60, DS.ROWS[2].y + 80]), U.rand(1, 2.2)); this.game.brace(); } }

      /* rahang: diam mengintai, lalu menggigit cepat; menganga penuh saat meraung */
      const kd = this.kind, wob = this.stun ? 0 : 1, rr = Math.min(1, this.roar * 2.4), diam = kd === 'gurita' ? .3 : .4; let mau = this.marah ? .6 : diam; this.gt = (this.gt === undefined ? 2 : this.gt) - dt * (this.marah ? 2.4 : 1); if (this.gt < 0) this.gt = U.rand(2, 4.5); if (this.gt < .5) mau = this.gt > .3 ? .85 : .02; if (this.hurt > .3) mau += .18; if (this.roar > 0) mau = kd === 'hiu' ? .55 + .45 * Math.abs(Math.sin(t * 9)) : 1 - .10 * Math.abs(Math.sin(t * 17)); if (this.stun > 0) mau = Math.sin(t * 13) > 0 ? .2 : .1; if (this.state === 'mati') mau = this.dt < 1.3 ? 1 : .35; if (this.state === 'naik') mau = this.rise > .45 ? 1 : .3;
      this.buka = U.to(this.buka, mau, mau > this.buka ? 16 : 24, dt); this.maju = U.to(this.maju, this.roar > 0 ? 1 : 0, this.roar > 0 ? 9 : 3, dt); if (this.roar > .25 && this.state !== 'naik') this.sembur();
      const naik = this.rise > 0 ? U.back(this.rise) : 0, down = (1 - naik) * 500, jx = this.hurt * Math.sin(t * 60) * 7 + (this.roar > .2 ? Math.sin(t * 47) * 3 : 0), g = this.maju;
      const marah = this.marah ? .16 + .14 * Math.sin(t * 7) : 0, tint = U.mix(0xffffff, 0xd84436, Math.max(this.hurt * .55, marah)), warna = this.state === 'mati' ? U.mix(tint, 0x7f88a8, .55) : tint; this.rp.set(this.buka); this.rp.warna(warna, U.clamp(L.flash * .55)); this.tali.forEach(p => p.m.tint = warna); if (this.emas) { const k = this.state === 'mati' ? 0 : naik; this.rp.f.alpha = Math.max(this.rp.f.alpha, .5 + .16 * Math.sin(t * 2.6)); const G = this.sinarEmas; G.position.set(this.head.x, this.head.y); G.rotation = t * .25; G.scale.set(2.1 + .1 * Math.sin(t * 2)); G.alpha = U.clamp(k) * .55; if (k > .5 && Math.random() < dt * 7) this.w.fx.add({ tex: A.T.star, add: true, tint: 0xffd447, x: this.head.x + U.rand(-250, 250), y: this.head.y + U.rand(-240, 200), life: 1, s0: .2, s1: .7, vr: 2 }); }
      const h = this.head; let hx, hy, sk = 1 + .012 * Math.sin(t * 1.5) + .11 * g, rot;
      if (kd === 'gurita') {
        hx = this.x + jx + Math.sin(t * .6) * 10 * wob; hy = WL - 1.27 * this.U * sk + down + Math.sin(t * 1.2) * 8 * wob; rot = Math.sin(t * .7) * .035 + (this.roar > 0 ? Math.sin(t * 11) * .02 : 0); h.scale.set(sk * (1 + .012 * Math.sin(t * 3)), sk * (1 - .012 * Math.sin(t * 3)));
        const ten = ({ q: [bx, sd, len, w, ph], p }) => { let a = -Math.PI / 2 + sd * .30, x = this.x + bx, y = WL + 58 + down * .9; const P = [[x, y]], n = p.n - 1, gr = 1 + .22 * g; for (let i = 1; i <= n; i++) { const z = i / n; a += sd * (.012 + z * z * .27) + Math.sin(t * (this.stun ? 6 : 1.7) + ph - z * 4.6) * .085 * gr - sd * .045 * (1 - z); x += Math.cos(a) * len * gr / n; y += Math.sin(a) * len * gr / n; P.push([x, y]); } p.set(P, w, 7, -sd, 0, .85); };
        this.lengan.forEach(ten); const up = U.clamp(this.rise * 1.5 - .4), k = (.93 + .07 * Math.sin(t * .8)) * up; this.cakar.forEach(({ q: [x0, sd], p }, j) => { p.m.visible = k > .03; if (k <= .03) return; const n = p.n - 1, len = 640 * k; let a = -Math.PI / 2 + sd * .05, x = x0, y = WL + 40; const P = [[x, y]]; for (let m = 1; m <= n; m++) { const z = m / n; a += sd * (z > .72 ? .25 : -.008) + Math.sin(t * 1.5 + j * 2 - z * 4) * .032; x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; P.push([x, y]); } p.set(P, 82, 8, sd * -1, 0, .9); });
      } else if (kd === 'hiu') {
        const gel = this.roar > 0 ? Math.sin(t * 12) : 0; hx = this.x + 60 + jx - g * 34 + Math.sin(t * .8) * 14 * wob; hy = WL - .74 * this.U * sk + down + Math.sin(t * 1.3) * 10 * wob - g * 12; rot = Math.sin(t * .9) * .04 - g * .06 + gel * .055; h.scale.set(sk);
        this.fins.forEach((f, i) => { const a = t * .62 + i * 3.14, s = Math.sin(a); f.position.set(this.x + Math.cos(a) * 360, WL + 26 + s * 14 + (1 - this.rise) * 90); f.scale.set((s > 0 ? -1 : 1) * .62, .62); f.tint = warna; });
      } else {
        hx = this.x - 50 + jx - g * 46 + Math.sin(t * .7) * 26 * wob; hy = WL - 1.10 * this.U + down * 1.05 + Math.sin(t * 1.1) * 16 * wob - g * 6; rot = Math.sin(t * .9) * .05 - g * .07; h.scale.set(sk);
        this.lk.forEach(({ q: [a0, a1, tinggi, w, ph], p }) => { const n = p.n - 1, P = []; for (let i = 0; i <= n; i++) { const z = i / n; P.push([this.x + U.lerp(a0, a1, z), WL + 70 + down - Math.sin(z * Math.PI) * (tinggi + 60 + Math.sin(t * 1.4 + ph) * 13)]); } p.set(P, w, w * .9, 1, -t * .05); });
        const n = this.leher.n - 1, u = this.U * sk, c = Math.cos(rot), s = Math.sin(rot), tt = (a, b) => [hx + (a * c - b * s) * u, hy + (a * s + b * c) * u], A0 = tt(.52, .12), A1 = tt(.98, .42), B = [this.x + 118, WL + 90 + down], A2 = [this.x + 250 + Math.sin(t * .9) * 14, WL - 40 + down], P = []; for (let i = 0; i <= n; i++) { const z = i / n, r = 1 - z; P.push([0, 1].map(k => r * r * r * A0[k] + 3 * r * r * z * A1[k] + 3 * r * z * z * A2[k] + z * z * z * B[k])); } this.leher.set(P, .55 * u, .66 * u, 1, 0);
      }
      h.position.set(hx, hy); h.rotation = rot;
      this.mata.forEach((q, i) => { const m = this.marah, k = kd === 'hiu' && !m && this.roar <= 0 ? 0 : 1, d = .8 + .2 * Math.sin(t * 7 + i); q.tint = m ? 0xff2a12 : kd === 'hiu' ? 0xff3a1c : 0xff9a24; q.scale.set(q.k * (m ? 1.35 : 1) * (1 + .35 * g) * d); q.alpha = k * (m ? .8 : .30 + .30 * g) * (this.state === 'mati' ? U.clamp(1 - this.dt) : 1); });
      /* bayangan dan mata di bawah air sebelum muncul */
      const z = this.state === 'naik' ? U.clamp((1.3 - this.intai) / 1.1) * (1 - U.clamp(this.rise * 3)) : 0; this.bayang.alpha = Math.max(z * .92, this.rise * .7); this.bayang.scale.set(.75 + z * .45 + this.rise * .3, .7 + z * .35); this.bayang.x = this.x; this.dalam.forEach((q, i) => { q.tint = kd === 'gurita' || kd === 'naga' ? 0xffa02a : 0xff3018; q.position.set(this.x + (i ? 1 : -1) * 78 + Math.sin(t * 3) * 5, WL + 44 - z * 16); q.scale.set(.75); q.rotation = (i ? -1 : 1) * .3; q.alpha = z * (.85 + .15 * Math.sin(t * 19)); });
      this.mask.clear(); { const m = [-200, WL - 1200, 1280, WL - 1200]; for (let i = 0; i <= 26; i++) m.push(1280 - i * 57, WL + 16 + Math.sin(i * .9 + t * 2.4) * 7); this.mask.poly(m).fill(0xffffff); } this.gelap.x = this.x; this.gelap.alpha = .9;
      this.buih.forEach((q, i) => { q.position.set(this.x + Math.sin(t * .7 + q.ph) * 22, WL + 20 + i * 12 + Math.sin(t * 2 + q.ph) * 4); q.scale.set((1.25 + .06 * Math.sin(t * 1.7 + q.ph)) * (i ? -1 : 1), .9 + .1 * Math.sin(t * 2.6 + q.ph)); q.alpha = this.rise * (i ? .55 : .9); });
      this.netS.visible = this.stun > 0; if (this.stun > 0) { this.netS.position.set(this.x, WL - 420); this.netS.scale.set(1.7 + Math.sin(t * 18) * .02, 2.1); this.netS.alpha = U.clamp(this.stun); }
      this.foam.forEach((s, i) => { const k = .7 + .25 * Math.sin(t * 2.4 + s.ph); s.position.set(this.x + (i - 4) * 74, WL + 12 + Math.sin(t * 2 + s.ph) * 5); s.scale.set(k * 1.6, k * 1.1); s.alpha = Math.max(this.rise, z * .6) * (.5 + .3 * Math.sin(t * 3 + s.ph)); s.tint = 0xe8f4ff; });
    }
    destroy() { if (this.sinarEmas) this.sinarEmas.destroy(); this.wave && this.wave.destroy(); this.c.mask = null; this.mask.destroy(); [this.bayang, ...this.dalam, ...this.buih, ...this.foam].forEach(q => q.destroy()); this.tali.forEach(p => { p.m.destroy(); p.geo.destroy(true); }); this.c.destroy({ children: true }); }
  }
  DS.Boss = Boss;

  class Ship {
    constructor(game, pl) {
      this.game = game; this.w = game.w; this.pl = pl; this.t = 0; this.life = 14; this.x = 1420; this.gx = 520; this.shot = 0; const c = this.c = new PIXI.Container(); this.w.L.ship.addChild(c);
      const s = A.spr(A.T.kapal, 0, 0, .5, .94); c.addChild(s); this.sail = new PIXI.Sprite(); this.sail.anchor.set(.5); this.sail.position.set(2, -356); c.addChild(this.sail); this.paint(); DS.photo(pl.avatar, im => { if (!this.gone) { this.img = im; this.paint(); } });
      this.glows = [[-104, -520], [112, -470], [-200, -130], [0, -110], [190, -130]].map(p => { const g = A.spr(A.T.glow, p[0], p[1]); g.blendMode = 'add'; g.tint = 0xffc25a; g.scale.set(.8); c.addChild(g); return g; }); c.scale.set(.62);
    }
    paint() { const o = this.sail.texture; this.sail.texture = A.bake(190, 230, g => { A.el(g, 95, 84, 78); g.fillStyle = '#e5584f'; g.fill(); A.el(g, 95, 84, 72); g.fillStyle = '#ffd447'; g.fill(); A.face(g, 95, 84, 64, this.pl, this.img); g.font = '900 30px Grandstander, "Segoe UI", sans-serif'; let k = 30; while (g.measureText(this.pl.name).width > 180 && k > 14) g.font = `900 ${--k}px Grandstander, "Segoe UI", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8a2440'; g.fillText(this.pl.name, 95, 190); }, 2); if (o && o !== PIXI.Texture.EMPTY) o.destroy(true); }
    update(dt) {
      const t = this.t += dt, G = this.game; this.life -= dt; if (G.boss && G.boss.state === 'lawan') this.life = Math.max(this.life, 3); if (this.life < 0) this.gx = -700;
      const v = U.clamp((this.gx - this.x) * .9, -420, 300); this.x += v * dt; this.c.position.set(this.x, WS + 4 + Math.sin(t * 1.2) * 5); this.c.rotation = Math.sin(t * .9) * .022; if (Math.abs(v) > 40 && Math.random() < dt * 20) this.w.fx.splash(this.x - 170, WS + 4, U.rand(.7, 1.3), this.w.L.ship);
      this.glows.forEach((g, i) => g.alpha = .55 + .2 * Math.sin(t * 7 + i));
      if (G.boss && G.boss.state === 'lawan') { this.shot -= dt; if (this.shot < 0) { this.shot = 2.6; const m = G.boss.mouth, x0 = this.x - 130, y0 = WS - 70; DS.audio.play('meriam'); this.w.fx.add({ tex: A.T.glow, add: true, tint: 0xffb04a, x: x0, y: y0, life: .3, s0: .9, s1: .2 }); G.throwAt(A.T.meriam, x0, y0, m.x, m.y, .7, () => G.damage(this.pl, Math.max(8, G.boss ? G.boss.max * .02 : 8), 1)); } }
      if (this.x < -640) { this.gone = true; const o = this.sail.texture; this.c.destroy({ children: true }); o.destroy(true); }
    }
  }
  DS.Ship = Ship;

  /* podium: juara 1-3 dan Pahlawan Kapal */
  class Podium {
    constructor(game, top, hero) {
      this.game = game; const w = this.w = game.w; this.t = 0; this.chars = []; this.k = 0; this.dim = A.spr(A.T.white, 0, 0, 0, 0); this.dim.width = DS.W; this.dim.height = DS.H; this.dim.tint = 0x140a30; this.dim.alpha = 0; w.L.dim.addChild(this.dim);
      const c = this.c = new PIXI.Container(); w.L.dim.addChild(c); this.ray = A.spr(A.T.sinar, 352, 60); this.ray.blendMode = 'add'; c.addChild(this.ray); this.stage = A.spr(A.T.podium, 0, 0, 0, 0);
      const spots = [[352, 66, 1.62], [144, 126, 1.4], [560, 160, 1.4]];
      const put = (pl, x, y, s, look) => { const ch = new DS.Char(pl, w, { x, y: y + 12, scale: s, noPlate: true, noRod: true, look }); ch.set('cheer'); ch.t = U.rand(5); c.addChild(ch.c); this.chars.push(ch); return ch; };
      top.slice(0, 3).forEach((p, i) => put(p, ...spots[i], i ? null : { hat: 'mahkota' })); if (hero) put(hero.pl, 810, 180, 1.4, { hat: 'kapten' });
      c.addChildAt(this.stage, 1); this.chars.forEach(ch => c.addChild(ch.c));
      const tag = (pl, x, y, main, sub, col) => { const s = new PIXI.Sprite(A.bake(236, 122, g => { A.rr(g, 8, 26, 220, 90, 16); g.fillStyle = 'rgba(40,10,50,.5)'; g.fill(); A.rr(g, 8, 21, 220, 90, 16); g.fillStyle = A.lin(g, 0, 21, 0, 111, U.shade(col, .15), U.shade(col, -.2)); g.fill(); g.strokeStyle = '#4a2434'; g.lineWidth = 3.5; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; let k = 27; do g.font = `900 ${k--}px Grandstander, "Segoe UI", sans-serif`; while (g.measureText(pl.name).width > 200 && k > 13); g.fillStyle = '#fff8e4'; g.fillText(pl.name, 118, 50); k = 27; do g.font = `900 ${k--}px Grandstander, sans-serif`; while (g.measureText(sub).width > 204 && k > 13); g.fillStyle = '#ffe27a'; g.fillText(sub, 118, 86); }, 2)); s.anchor.set(.5, 0); s.position.set(x, y); c.addChild(s); };
      top.slice(0, 3).forEach((p, i) => tag(p, [352, 144, 560][i], [170, 232, 266][i] + 8, 0, U.fmt(p.pts) + ' poin', '#8a5040')); if (hero) tag(hero.pl, 810, 288, 0, 'Pahlawan Kapal', '#2f5f96');
      this.y = DS.AREA.bawah - 382; c.scale.set(.9); c.position.set(DS.AREA.kiri + 8, 2100); DS.audio.play('juara');
    }
    update(dt) {
      const t = this.t += dt, F = this.w.fx; this.k = U.clamp(this.k + (this.out ? -dt * 1.6 : dt * .9)); const e = this.out ? U.ease(this.k) : U.back(this.k); this.dim.alpha = .5 * U.clamp(this.k * 2); this.c.y = U.lerp(2150, this.y, e) + Math.sin(t * 1.2) * 5; this.ray.rotation = t * .25; this.ray.scale.set(1.5 + .08 * Math.sin(t * 2)); this.ray.alpha = .8; this.chars.forEach(ch => { ch.update(dt); });
      this.cf = (this.cf || 1) - dt; if (!this.out && this.cf < 0) { this.cf = t < 14 ? 1.5 : 4.5; F.confetti(U.pick([90, 480, 900]), 760, 26); if (Math.random() < .65) F.firework(U.rand(160, 900), U.rand(300, 520)); }
      if (this.out && this.k <= 0) this.gone = true;
    }
    destroy() { this.chars.forEach(c => c.destroy()); this.c.destroy({ children: true }); this.dim.destroy(); }
  }
  DS.Podium = Podium;
})();
