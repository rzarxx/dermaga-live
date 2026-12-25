/* Panggung: langit, laut, dermaga, cuaca, hiasan hidup */
(function () {
  const DS = window.DS, U = DS.U, A = DS.art;
  class World {
    constructor(app) {
      this.app = app; this.t = 0; this.storm = 0; this.rain = 0; this.dusk = 0; this.goal = { storm: 0, rain: 0, dusk: 0 }; this.flash = 0; this.shake = 0; this.nextBolt = 3; this.frame = 0;
      const T = A.T, S = A.spr, W = DS.W, H = DS.H, HZ = DS.HZ, C = () => new PIXI.Container();
      /* latar dirender ke tekstur: dipakai sebagai langit sekaligus pantulan di air */
      const bg = this.bg = C(); this.rt = PIXI.RenderTexture.create({ width: W, height: HZ, resolution: 1, scaleMode: 'linear' });
      /* langit dihitung di resolusi setengah (awan memang lembut), pegunungan dilukis sekali di awal */
      this.skyRT = PIXI.RenderTexture.create({ width: W / 2, height: HZ / 2, resolution: 1, scaleMode: 'linear' }); this.sky = DS.makeSky(W / 2, HZ / 2); const sk = new PIXI.Sprite(this.skyRT); sk.scale.set(2); bg.addChild(sk);
      this.sun = { x: 562, y: 0 }; this.sunGlow = S(T.glow, 562, 0); this.sunGlow.blendMode = 'add'; this.sunGlow.tint = 0xff9a4a; this.sunGlow.scale.set(4.4); bg.addChild(this.sunGlow);
      this.gullLayer = C(); bg.addChild(this.gullLayer);
      const MH = 400; this.mts = [0, 1, 2, 3].map(l => { const rt = PIXI.RenderTexture.create({ width: W, height: MH, resolution: 1, scaleMode: 'linear' }), m = DS.makeMount(W, MH, l); app.renderer.render({ container: m, target: rt, clear: true }); const s = S(rt, 0, HZ + 4, 0, 1); bg.addChild(s); if (l < 3) { const h = new PIXI.Container(); for (let i = 0; i < 4; i++) { const c = S(T.kabut, i * 420 + l * 90, HZ - 26 - (2 - l) * 34); c.scale.set(1.5 - l * .2, .9); c.v = (l + 1) * 3.2 * (i % 2 ? 1 : .7); h.addChild(c); } h.alpha = .5; bg.addChild(h); (this.mist = this.mist || []).push(h); } return s; });
      /* perahu layar jauh di cakrawala */
      this.farBoats = [[250, .5, 2.2], [640, .36, -1.5], [820, .62, 1.6]].map(q => { const s = S(T.layar, q[0], HZ + 5, .5, 1); s.scale.set(q[1] * Math.sign(q[2]), q[1]); s.v = q[2]; bg.addChild(s); return s; });
      this.village = S(T.village, 0, HZ + 4, 0, 1); bg.addChild(this.village);
      const lh = this.lh = S(T.lighthouse, 1000, HZ + 6, .5, 1); lh.scale.set(.86); bg.addChild(lh); this.lampY = HZ + 6 - 317 * .86; this.lampX = 1000;
      this.beams = [0, 1].map(() => { const b = S(T.beam, this.lampX, this.lampY, 0, .5); b.blendMode = 'add'; bg.addChild(b); return b; });
      this.lampGlow = S(T.glow, this.lampX, this.lampY); this.lampGlow.blendMode = 'add'; this.lampGlow.tint = 0xffe28a; bg.addChild(this.lampGlow);
      this.bgTint = new PIXI.Sprite(T.white); this.bgTint.width = W; this.bgTint.height = HZ; this.bgTint.blendMode = 'multiply'; this.bgTint.tint = 0x7f8fc0; this.bgTint.alpha = 0; bg.addChild(this.bgTint);
      this.haze = S(T.glow, 562, HZ - 6); this.haze.scale.set(6.4, .8); this.haze.tint = 0xffa860; this.haze.blendMode = 'add'; bg.addChild(this.haze);
      this.bolt = new PIXI.Graphics(); bg.addChild(this.bolt);
      this.bgFlash = new PIXI.Sprite(T.white); this.bgFlash.width = W; this.bgFlash.height = HZ; this.bgFlash.blendMode = 'add'; this.bgFlash.alpha = 0; this.bgFlash.tint = 0xbfd0ff; bg.addChild(this.bgFlash);

      /* panggung utama */
      const root = this.root = C(); app.stage.addChild(root);
      root.addChild(new PIXI.Sprite(this.rt)); const DY = this.dockY = DS.ROWS[2].y + 92 * DS.ROWS[2].ps, DH = 260; this.dockRT = PIXI.RenderTexture.create({ width: W / 2, height: DH / 2, resolution: 1, scaleMode: 'linear' }); this.dockM = new PIXI.Matrix(.5, 0, 0, .5, 0, -(DY - DH) / 2); this.water = DS.makeWater(this.rt, this.dockRT, DY, DH); this.water.y = 0; this.airW = C(); this.airW.addChild(this.water); this.airS = new PIXI.Sprite(); this.airS.y = HZ; root.addChild(this.airS);
      const L = this.L = {}; ['ripple', 'back', 'ship', 'mid', 'row0', 'row1', 'row2', 'boat', 'boss', 'front', 'fx'].forEach(k => { L[k] = C(); root.addChild(L[k]); });
      this.grade = new PIXI.Sprite(T.white); this.grade.width = W; this.grade.height = H + DS.CAM; this.grade.blendMode = 'multiply'; this.grade.tint = 0x8390c8; this.grade.alpha = 0; root.addChild(this.grade);
      /* sinar matahari menembus awan dan bingkai gelap di tepi */
      this.rays = S(T.berkas, 562, HZ - 110, .5, .5); this.rays.blendMode = 'add'; this.rays.tint = 0xffb066; root.addChild(this.rays);
      this.vig = S(T.bingkai, 0, 0, 0, 0); this.vig.width = W; this.vig.height = H; root.addChild(this.vig);
      ['glow', 'rain', 'dim', 'hebat', 'top'].forEach(k => { L[k] = C(); root.addChild(L[k]); });
      this.fx = new DS.FX(L.fx, L.glow);

      /* bayangan ikan */
      this.shadows = []; for (let i = 0; i < 18; i++) { const s = S(T.fishShadow); const o = { s, x: U.rand(W), y: (i < 7 ? U.pick([HZ + 90, HZ + 130, DS.ROWS[0].y + 60, DS.ROWS[1].y + 60]) : U.rand(DS.AREA.bawah - 60, 1860)) + U.rand(-10, 10), v: U.rand(22, 58) * U.pick([-1, 1]), ph: U.rand(7) }; o.y0 = o.y; L.ripple.addChild(s); this.shadows.push(o); }

      /* tiga dermaga */
      this.lights = []; this.posts = [];
      const AK = DS.AREA.kanan;
      DS.ROWS.forEach((R, k) => {
        const row = L['row' + k], y = R.y - 26 * R.ps - 8, q = R.ps;
        const sh = new PIXI.Sprite(T.white); sh.position.set(0, R.y + 34 * q); sh.width = R.end - 6; sh.height = 52; sh.tint = 0x20123e; sh.alpha = .34; row.addChild(sh);
        const deco = row.deco = C(), pier = new PIXI.Sprite(T.pier[k]); pier.y = y; row.addChild(pier); const td = S(T.tangga, DS.AREA.kiri + 40, R.y + 6, .5, 0); td.scale.set(q); row.addChild(td); row.addChild(deco);
        for (let x = 48; x < R.end; x += 128) { const f = S(T.ring, x, R.y + 86 * q); f.scale.set(.3); f.alpha = .55; row.addChildAt(f, 1); this.posts.push(f); }
        const lampAt = (x, flip) => { const p = S(T.lamp, x, R.y - 10, .26, 1); p.scale.set(q * (flip ? -1 : 1), q); deco.addChild(p); const lx = x + 26 * q * (flip ? -1 : 1), ly = R.y - 10 - 160 * q; const n = S(T.lantern, lx, ly, .5, .05); n.scale.set(q); deco.addChild(n); this.light(lx, ly + 24 * q, 1.35 * q, n, R.y + 84 * q); };
        lampAt(R.end - 16, 1); if (k === 1) lampAt(14);
        const b = S(T.bollard, R.end - 44, R.y - 4, .5, 1); b.scale.set(q * .75); deco.addChild(b);
        if (k === 1) { const z = S(T.ringbuoy, 700, R.y + 36 * q, .5, .5); z.scale.set(.5); row.addChild(z); }
      });

      /* warung, kelapa, perahu tambat */
      const mid = L.mid; [[T.palm[1], -34, HZ + 62, .8], [T.palm[0], 22, HZ + 74, .86]].forEach(p => { const s = S(p[0], p[1], p[2], .4, 1); s.scale.set(p[3]); s.sw = U.rand(7); mid.addChild(s); (this.palms = this.palms || []).push(s); });
      const wk = .64, wx = 152, wy = HZ + 142; this.WR = { k: wk, x: wx, y: wy }; const wr = S(T.warung, wx, wy, .5, 1); wr.scale.set(wk); mid.addChild(wr); const wp = (x, y) => [wx + (x - 165) * wk, wy + (y - 330) * wk]; this.wp = wp;
      [[0, 58], [66, 72], [132, 78], [198, 78], [264, 72], [330, 58]].forEach(p => { const q = wp(...p), b = S(T.dot, q[0], q[1]); b.scale.set(.32); b.tint = 0xfff0b0; mid.addChild(b); this.light(q[0], q[1], .27, b); });
      this.light(wx, wp(165, 150)[1], 1, null);
      this.boats = []; const boat = (t, x, y, s, layer) => { const b = S(t, x, y, .5, .86); b.scale.set(s); layer.addChild(b); const r = S(T.ring, x, y + 2); r.scale.set(s * (t === T.bigboat ? 2.2 : 1.7), s * 1.1); r.alpha = .5; layer.addChildAt(r, 0); this.boats.push({ b, r, x, y, ph: U.rand(7), k: s }); return b; };
      boat(T.sampan[2], 420, HZ + 82, .34, L.back); boat(T.sampan[3], 700, HZ + 52, .24, L.back); boat(T.bigboat, 1030, DS.ROWS[0].y + 74, .6, L.row0); boat(T.sampan[1], 1050, DS.ROWS[1].y + 92, .6, L.row1);

      /* hiasan depan */
      this.catS = S(T.cat, AK + 30, DS.ROWS[2].y - 3, .5, 1); this.catS.scale.set(.82); L.row2.deco.addChild(this.catS);
      const cr = S(T.crate, AK + 14, DS.ROWS[1].y - 3, .5, 1); cr.scale.set(.6); L.row1.deco.addChild(cr);
      const br = S(T.barrel, AK - 2, DS.ROWS[0].y - 3, .5, 1); br.scale.set(.56); L.row0.deco.addChild(br);

      /* debu cahaya, daun, dan lampion yang hanyut */
      this.motes = []; for (let i = 0; i < 34; i++) { const m = S(T.glow, 0, 0); m.blendMode = 'add'; m.tint = 0xffd9a0; m.d = { x: U.rand(W), y: U.rand(HZ - 260, 1500), k: U.rand(.018, .05), v: U.rand(6, 20), ph: U.rand(9) }; m.scale.set(m.d.k); L.glow.addChild(m); this.motes.push(m); }
      this.lampions = []; for (let i = 0; i < 9; i++) { const y = U.lerp(DS.AREA.bawah + 40, 1870, i / 8), k = U.lerp(.45, 1.1, i / 8), c = C(), s = S(T.lampion, 0, 0, .5, .82), g = S(T.glow, 0, -16), q = S(T.glow, 0, 46); g.blendMode = q.blendMode = 'add'; g.tint = 0xff9a3c; q.tint = 0xff8a30; g.scale.set(.9); q.scale.set(.16, .55); c.addChild(q, s, g); c.scale.set(k); L.front.addChild(c); this.lampions.push({ c, g, q, x: U.rand(40, W - 40), y, v: U.rand(4, 11) * (i % 2 ? 1 : -1), ph: U.rand(9) }); }

      /* bagian bawah layar: hanya hiasan, tertutup komentar */
      const BW = DS.AREA.bawah; boat(T.sampan[4], 860, BW + 250, 1.15, L.front); boat(T.sampan[0], 170, BW + 430, 1.35, L.front);

      /* camar */
      this.gulls = []; for (let i = 0; i < 5; i++) { const c = C(), w2 = S(T.gullWing, 28, 12, .5, .96), b = S(T.gullBody, 30, 13), w1 = S(T.gullWing, 30, 13, .5, .96); w2.tint = 0xc9b2cc; c.addChild(w2, b, w1); c.pivot.set(30, 13); this.gullLayer.addChild(c); this.gulls.push({ c, w1, w2, x: U.rand(W), y: U.rand(HZ - 300, HZ - 70), v: U.rand(38, 70) * (i % 2 ? 1 : -1), ph: U.rand(7), k: U.rand(.32, .6) }); }

      /* kunang-kunang */
      this.flies = []; for (let i = 0; i < 30; i++) { const g = S(T.glow); g.blendMode = 'add'; g.tint = i % 3 ? 0xeaff7a : 0xffe28a; L.glow.addChild(g); this.flies.push({ g, x: i < 12 ? U.rand(0, 380) : U.rand(W), y: i < 12 ? U.rand(HZ, HZ + 200) : U.rand(HZ + 160, 1800), ph: U.rand(99), k: U.rand(.08, .16) }); }

      /* tiap baris: badan, lalu joran, lalu papan nama */
      this.rows = ['row0', 'row1', 'row2', 'boat'].map(k => { const o = { body: C(), rod: new PIXI.Graphics(), plate: C() }; L[k].addChild(o.body, o.rod, o.plate); return o; });
      /* hujan */
      this.drops = []; for (let i = 0; i < 170; i++) { const d = S(T.rain, U.rand(-100, W + 200), U.rand(H), .5, 0); d.k = U.rand(.5, 1.25); d.scale.set(d.k); d.alpha = 0; d.rotation = .16; L.rain.addChild(d); this.drops.push(d); }
      this.smokeT = 0; this.sunK = 1;
    }
    /* mutu: ukuran tekstur air, seberapa sering latar digambar ulang, dan hiasan mana yang tampil */
    aturMutu(m) {
      this.m = m; const w = Math.round(DS.W * m.air), h = Math.round((DS.H - DS.HZ + DS.CAM) * m.air), o = this.airRT; this.airRT = PIXI.RenderTexture.create({ width: w, height: h, resolution: 1, scaleMode: 'linear' }); this.airM = new PIXI.Matrix(m.air, 0, 0, m.air, 0, 0); this.airS.texture = this.airRT; this.airS.width = DS.W; this.airS.height = DS.H - DS.HZ + DS.CAM; if (o) o.destroy(true);
      this.fx.max = m.fx; this.segar = true; const v = !!m.hias; this.rays.visible = this.vig.visible = v; this.mist.forEach(h => h.visible = v); this.motes.forEach(q => q.visible = v); this.flies.forEach((q, i) => q.g.visible = v || i % 3 === 0); this.shadows.forEach((q, i) => q.s.visible = v || i % 2 === 0); this.posts.forEach(p => p.visible = v); this.drops.forEach((d, i) => d.visible = v || i % 3 === 0); this.gulls.forEach((g, i) => g.c.visible = v || i < 2);
      this.lights.forEach(l => { if (l.r) l.r.visible = v; }); this.lampions.forEach(l => { l.q.visible = v; });
    }
    light(x, y, k, sprite, wy) { const g = A.spr(A.T.glow, x, y); g.blendMode = 'add'; g.tint = 0xffb650; g.scale.set(k); this.L.glow.addChild(g); const o = { g, k, ph: U.rand(9), sprite }; if (wy) { const r = A.spr(A.T.glow, x, wy, .5, .2); r.blendMode = 'add'; r.tint = 0xff9a3c; r.scale.set(k * .16, k * .62); this.L.glow.addChild(r); o.r = r; } this.lights.push(o); }
    weather(storm, rain) { this.goal.storm = storm; this.goal.rain = rain; }
    strike(near) {
      const g = this.bolt.clear(); let x = U.rand(160, 920), y = 0; const pts = [[x, y]]; while (y < DS.HZ - 40) { x += U.rand(-46, 46); y += U.rand(36, 78); pts.push([x, y]); if (Math.random() < .28) { let bx = x, by = y; g.moveTo(bx, by); for (let i = 0; i < 4; i++) { bx += U.rand(10, 44) * (x > 540 ? -1 : 1); by += U.rand(18, 42); g.lineTo(bx, by); } g.stroke({ width: 3, color: 0xcfe0ff, alpha: .8 }); } }
      for (const [w, a, c] of [[16, .25, 0x9fc0ff], [6, 1, 0xf4f8ff]]) { pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke({ width: w, color: c, alpha: a, join: 'round' }); }
      this.flash = near ? .6 : .5; DS.audio && DS.audio.later(U.rand(.15, .9), 'guntur');
    }
    update(dt) {
      const t = this.t += dt, G = this.goal, T = A.T; this.frame++;
      this.storm = U.to(this.storm, G.storm, .9, dt); this.rain = U.to(this.rain, G.rain, 1.1, dt); this.dusk = U.to(this.dusk, G.dusk, .5, dt);
      const st = this.storm, du = this.dusk, calm = 1 - st;
      this.sun.y = U.lerp(DS.HZ - 112, DS.HZ + 30, du); this.sunGlow.y = this.sun.y; const sunK = this.sunK = (1 - du * .55) * (1 - st * .95); this.sunGlow.alpha = .5 * sunK * (1 + .04 * Math.sin(t * 1.3)); this.haze.alpha = .42 * (1 - st * .85) * (1 - du * .3);
      const M = this.m, segar = this.segar, F = this.frame; this.segar = false; if (segar || F % M.tLangit === 1 % M.tLangit || (this.flash > .02 && F % 3 === 0)) { const k = this.sky.u; k.uTime = t; k.uStorm = st; k.uDusk = du; k.uSunX = this.sun.x / DS.W; k.uSunY = this.sun.y / DS.HZ; k.uFlash = this.flash; this.app.renderer.render({ container: this.sky, target: this.skyRT, clear: true }); }
      const mt = [[0xffffff, 0x8f7fb8, 0x4a5a78], [0xffffff, 0x7f6fae, 0x3f4e6e], [0xffffff, 0x75689f, 0x3a4866], [0xffffff, 0x7d74a2, 0x495674]]; this.mts.forEach((m, i) => m.tint = U.mix(U.mix(mt[i][0], mt[i][1], du), mt[i][2], st)); this.village.tint = this.lh.tint = U.mix(U.mix(0xfff0e6, 0xa392c8, du), 0x7f8bb0, st);
      this.mist.forEach((h, i) => { h.tint = U.mix(U.mix(0xffc9a0, 0xb68bb8, du), 0x7d8ca8, st); h.alpha = .34 + .1 * Math.sin(t * .3 + i); h.children.forEach(c => { c.x += c.v * dt * (1 + st * 4); if (c.x > DS.W + 330) c.x = -330; }); });
      this.farBoats.forEach(b => { b.x += b.v * dt; if (b.x > DS.W + 30) b.x = -30; if (b.x < -30) b.x = DS.W + 30; b.rotation = Math.sin(t + b.x) * .03 * (1 + st * 2); b.tint = U.mix(U.mix(0xffffff, 0xa08cc0, du), 0x6a7898, st); });
      this.rays.rotation = Math.sin(t * .06) * .12; this.rays.y = this.sun.y; this.rays.alpha = (.20 + .05 * Math.sin(t * .4)) * sunK; this.vig.alpha = .75 + .25 * st;
      this.motes.forEach(m => { const d = m.d; d.x += d.v * dt * (1 + st * 9); d.y -= d.v * .3 * dt; if (d.x > DS.W + 10) { d.x = -10; d.y = U.rand(DS.HZ - 200, 1500); } m.position.set(d.x, d.y + Math.sin(t * .8 + d.ph) * 14); m.alpha = (.35 + .45 * Math.sin(t * 1.1 + d.ph)) * (1 - st) * (1 - this.rain); });
      this.lampions.forEach(o => { o.x += o.v * dt; if (o.x > DS.W + 50) o.x = -50; if (o.x < -50) o.x = DS.W + 50; o.c.position.set(o.x, o.y + Math.sin(t * 1.1 + o.ph) * 4); o.c.rotation = Math.sin(t * .9 + o.ph) * .05; o.c.alpha = o.y < DS.AREA.bawah + 330 ? 1 - U.clamp((this.cam || 0) / DS.CAM) : 1; const k = (.55 + .45 * Math.max(du, st)) * (1 + .08 * Math.sin(t * 9 + o.ph)); o.g.alpha = .7 * k; o.q.alpha = .42 * k; o.q.scale.x = .16 * (1 + .3 * Math.sin(t * 5 + o.ph)); });
      // mercusuar: sorot berputar tampak sebagai kerucut memendek-memanjang
      const a = t * .75, ca = Math.cos(a), dark = Math.max(du, st); this.beams.forEach((b, i) => { const k = i ? -ca : ca; b.scale.set(Math.sign(k) * (.12 + .95 * Math.abs(k)), .5 + .9 * (1 - Math.abs(k))); b.alpha = (.24 + .45 * dark) * (.35 + .65 * Math.abs(k)); b.rotation = -.05 * Math.sign(k); });
      const face = Math.pow(Math.max(0, Math.sin(a)), 14); this.lampGlow.scale.set(.55 + .3 * dark + face * 1.3); this.lampGlow.alpha = .65 + .35 * face;
      this.gulls.forEach(g => { g.x += g.v * dt * (1 + st); if (g.x > DS.W + 60) g.x = -60; if (g.x < -60) g.x = DS.W + 60; const fl = Math.sin(t * 7 + g.ph) * (Math.sin(t * .6 + g.ph) > -.2 ? 1 : .15); g.c.position.set(g.x, g.y + Math.sin(t * .9 + g.ph) * 16); g.c.scale.set(g.k * Math.sign(g.v), g.k); g.w1.scale.y = .25 + fl * .85; g.w2.scale.y = .25 + fl * .75; g.c.alpha = U.lerp(1, .35, st); });
      // petir
      this.flash = Math.max(0, this.flash - dt * 2.6); this.bolt.alpha = U.clamp(this.flash * 1.6 - .3); this.bgFlash.alpha = this.flash * .45; this.bgTint.alpha = 0;
      if (st > .6) { this.nextBolt -= dt; if (this.nextBolt < 0) { this.nextBolt = U.rand(3, 7.5); this.strike(); } }
      if (segar || F % M.tLatar === 0) this.app.renderer.render({ container: this.bg, target: this.rt, clear: true });

      const u = this.water.u; u.uTime = t; u.uStorm = st; u.uDusk = du; u.uSunX = this.sun.x / DS.W; u.uFlash = this.flash; u.uSun = sunK; u.uFine = M.air > .45 ? 1 : 0; u.uDockOn = M.dok ? 1 : 0;
      if (M.dok && F % M.dok === 0) { this.app.renderer.render({ container: this.L.row2, target: this.dockRT, transform: this.dockM, clear: true }); }
      if (segar || F % M.tAir === 0) this.app.renderer.render({ container: this.airW, target: this.airRT, transform: this.airM, clear: true });
      this.grade.alpha = U.clamp(st * .5 + du * .28); this.grade.tint = U.mix(0xa58fd0, 0x7f8dc2, st);
      this.shadows.forEach(o => { const d = (o.y - DS.HZ) / 1320; if (o.lure) { const L = o.lure; o.x = U.to(o.x, L.x - 34 * Math.sign(o.v), 1.5, dt); o.y = U.to(o.y, L.y + 8, 1.5, dt); if (L.done) o.lure = null; } else { o.x += o.v * dt * (.5 + d); o.y = U.to(o.y, o.y0 + Math.sin(t * .4 + o.ph) * 12, 1, dt); } if (o.x > DS.W + 90) o.x = -90; if (o.x < -90) o.x = DS.W + 90; const k = .34 + d * .85; o.s.position.set(o.x, o.y); o.s.scale.set(k * Math.sign(o.v) * (1 + .05 * Math.sin(t * 7 + o.ph)), k * .55); o.s.rotation = Math.sin(t * 5 + o.ph) * .06; o.s.alpha = .46 + .08 * Math.sin(t + o.ph); });
      this.lights.forEach(l => { const f = 1 + .07 * Math.sin(t * 9 + l.ph) + .05 * Math.sin(t * 23 + l.ph * 2); l.g.scale.set(l.k * f); l.g.alpha = (.34 + .4 * Math.max(du, st)) * f; if (l.sprite && l.sprite.texture === T.lantern) { l.sprite.rotation = Math.sin(t * 1.6 + l.ph) * (.05 + .25 * st); } if (l.r) { l.r.alpha = .26 * f; l.r.scale.x = l.k * .16 * (1 + .35 * Math.sin(t * 5 + l.ph)); } });
      this.posts.forEach((p, i) => { const k = .26 + .05 * Math.sin(t * 2 + i); p.scale.set(k, k * .9); p.alpha = .42 + .2 * Math.sin(t * 2 + i); });
      this.palms.forEach(p => p.rotation = Math.sin(t * (1 + st) + p.sw) * (.018 + .06 * st));
      const buka = 1 - U.clamp((this.cam || 0) / DS.CAM); this.boats.forEach(o => { const am = 1 + st * 2; if (o.y > DS.AREA.bawah && o.y < DS.AREA.bawah + 330) o.b.alpha = buka; o.b.y = o.y + Math.sin(t * 1.4 + o.ph) * 5 * o.k * am; o.b.rotation = Math.sin(t * 1.1 + o.ph) * .035 * am; o.r.alpha = (.4 + .2 * Math.sin(t * 1.4 + o.ph)) * o.b.alpha; });
      this.catS.scale.set(1, 1 + .025 * Math.sin(t * 2.2));
      const kn = this.kunang || 0, fk = Math.max(U.clamp(.25 + du) * (1 - Math.max(st, this.rain)), kn); this.flies.forEach(f => { f.g.position.set(f.x + Math.sin(t * .5 + f.ph) * 46 + Math.sin(t * 1.3 + f.ph * 2) * 16, f.y + Math.cos(t * .43 + f.ph) * 30); const b = Math.max(0, Math.sin(t * 1.5 + f.ph)); f.g.alpha = fk * b; f.g.scale.set(f.k * (.7 + b * .5) * (1 + kn * 1.6)); });
      const ra = this.rain; this.L.rain.visible = ra > .02; if (ra > .02) this.drops.forEach((d, i) => { d.y += (1500 + d.k * 700) * dt; d.x -= (260 + 320 * st) * dt; if (d.y > DS.H + DS.CAM) { d.y = -80; d.x = U.rand(-50, DS.W + 420); } d.alpha = i / this.drops.length < ra ? .38 : 0; });
      if (ra > .2 && Math.random() < ra * dt * 34) { const y = U.pick([U.rand(DS.HZ + 30, DS.HZ + 160), DS.ROWS[0].y + U.rand(40, 70), DS.ROWS[1].y + U.rand(40, 70), U.rand(DS.AREA.bawah - 40, 1880)]); this.fx.add({ tex: T.ring, x: U.rand(DS.W), y, life: .5, s0: .06, s1: .34 * (.5 + (y - DS.HZ) / 1320), a: .6, layer: this.L.ripple }); }
      this.smokeT -= dt; if (this.smokeT < 0) { this.smokeT = .45; this.fx.add({ tex: T.glow, x: this.wp(72, 146)[0], y: this.wp(72, 146)[1], vx: 5, vy: -20, life: 2.4, s0: .05, s1: .24, a: .34, layer: this.L.mid }); }
      this.shake = Math.max(0, Math.min(this.shake, 14) - dt * 20); const sk = this.shake, zoom = 1 + sk * .0024; this.root.scale.set(zoom); this.cam = U.to(this.cam || 0, this.camGoal || 0, 2.2, dt); if (this.cam < .5 && !this.camGoal) this.cam = 0; this.root.position.set(-(zoom - 1) * 540 + (sk ? U.rand(-sk, sk) * .85 : 0), -(zoom - 1) * 960 + (sk ? U.rand(-sk, sk) * .85 : 0) - this.cam); this.vig.y = this.cam;
      this.fx.update(dt);
    }
  }
  DS.World = World;
})();
